//독서토론 결과&댓글 화면
import { StyleSheet, Text, View, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainRoutes } from "../../../navigations/routes";
import { Dimensions } from "react-native";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../../colors";
import Button from "../../../components/Common/Button";
import ArchiveGray from "../../../../assets/icons/result_inactive.svg";
import ArchiveWhite from "../../../../assets/icons/result_active.svg";
import BubblesGray from "../../../../assets/icons/ripple_inactive.svg";
import BubblesWhite from "../../../../assets/icons/ripple_active.svg";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import Comment from "../../../components/Common/Comment";
import EntryAlert from "../../../components/Discussion/EntryAlert";
import PercentageBox from "../../../components/Discussion/PercentageBox";
import { useUserState } from "../../../contexts/UserContext";
import axios from "axios";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import Feather from '@expo/vector-icons/Feather';
import { scale, moderateScale, verticalScale } from "../../../scale";
import { useScale } from "../../../hooks/useScale";
import CommentItemDiscussion from "../../../components/Discussion/CommentItemDiscussion";
import CommentInputSheetDiscussion from "../../../components/Discussion/CommentInputSheetDiscussion";
/* 코치마크 */
import SpotlightOverlay from "../../../components/Common/SpotlightOverlay";
import SwipeIcon from "../../../../assets/icons/swipe.svg";


const API_BASE = ''; //주소

const DiscussResultScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const { scale, verticalScale, moderateScale } = useScale();

    const route = useRoute();

    const HEIGHT = Dimensions.get('window').height * 0.67;
    const ICON_WIDTH = Dimensions.get('window').width * 0.25;

    const [user] = useUserState(); //사용자 정보 불러오기

    //params
    const { id, quiz } = route.params || {}; //const quiz = undefined; // no 아니면 undefined

    /* 진입 모드 결정 */
    const isViewOnly = quiz === 'no';

    //코치마크
    const toggleButtonRef = useRef(null);

    const coachSteps = [
        {
            key: 'toggle',
            ref: toggleButtonRef,
            type: 'pill',
            paddingX: 0,
            paddingY: 0,
            textPosition: 'bottom',
        },
    ];

    const [spotlight, setSpotlight] = useState(null);
    const [coachVisible, setCoachVisible] = useState(false);

    const moveToStep = (index = 0) => {
        const step = coachSteps[index];
        if (!step?.ref?.current) return;

        step.ref.current.measure((fx, fy, width, height, px, py) => {
            setSpotlight({
                x: px - step.paddingX,
                y: py - step.paddingY,
                width: width + step.paddingX * 2,
                height: height + step.paddingY * 2,
                type: step.type,
            });
            setCoachVisible(true);
        });
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            moveToStep(0);
        }, 700);

        return () => clearTimeout(timer);
    }, []);

    const stepOverlay = (
        <View style={{ marginTop: verticalScale(24), alignItems: 'center' }}>
            <Text style={[styles.descText, { fontSize: moderateScale(20) }]}>
                토글 버튼을 통해
            </Text>
            <Text style={[styles.descText, { marginTop: verticalScale(7), fontSize: moderateScale(20) }]}>
                <Text style={[styles.highlight]}>투표</Text>{"와 "}
                <Text style={[styles.highlight]}>댓글</Text>에 참여할 수 있어요.
            </Text>


            <View style={{
                flexDirection: 'column',
                gap: verticalScale(24),
                marginTop: verticalScale(237)
            }}>
                <SwipeIcon />
                <View>
                    <Text style={[styles.descText, { fontSize: moderateScale(20) }]}>
                        화면을
                    </Text>
                    <Text style={[styles.descText, { marginTop: verticalScale(7), fontSize: moderateScale(20) }]}>
                        <Text style={[styles.highlight]}>스와이프</Text>해도 OK!
                    </Text>
                </View>
            </View>
        </View>
    );


    //현재 사용자의 투표 횟수
    const [attemptNo, setAttemptNo] = useState(null);

    //현재 사용자의 해당 토론 투표 횟수
    useEffect(() => {
        const fetchAttempt = async () => {
            try {
                const res = await axios.get(
                    `${API_BASE}/discussion/pick/attempt/${id}/${user.u_idx}`
                );
                setAttemptNo(res.data.attempt_no);
            } catch (err) {
                console.error("투표 횟수 불러오기 실패:", err);
            }
        };

        if (id && user?.u_idx) {
            fetchAttempt();
        }
    }, [id, user]);

    //현재 사용자가 투표한 선택지
    const [myChoice, setMyChoice] = useState(null);

    // 현재 사용자의 최신 선택지 불러오기
    useEffect(() => {
        const fetchMyChoice = async () => {
            try {
                const res = await axios.get(
                    `${API_BASE}/discussion/pick/latest/${id}/${user.u_idx}`
                );
                setMyChoice(res.data.dp_do_id);
            } catch (err) {
                console.error("사용자 선택 조회 실패:", err);
            }
        };

        if (id && user?.u_idx && !isViewOnly) {
            fetchMyChoice();
        }
    }, [id, user]);

    const [options, setOptions] = useState([]);
    const [maxRatioIdx, setMaxRatioIdx] = useState(null);
    const [totalCount, setTotalCount] = useState(0);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(
                    `${API_BASE}/discussion/stats/${id}`
                );

                setOptions(res.data.options);
                setMaxRatioIdx(res.data.maxRatioIdx);
                setTotalCount(res.data.totalCount);

            } catch (err) {
                console.error("통계 조회 실패:", err);
            }
        };

        if (id) fetchStats();

        console.log("dsId", id);
    }, [id]);


    //아이콘
    const ArchiveIcon = ({ focused }) => (
        <View style={[styles.iconContainer, focused && styles.activeIcon]}>
            {focused ? <ArchiveWhite width={scale(20)} height={scale(20)} /> : <ArchiveGray width={scale(20)} height={scale(20)} />}
        </View>
    );

    const BubblesIcon = ({ focused }) => (
        <View style={[styles.iconContainer, focused && styles.activeIcon]}>
            {focused ? <BubblesWhite width={scale(24)} height={scale(24)} /> : 
            <BubblesGray width={scale(24)} height={scale(24)} />}
        </View>
    );

    // TabView 상태
    const [index, setIndex] = useState(0);
    const [routes] = useState([
        { key: "percent", title: "archive" },
        { key: "ripple", title: "bubbles" },
    ]);

    //탭 화면
    const PercentTab = () => {
        const totalRatio = options.reduce((sum, opt) => sum + opt.ratio, 0);

        return (
            <>
                {/* 투표 결과 */}
                {options.map((opt) => (
                    <PercentageBox
                        key={opt.do_idx}
                        percentage={opt.ratio}
                        displayRatio={totalRatio === 0 ? 1 / options.length : opt.ratio}
                        text={opt.do_options}
                        isMaxRatio={opt.do_idx === maxRatioIdx}
                        isChecked={opt.do_idx === myChoice}
                        hideCheck={isViewOnly}
                    />
                ))}

                {/* 다시 선택 버튼 */}
                {isViewOnly ? (
                    <View style={[
                        styles.stickyShadowBox,
                        {
                            paddingTop: top * 0.5,
                            paddingBottom: Math.max(bottom, 8),
                        },
                    ]}>
                        <Text style={[styles.viewOnlyText, { marginBottom: bottom * 0.5 }]}>
                            퀴즈를 맞힌 사람만 토론에 참여할 수 있어요!
                        </Text>
                    </View>
                ) : (
                    <View style={[styles.stickyButtonBox, { paddingBottom: Math.max(bottom, 8) }]}>
                        <Button
                            title="다시 선택하기"
                            styles={{ container: { width: "92%", alignSelf: "center" } }}
                            disabled={attemptNo === null || attemptNo === 2}
                            onPress={() => {
                                navigation.replace(MainRoutes.DISCUSSION_STACK, {
                                    screen: "DiscussChoose",
                                    params: { id },
                                });
                            }}
                        />
                    </View>
                )}
            </>
        );
    };

    const RippleTab = () => {

        const [timeline, setTimeline] = useState([]);
        //바텀시트
        const commentSheetRef = useRef(null);

        //댓글 등록
        const handleCreateComment = async (text) => {
            try {
                const res = await axios.post(`${API_BASE}/discussion/comment`, {
                    dsId: id,
                    userIdx: user.u_idx,
                    content: text,
                });

                // 입력창 초기화
                commentSheetRef.current?.reset();
                //타임라인 새로 불러오기
                fetchTimeline();

            } catch (err) {
                console.error("댓글 등록 실패:", err);
            }
        };

        //댓글 좋아요
        const handleToggleLike = async (id, liked) => {
            try {
                // UI 즉시 반영
                setTimeline(prev =>
                    prev.map(item =>
                        item.type === "comment" && item.id === id
                            ? {
                                ...item,
                                liked: !liked,
                                likes: liked ? item.likes - 1 : item.likes + 1
                            }
                            : item
                    )
                );

                if (liked) {
                    // 좋아요 취소
                    await axios.delete(`${API_BASE}/discussion/comment/${id}/like`, {
                        params: { userIdx: user.u_idx }
                    });
                } else {
                    // 좋아요 추가
                    await axios.post(`${API_BASE}/discussion/comment/${id}/like`, {
                        userIdx: user.u_idx
                    });
                }

            } catch (err) {
                console.error("좋아요 토글 실패", err);

                // 실패 시 UI 롤백
                setTimeline(prev =>
                    prev.map(item =>
                        item.type === "comment" && item.id === id
                            ? {
                                ...item,
                                liked: liked, // 원래 값 복구
                                likes: liked ? item.likes + 1 : item.likes - 1
                            }
                            : item
                    )
                );
            }
        };

        //댓글 삭제
        const handleDelete = async (commentId) => {
            try {
                const res = await axios.delete(
                    `${API_BASE}/discussion/comment/${commentId}?userIdx=${user.u_idx}`
                );

                if (res.data.success) {
                    // timeline에서 제거
                    setTimeline((prev) => prev.filter(item => item.id !== commentId));
                }
            } catch (err) {
                console.error("댓글 삭제 실패:", err);
            }
        };


        // --- API 호출 함수 ---
        const fetchTimeline = useCallback(async () => {
            if (!id || !user?.u_idx) return;

            try {
                const res = await axios.get(
                    `${API_BASE}/discussion/${id}/timeline`,
                    {
                        params: { userIdx: user.u_idx }
                    }
                );

                if (res.data.success) {
                    setTimeline(res.data.timeline);
                } else {
                    console.warn("타임라인 불러오기 실패");
                }
            } catch (err) {
                console.error("타임라인 API 오류:", err);
            }
        }, [id, user]);

        // --- 화면 포커스될 때마다 새로 불러오기 ---
        useFocusEffect(
            useCallback(() => {
                fetchTimeline();
            }, [fetchTimeline])
        );

        return (
            <>
                {/* 댓글 / 엔트리 리스트 */}
                <ScrollView>
                    {timeline.map((item) =>
                        item.type === "comment" ? (
                            <CommentItemDiscussion
                                key={`c-${item.id}`}
                                comment={item}
                                onDelete={handleDelete}
                                onToggleLike={handleToggleLike}
                            />
                        ) :
                            (
                                <EntryAlert
                                    key={`e-${item.id}`}
                                    nicknm={item.nicknm}
                                    option={item.option}
                                    isChanged={item.isChanged}
                                />
                            )
                    )}
                </ScrollView>


                {/* 바텀시트 */}
                {isViewOnly ? (
                    //구경하는 사람들 -> 댓글 등록 안됨
                    <View
                        style={[
                            styles.stickyShadowBox,
                            {
                                paddingTop: top * 0.5,
                                paddingBottom: Math.max(bottom, 8),
                            },
                        ]}
                    >
                        <Text style={[styles.viewOnlyText, { marginBottom: bottom * 0.5 }]}>
                            {"퀴즈를 맞힌 사람만 토론에 참여할 수 있어요!"}
                        </Text>
                    </View>
                ) : (
                    <CommentInputSheetDiscussion
                        ref={commentSheetRef}
                        onSubmit={handleCreateComment}
                    />
                )}
            </>
        );
    };

    const renderScene = SceneMap({
        percent: PercentTab,
        ripple: RippleTab,
    });


    return (
        <>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={[styles.container, { paddingTop: top }]}>
                    {/* 고정된 헤더 */}
                    <View style={styles.header}>
                        <Pressable
                            onPress={() => navigation.replace(
                                MainRoutes.DISCUSSION_STACK, { screen: 'DiscussList' }
                            )}
                        >
                            <Feather name="x" size={26} color={BLACK} />
                        </Pressable>
                    </View>

                    {/* 헤더 아래에 탭 아이콘 영역 추가 */}
                    <View style={styles.customTabBar}>

                        <View
                            ref={toggleButtonRef}
                            style={[styles.tabIconContainer, { width: ICON_WIDTH }]}>
                            <Pressable
                                onPress={() => setIndex(0)}
                            >
                                <ArchiveIcon focused={index === 0} />
                            </Pressable>
                            <Pressable
                                onPress={() => setIndex(1)}
                            >
                                <BubblesIcon focused={index === 1} />
                            </Pressable>
                        </View>

                    </View>

                    <TabView
                        navigationState={{ index, routes }}
                        renderScene={renderScene}
                        onIndexChange={(i) => {
                            setIndex(i);
                        }}
                        initialLayout={{ width: Dimensions.get('window').width }}
                        renderTabBar={() => null}
                        swipeEnabled={true}
                    />

                </View>
            </KeyboardAvoidingView>

            {coachVisible && spotlight && (
                <SpotlightOverlay visible={coachVisible} target={spotlight}>
                    <View
                        style={{
                            position: 'absolute',
                            top: spotlight.y + spotlight.height + 14,
                            left: 20,
                            right: 20,
                            alignItems: 'center',
                        }}
                    >
                        {stepOverlay}
                    </View>

                    <Pressable
                        onPress={() => setCoachVisible(false)}
                        style={{
                            position: 'absolute',
                            bottom: 30,
                            alignSelf: 'center',
                            width: scale(48),
                            height: scale(48),
                            borderRadius: scale(48) * 0.5,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: WHITE,
                        }}
                    >
                        <Feather name="x" size={22} />
                    </Pressable>
                </SpotlightOverlay>
            )}
        </>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    //탭
    customTabBar: {
        marginTop: 40,
        marginBottom: 10,

    },
    tabIconContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        backgroundColor: GRAY.BRIGHT,
        paddingVertical: 6,
        borderRadius: 30,
        alignSelf: 'center'
    },
    tabBar: {
        backgroundColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
        height: 60,
        justifyContent: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeIcon: {
        backgroundColor: BLACK, // 활성화된 아이콘 배경
    },
    // 탭 콘텐츠 스타일 추가
    tabText: {
        fontSize: 18,
        color: '#333',
    },

    stickyButtonBox: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingTop: 20,
    },

    stickyShadowBox: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        alignItems: 'center',
        justifyContent: 'center',
        // 상단 그림자 효과
        shadowColor: BLACK,
        shadowOffset: {
            width: 0,
            height: -1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },

    //통계
    resultItem: {
        marginBottom: 30,
    },
    optionText: {
        fontSize: 18,
        fontWeight: '500',
        marginBottom: 10,
        color: BLACK,
    },

    //바텀시트 테스트
    content: {
        flex: 1,
        alignItems: 'center',
        padding: 20,
    },

    viewOnlyText: {
        fontSize: moderateScale(15),
        fontWeight: "500",
        color: GRAY.DEFAULT,
    },
    //코치마크
    descText: {
        color: WHITE,
        textAlign: 'center',
        fontWeight: '400',
    },
    highlight: {
        color: PRIMARY.DEFAULT,
        fontWeight: '700',
    },
});

export default DiscussResultScreen;