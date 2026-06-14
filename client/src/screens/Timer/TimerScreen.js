//독서 타이머 화면
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image, StyleSheet, Text, View, Pressable, ActivityIndicator } from "react-native";
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import { WHITE, BLACK, PRIMARY, GRAY } from "../../colors";
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import BackButton from "../../components/Common/BackButton";
import VectorIcon from "../../../assets/icons/Vector_black.svg";
import BellIcon from "../../../assets/icons/bell.svg";
import HR from "../../components/Common/HR";
import { useTimer } from "../../contexts/TimerContext";
import Button from "../../components/Common/Button";
import TextButton from "../../components/Common/TextButton";
import { useRoute } from '@react-navigation/native';
import { useScale } from "../../hooks/useScale";
import { Modalize } from "react-native-modalize";
import { useRef, useState, useEffect } from "react";
import ReadingTabContent from "../../components/Timer/ReadingTabContent";
import TodayRecordTabContent from "../../components/Timer/TodayRecordTabContent";
import Toast from "react-native-toast-message";
import axios from "axios";
import CheckIcon from "../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import BookInfoBox from "../../components/Timer/BookInfoBox";
import { useUserState } from "../../contexts/UserContext";
import SpotlightOverlay from "../../components/Common/SpotlightOverlay"; //코치마크
import CoachmarkFooter from "../../components/Common/CoachmarkFooter";

const TimerScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    //오늘의 독후감 포커스
    const inputRef = useRef(null);

    //코치마크 타겟 ref
    const timerBoxRef = useRef(null);
    const menuBoxRef = useRef(null);

    const [coachVisible, setCoachVisible] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const [spotlight, setSpotlight] = useState(null);

    // 코치마크 step 설정
    const coachSteps = [
        {
            key: 'timer',
            ref: timerBoxRef,
            type: 'rect',
            paddingX: 0,
            paddingY: 0,
            textPosition: 'bottom', 
        },
        {
            key: 'menu',
            ref: menuBoxRef,
            type: 'rect',
            paddingX: 20,
            paddingY: 0,
            textPosition: 'top',
        },
    ];

    const currentStep = coachSteps[stepIndex];

    const moveToStep = (index) => {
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

            setStepIndex(index);
            setCoachVisible(true);
        });
    };

    useEffect(() => {
        setTimeout(() => {
            moveToStep(0);  
        }, 400);
    }, []);


    const DESCRIPTION_GAP = 16;

    const descriptionTop =
        currentStep.textPosition === 'top'
            ? spotlight?.y - DESCRIPTION_GAP - 40 // 텍스트 높이 감안
            : spotlight?.y + spotlight?.height + DESCRIPTION_GAP;


    const stepOverlays = [
        // 1단계: 타이머
        (
            <View style={{ alignItems: 'center' }}>
                <Text style={[styles.descText, {
                    marginTop: verticalScale(40),
                    fontSize: moderateScale(20)
                }]}>
                    <Text style={styles.highlight}>재생 버튼</Text>을 눌러
                </Text>
                <Text style={[styles.descText,
                {
                    marginTop: verticalScale(7),
                    fontSize: moderateScale(20)
                }]}>
                    현재 독서 시간을 기록해보세요!
                </Text>
            </View>
        ),

        // 2단계: 메뉴 영역
        (
            <View style={{ alignItems: 'center', marginTop: -verticalScale(34) }}>
                <Text style={[styles.descText, {
                    marginBottom: verticalScale(7),
                    fontSize: moderateScale(20)
                }]}>
                    <Text style={styles.highlight}>사전</Text>과{' '}
                    <Text style={styles.highlight}>메모</Text>를 통해 눌러
                </Text>
                <Text style={[styles.descText,
                {
                    fontSize: moderateScale(20)
                }
                ]}>
                    원하는 방식으로 독서 기록을 할 수 있어요.
                </Text>
            </View>
        ),
    ];

    const [user] = useUserState(); //사용자 정보 불러오기

    //도서 정보 데이터 받기
    const route = useRoute();
    const { idx } = route.params || {};

    const [bookData, setBookData] = useState(null);
    const [loading, setLoading] = useState(true); 

    useEffect(() => {
        if (!idx) return;

        const fetchBookData = async () => {
            try {
                const res = await axios.get(`주소/library/${idx}`);
                setBookData(res.data);
            } catch (error) {
                console.error('도서 정보 불러오기 실패:', error);
            } finally {
                setLoading(false); // 무조건 로딩 종료
            }
        };

        fetchBookData();
    }, [idx]);


    //북id별 관리
    const { timers, start, pause, reset, formatTime } = useTimer();
    const bookId = idx.toString(); // 혹은 책 ID
    const timer = timers[bookId] || { seconds: 0, isRunning: false };

    //도서 모달 페이지수 상태관리
    const [currentPage, setCurrentPage] = useState(0); // 현재 페이지 상태

    //도서 독서기록문 상태관리
    const [recordText, setRecordText] = useState('');

    //모달 ref
    const modalRef = useRef(null);
    const [selectedTab, setSelectedTab] = useState('오늘의 독서 분량');

    // 모달 열기
    const openModal = () => {
        modalRef.current?.open();
    };

    //포인트 토스트 메시지
    const showPointToast = (point) => {
        Toast.show({
            type: 'customPoint', 
            text1: `기본 읽기 활동 완료`,
            text2: 6,
            position: 'top',
            visibilityTime: 2000,
            topOffset: 65,
        });
    };


    return (
        <View style={[styles.container, { paddingTop: top, paddingHorizontal: scale(20) }]}>
            <View style={styles.backHeader}>
                <BackButton
                    onPress={() => {
                        reset(bookId);
                        navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.RECORD,
                        });
                    }}
                />
                <BellIcon />
            </View>

            {/* 2. 타이머 영역 */}
            <View
                ref={timerBoxRef} //코치마크
                style={[styles.timerBox, {
                    marginTop: verticalScale(26),
                    marginBottom: verticalScale(16),
                    gap: verticalScale(64),
                    padding: scale(24),
                    borderRadius: 4
                }]}>
                <Text style={[styles.date, { fontSize: moderateScale(20) }]}>현재 독서 시간</Text>
                <Text style={[styles.timerText, { fontSize: moderateScale(72) }]}>{formatTime(timer.seconds)}</Text>
                <Pressable onPress={() => timer.isRunning ? pause(bookId) : start(bookId)}>
                    <FontAwesome5 name={timer.isRunning ? 'pause' : 'play'} size={50} color="black" />
                </Pressable>
            </View>

            {/* 책 정보 */}
            {loading ? (
                <View style={{ alignItems: 'center', marginVertical: verticalScale(40) }}>
                    <ActivityIndicator size="small" color={PRIMARY.DEFAULT || BLACK} />

                </View>
            ) : bookData ? (
                <BookInfoBox
                    title={bookData.m_title}
                    author={bookData.m_author}
                    coverUri={bookData.m_cover}
                />
            ) : (
                <View style={{ alignItems: 'center', marginVertical: verticalScale(40) }}>
                    <Text style={{ color: GRAY.DARK }}>도서 정보를 불러올 수 없습니다.</Text>
                </View>
            )}

            {/* 다른 화면 메뉴 이동 영역 */}
            <View
                ref={menuBoxRef}
                style={{
                    paddingBottom: verticalScale(20),
                    paddingHorizontal: -scale(20)
                }}
            >
                <HR styles={{
                    container: { marginTop: 20, marginVertical: verticalScale(20) },
                    line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                }} />

                <Pressable
                    onPress={() => navigation.navigate(MainRoutes.TIMER_STACK,
                        {
                            screen: 'DictionSearch',
                            params: { idx: idx },
                        }
                    )}
                    style={styles.infoBox}>
                    <Text style={[styles.menuText, { fontSize: moderateScale(16) }]}>사전</Text>
                    <VectorIcon />
                </Pressable>

                <HR styles={{
                    container: { marginVertical: verticalScale(20) },
                    line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 2 }
                }} />

                <Pressable
                    onPress={() => navigation.navigate(MainRoutes.TIMER_STACK,
                        {
                            screen: 'Memo',
                            params: {
                                idx: idx,
                                title: bookData.m_title,
                                cover: bookData.m_cover,
                                author: bookData.m_author,
                            }
                        }
                    )}
                    style={styles.infoBox}>
                    <Text style={[styles.menuText, { fontSize: moderateScale(16) }]}>메모</Text>
                    <VectorIcon />
                </Pressable>

            </View>


            {/* 종료 버튼 */}
            <Button
                title="종료하기"
                onPress={() => {
                    //pause();
                    pause(bookId);
                    openModal();
                }}
                styles={{
                    container: {
                        position: 'absolute',
                        bottom: 30,
                        left: 20,
                        right: 20,
                        paddingHorizontal: 0,

                    },
                    button: {
                        borderRadius: 0,
                        height: 60,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: BLACK
                    },
                    title: {
                        color: WHITE,
                        fontWeight: '500',
                        fontSize: 17,
                    },

                }}
            />

            {/* 모달 ui */}
            <Modalize
                ref={modalRef}
                overlayStyle={{
                    backgroundColor: 'rgba(0, 0, 0, 0)',
                }}
                adjustToContentHeight
                keyboardAvoidBehavior="none" 
                scrollViewProps={{
                    keyboardShouldPersistTaps: 'always'
                }}
                modalStyle={{
                    paddingTop: verticalScale(30),
                    paddingBottom: bottom + 20,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 5 },
                    shadowOpacity: 0.3,
                    shadowRadius: 10,
                }}
                handleStyle={{ display: 'none' }}
                onClosed={() => setSelectedTab('오늘의 독서 분량')}
            >

                {/* 탭 UI */}
                {/* 취소, 완료 버튼 영역 */}
                <View style={styles.modalButtonText}>
                    <Pressable
                        onPress={() => {
                            modalRef.current?.close();
                        }}
                    >
                        <Feather name="x" size={24} color={BLACK} />
                    </Pressable>
                    <Pressable
                        onPress={async () => {
                            try {
                                reset(bookId); //타이머 리셋
                                modalRef.current?.close();

                                //북id별로
                                const timer = timers[bookId] || { seconds: 0 };

                                const result = await axios.post('주소/read-logs', {
                                    r_u_idx: user.u_idx,
                                    r_m_idx: idx,
                                    r_duration: timer.seconds,
                                    r_pages: currentPage,
                                    r_review: recordText,
                                });

                                if (result.data.point > 0) {
                                    setTimeout(() => {
                                        showPointToast(result.data.point);
                                    }, 100); 
                                }

                                setTimeout(() => {
                                    navigation.navigate(MainRoutes.CONTENT_TAB, {
                                        screen: ContentRoutes.RECORD,
                                    });
                                }, 100);

                            } catch (error) {
                                console.error('저장 실패 : ', error);
                            }

                        }}
                    >
                        <CheckIcon />
                    </Pressable>
                
                </View>

                {/* 탭 컨텐츠영역 */}
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'flex-start',
                        marginTop: verticalScale(20),
                        paddingHorizontal: scale(16),
                    }}
                >
                    {['오늘의 독서 분량', '오늘의 독후감'].map((tab) => {
                        const isActive = selectedTab === tab;
                        const underlineWidthMap = {
                            '오늘의 독서 분량': scale(110),
                            '오늘의 독후감': scale(90),
                        };

                        return (
                            <Pressable
                                key={tab}
                                onPress={() => {
                                    if (tab === '오늘의 독후감') {
                                        setTimeout(() => {
                                            inputRef.current?.focus();
                                        }, 150);
                                    }
                                    setSelectedTab(tab);
                                }}
                                style={{ marginRight: scale(20), alignItems: 'center', width: underlineWidthMap[tab] }}
                            >
                                <View style={{ alignItems: 'center' }}>
                                    <Text
                                        style={{
                                            fontWeight: '600',
                                            fontSize: moderateScale(14),
                                            marginBottom: verticalScale(5),
                                            color: isActive ? BLACK : GRAY.LIGHT,
                                            borderBottomWidth: 2,
                                            borderBottomColor: isActive ? BLACK : GRAY.LIGHT,
                                            paddingBottom: verticalScale(10),
                                            textAlign: 'center',
                                            width: scale(110)
                                        }}
                                    >
                                        {tab}
                                    </Text>
                                </View>
                            </Pressable>
                        );
                    })}
                </View>

                {/* 조건부 렌더링 */}
                <View style={{ paddingHorizontal: scale(16) }}>
                    {loading ? (
                        <View style={{ alignItems: "center", marginVertical: 30 }}>
                            <ActivityIndicator size="small" color={PRIMARY.DEFAULT || BLACK} />

                        </View>
                    ) : bookData ? (
                        selectedTab === "오늘의 독서 분량" ? (
                            <ReadingTabContent
                                title={bookData.m_title}
                                author={bookData.m_author}
                                page={bookData.m_page}
                                image={bookData.m_cover}
                                currentPage={currentPage}
                                setCurrentPage={setCurrentPage}
                            />
                        ) : (
                            <TodayRecordTabContent
                                ref={inputRef}
                                recordText={recordText}
                                setRecordText={setRecordText}
                            />
                        )
                    ) : (
                        <View style={{ alignItems: "center", marginVertical: 30 }}>
                            <Text style={{ color: GRAY.DARK }}>도서 정보를 불러올 수 없습니다.</Text>
                        </View>
                    )}
                </View>

            </Modalize>


            {/* 코치마크 */}
            {coachVisible && spotlight && (
                <SpotlightOverlay
                    visible={coachVisible}
                    target={spotlight}
                    onNext={() => {
                        if (stepIndex < coachSteps.length - 1) {
                            moveToStep(stepIndex + 1);
                        }
                    }}
                    onPrev={() => {
                        if (stepIndex > 0) {
                            moveToStep(stepIndex - 1);
                        }
                    }}
                    onClose={() => setCoachVisible(false)}
                >

                    {/* 단계별 설명 */}
                    <View
                        style={{
                            position: 'absolute',
                            top: descriptionTop,
                            left: 20,
                            right: 20,
                            alignItems: 'center',
                        }}
                    >
                        {stepOverlays[stepIndex]}
                    </View>

                    {/* 하단 컨트롤 */}
                    <CoachmarkFooter
                        stepIndex={stepIndex}
                        total={coachSteps.length}
                        onPrev={() => moveToStep(stepIndex - 1)}
                        onNext={() => moveToStep(stepIndex + 1)}
                        onClose={() => setCoachVisible(false)}
                    />
                </SpotlightOverlay>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WHITE,
        overflow: 'visible',
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    date: {
        fontWeight: '600',
        color: BLACK,
    },
    timerBox: {
        flexDirection: 'column',      
        alignItems: 'center',     
        backgroundColor: GRAY.BRIGHT,
    },
    playIcon: {
        paddingRight: 10,
    },
    timerText: {
        fontWeight: '400',
        color: BLACK,
    },
    infoBox: {
        flexDirection: 'row',     
        alignItems: 'center',       
        justifyContent: 'space-between',
    },
    menuText: {
        color: BLACK,
    },
    infoText: {
        color: GRAY.DARK,
    },

    modalButtonText: {
        flexDirection: 'row',       
        alignItems: 'center',     
        justifyContent: 'space-between',
        paddingHorizontal: 20,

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

export default TimerScreen;