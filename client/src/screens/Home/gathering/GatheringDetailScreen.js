//모임 상세화면
import { View, StyleSheet, Text, ScrollView, Dimensions, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from "@react-navigation/native";
import BackButton from '../../../components/Common/BackButton';
import BellIcon from "../../../../assets/icons/bell.svg";
import Button from "../../../components/Common/Button";
import GatheringGoodButton from "../../../components/Gathering/GatheringGoodButton";
import { WHITE, BLACK, GRAY, PRIMARY } from "../../../colors";
import Chips from "../../../components/Common/Chips";
import PostContent from "../../../components/Feed/PostContent";
import PostAction from "../../../components/Feed/PostAction";
import PostTime from "../../../components/Feed/PostTime";
import Octicons from '@expo/vector-icons/Octicons';
import Entypo from '@expo/vector-icons/Entypo';
import { useUserState } from "../../../contexts/UserContext";
import { fontScale } from "../../../fontScale";
import ProfileRow from "../../../components/Common/ProfileRow";
import { MainRoutes } from "../../../navigations/routes";
import { scale, moderateScale, verticalScale } from "../../../scale";
import { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import AlertModal from "../../../components/Common/AlertModal";

const dummyRecommend = [
    {
        title: '가을 맞이 한국 소설 독파',
        cover: require("../../../../assets/images/gathering3.jpg")
    },
    {
        title: '문학동네시인선 도장 깨기',
        cover: require("../../../../assets/images/gathering5.jpg")
    },
    {
        title: '[눈 맞추는 소설] 읽기',
        cover: require("../../../../assets/images/gathering1.jpg")
    },
    {
        title: '가을을 맞이할 모닝 철학 독서',
        cover: require("../../../../assets/images/gathering8.jpg")
    },
    {
        title: '주에 1시간으로 성장..',
        cover: require("../../../../assets/images/gathering2.jpg")
    },
];

const GatheringDetailScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const [user] = useUserState(); //사용자 정보 불러오기

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['38%'], []);

    //모달
    const [modalVisible, setModalVisible] = useState(false);

    const route = useRoute();

    const { gs_id, title, author, coverUri, imageKey } = route.params || {}; //imageKey는 시연 대비용 임시 변수

    const [gatheringData, setGatheringData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGathering = async () => {
            try {
                const res = await axios.get(`주소/gathering/${gs_id}/detail`);
                setGatheringData(res.data);
            } catch (err) {
                console.error("모임 상세 불러오기 실패:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchGathering();
    }, [gs_id]);

    if (loading || !gatheringData) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>로딩 중...</Text>
            </View>
        );
    }

    const { gs_u_id, gs_type, gs_name, gs_people, gs_time, gs_subject, gs_intro, joinPeople, keywords, posts } = gatheringData;

    // 시간 포맷
    const totalMin = Number.isFinite(gs_time) ? gs_time : 0;
    const hours = Math.floor(totalMin / 60);
    const minutes = totalMin % 60;


    // 타입 라벨 맵
    const typeLabelMap = {
        book: '한 권 모임',
        time: '습관 형성 모임',
        subject: '주제별 모임',
    };
    const typeLabel = typeLabelMap[gs_type] ?? '모임';

    const joinCount = joinPeople.length;
    const isClosed = joinCount >= gs_people;
    const isCurrentMade = user.u_idx === gs_u_id;
    const isJoined = joinPeople.some(p => p.userIdx === user.u_idx); //현재 가입이 됐는지 아닌지

    //배너크기
    const WIDTH = Dimensions.get('window').width;


    // Backdrop 렌더링 함수 추가
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0}
            disappearsOnIndex={-1}
        />
    );

    const renderTabContents = () => {
        return (
            <View>
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: verticalScale(10),
                    marginBottom: verticalScale(25),
                    paddingHorizontal: scale(15)
                }}>
                    <Text style={styles.joinDoneFirstText}>모임 가입이 완료되었어요.</Text>
                    <Entypo name="chevron-thin-right" size={18} color={BLACK} />
                </View>
                {/* 구분선 */}
                <View
                    style={{ height: verticalScale(1), width: '100%', backgroundColor: GRAY.LIGHT }}
                />
                <View style={{
                    marginTop: verticalScale(20),
                    paddingHorizontal: scale(15),
                    flexDirection: 'column'
                }}>
                    <Text style={styles.joinDoneFirstText}>지금 핫한 모임</Text>
                    <ScrollView
                        horizontal
                        bounces={false}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: scale(8), marginTop: verticalScale(10) }}
                    >
                        {dummyRecommend.map((item, index) => (
                            <View
                                key={index}
                                style={{
                                    flexDirection: 'column',
                                    gap: verticalScale(8),
                                    width: scale(108)
                                }}
                            >
                                <Image
                                    source={item.cover}
                                    style={{
                                        width: scale(108),
                                        height: scale(108),
                                    }}
                                    resizeMode="cover"
                                />
                                <Text
                                    style={{
                                        fontSize: moderateScale(14),
                                        fontWeight: '600',
                                        color: BLACK,
                                        width: scale(108),
                                    }}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {item.title}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            </View>
        );
    };

    return (
        <>
            <View style={[styles.container, { paddingTop: top }]}>
                {/* 고정된 헤더 */}
                <View style={styles.header}>
                    <BackButton />
                    <Pressable onPress={
                        () => {
                            navigation.navigate(MainRoutes.ALARM);
                        }
                    }>
                        <BellIcon width={40} height={24} />
                    </Pressable>
                </View>

                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        paddingBottom: 150
                    }}
                    bounces={false}
                >
                    {/* 이미지 영역 */}
                    <Image
                        source={{ uri: coverUri }}
                        style={{ marginTop: 5, backgroundColor: GRAY.LIGHT, width: '100%', aspectRatio: 1, }}
                    />

                    {/* 모임 개요 */}
                    <View style={{ marginBottom: 20, padding: 20, backgroundColor: "#FAFAF7" }}>
                        <Text style={{
                            paddingVertical: 10,
                            fontSize: fontScale(16), color: GRAY.DEFAULT, fontWeight: '500'
                        }}>
                            {typeLabel}</Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{
                                paddingBottom: 10,
                                fontSize: fontScale(26),
                                fontWeight: '500',
                                width: '80%',
                                lineHeight: 35
                            }}>{gs_name}</Text>
                            <Text style={{
                                paddingBottom: 10,
                                fontSize: fontScale(26),
                                fontWeight: '600',
                            }}>{joinCount}/{gs_people}</Text>
                        </View>
                        <Text style={{ paddingVertical: 10, fontSize: fontScale(15), fontWeight: '300', lineHeight: 25 }}>
                            {gs_intro}
                        </Text>
                        <View style={{ marginTop: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                            {keywords.map((kw, idx) => (
                                <Chips
                                    key={idx}
                                    styles={{
                                        container: {
                                            backgroundColor: PRIMARY.DEFAULT,
                                            borderWidth: 0,
                                            paddingVertical: 5,
                                            marginRight: 5,
                                            marginBottom: 5
                                        }
                                    }}
                                    keyword={kw}
                                />
                            ))}
                        </View>
                    </View>

                    {/* 공유도서 / 주제 / 시간  & 모임원 */}
                    <View style={{ alignItems: 'center' }}>
                        {/* gs_type === 'book' → 공유 도서 */}
                        {gs_type === 'book' && (
                            <View style={[styles.secondBox, { paddingBottom: verticalScale(16) }]}>
                                <Text style={[styles.secondTitleText,
                                {
                                    marginBottom: verticalScale(10),

                                }
                                ]}>공유 도서</Text>
                                <Text style={styles.secondText}>
                                    {title || '-'}{title && author ? ' | ' : ''}{author || (title ? '' : '-')}
                                </Text>
                            </View>
                        )}

                        {/* gs_type === 'time' -> 한 주당 목표시간 */}
                        {gs_type === 'time' && (
                            <View style={[styles.secondBox, { height: WIDTH * 0.25 }]}>
                                <Text style={styles.secondTitleText}>한 주당 목표시간</Text>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={{ fontSize: 40, fontWeight: '400', position: 'absolute', top: -30 }}>
                                        {hours}H {String(minutes).padStart(2, '0')}M
                                    </Text>
                                </View>
                            </View>
                        )}

                        {/* gs_type === 'subject' -> 공유 주제 */}
                        {gs_type === 'subject' && (
                            <View style={[styles.secondBox, { height: WIDTH * 0.25 }]}>
                                <Text style={styles.secondTitleText}>공유 주제</Text>
                                <Text style={styles.secondText}>{gs_subject || '-'}</Text>
                            </View>
                        )}

                        {/* 모임원 공통 */}
                        <View style={[styles.secondBox, { height: WIDTH * 0.25 }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={styles.secondTitleText}>모임원</Text>
                                <Pressable

                                    onPress={() => navigation.navigate(MainRoutes.GATHERING_STACK,
                                        {
                                            screen: 'GatheringJoin',
                                            params: {
                                                gs_id: gs_id,
                                                gs_name: gs_name
                                            },
                                        }
                                    )}

                                >
                                    <Octicons name="arrow-right" size={24} color={GRAY.DEFAULT} />
                                </Pressable>
                            </View>

                            {/* 프로필 이미지 */}
                            <ProfileRow
                                images={joinPeople?.map(person => person.profileUri) || []}
                                overlap={5}
                                maxVisible={9}
                                isRelay={false}
                            />
                        </View>
                    </View>

                    {/* 모임 이야기 */}
                    <View style={{ marginTop: 30, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 }}>
                        <Text style={{
                            fontSize: fontScale(16),
                            fontWeight: '500'
                        }}>모임 이야기</Text>
                        <Pressable

                            onPress={() => navigation.navigate(MainRoutes.GATHERING_STACK,
                                {
                                    screen: 'GatheringPostList',
                                    params: {
                                        gs_id: gs_id,
                                        gs_name: gs_name
                                    },
                                }
                            )}
                        >
                            <Octicons name="arrow-right" size={24} color={GRAY.DEFAULT} />
                        </Pressable>
                    </View>

                    {posts.length === 0 ?
                        (<View style={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            paddingVertical: verticalScale(50),
                        }}>
                            <Text style={{ color: GRAY.DARK }}>모임 이야기가 아직 없어요</Text>
                        </View>)
                        :

                        (
                            <View style={{ marginBottom: 20, alignItems: 'center' }}>
                                {posts.map((item) => (
                                    <View key={item.id}>
                                        <View
                                            style={[styles.thirdBox, { width: scale(370) }]}>
                                            <Text style={{
                                                margin: 15,
                                                fontSize: moderateScale(20),
                                                fontWeight: '500'
                                            }}>{item.title}</Text>
                                            <Text
                                                numberOfLines={3}
                                                ellipsizeMode="tail"
                                                style={{
                                                    marginLeft: 15,
                                                    fontSize: moderateScale(14),
                                                    fontWeight: '400',
                                                    lineHeight: verticalScale(25),
                                                }}>
                                                {item.text}
                                            </Text>
                                            {/* 좋아요/댓글/조회수 + 작성 시간 */}
                                            <View style={styles.ActionAndTime}>
                                                <PostAction
                                                    heart={item.heart}
                                                    comment={item.comment}
                                                    hits={item.hits}
                                                    styles={{
                                                        container: { marginLeft: 50 }
                                                    }}
                                                />
                                                <PostTime time={item.time} />
                                            </View>
                                        </View>
                                    </View>
                                ))}
                            </View>)
                    }

                    {
                        isCurrentMade ? (
                            <Pressable
                                style={{ marginVertical: 20, alignItems: 'center', justifyContent: 'center' }}
                                onPress={() => {
                                    setModalVisible(true);
                                }}
                            >
                                <Text style={{ borderBottomWidth: 0.5, fontWeight: '700', color: GRAY.DEFAULT }}>
                                    모임 폐쇄하기
                                </Text>
                            </Pressable>
                        ) : isJoined ? (
                            <Pressable
                                onPress={async () => {
                                    try {
                                        const res = await axios.patch(`주소/gathering/withdraw`, {
                                            gs_id,
                                            u_idx: user.u_idx,
                                        });


                                        // 프론트 데이터 갱신
                                        setGatheringData(prev => ({
                                            ...prev,
                                            joinPeople: res.data.joinPeople,
                                        }));

                                        // 탈퇴 성공 알림
                                        alert("모임을 탈퇴했습니다.");
                                    } catch (err) {
                                        console.error("탈퇴 실패:", err);
                                        alert("모임 탈퇴 중 오류가 발생했습니다.");
                                    }
                                }}
                                style={{ marginVertical: 20, alignItems: 'center', justifyContent: 'center' }}
                            >
                                <Text style={{ borderBottomWidth: 0.5, fontWeight: '700', color: GRAY.DEFAULT }}>
                                    모임 탈퇴하기
                                </Text>
                            </Pressable>
                        ) : null
                    }

                </ScrollView >

                {/* 하단 고정 버튼 박스 */}
                < View
                    style={
                        [
                            styles.stickyButtonBox,
                            {
                                paddingBottom: Math.max(bottom, 8),
                            },
                        ]}
                >
                    <View style={styles.buttonContainer}>
                        <GatheringGoodButton
                            gsId={gs_id}
                            userId={user.u_idx}           // 실제 로그인 사용자 id
                        />
                        <Button
                            title={
                                isCurrentMade
                                    ? "모임에 글 쓰기"
                                    : isClosed
                                        ? "모집이 마감됐어요"
                                        : isJoined
                                            ? "모임에 글 쓰기"
                                            : "가입하기"
                            }
                            disabled={(isClosed && !isCurrentMade) || loading}
                            styles={{ container: { width: '80%' } }}
                            onPress={async () => {
                                if (isCurrentMade || isJoined) {
                                    navigation.navigate(MainRoutes.GATHERING_STACK, {
                                        screen: 'GatheringWrite',
                                        params: {
                                            gs_id: gs_id,
                                            gs_name: gs_name
                                        },
                                    });
                                } else if (!isClosed) {
                                    try {
                                        const res = await axios.post(`주소/gathering/join`, {
                                            gs_id,
                                            u_idx: user.u_idx,
                                        });

                                        setGatheringData(prev => ({
                                            ...prev,
                                            joinPeople: res.data.joinPeople, // 새 참가자 목록으로 갱신
                                        }));

                                        sheetRef.current?.expand();
                                    } catch (err) {
                                        if (err.response?.status === 409) {
                                            alert("이미 가입된 모임입니다.");
                                        } else {
                                            console.error("모임 가입 실패:", err);
                                            alert("가입 중 오류가 발생했습니다.");
                                        }
                                    }
                                }
                            }}
                        />

                    </View>
                </View >
            </View>
            {/* BottomSheet */}
            <BottomSheet
                ref={sheetRef}
                index={-1} 
                snapPoints={snapPoints}
                enablePanDownToClose={true}
                backgroundStyle={styles.bottomSheetBackground}
                handleIndicatorStyle={styles.handleIndicator}
                backdropComponent={renderBackdrop}
            >
                <BottomSheetView style={styles.bottomSheetContent}>
                    {renderTabContents()}
                </BottomSheetView>
            </BottomSheet>

            {/* 모임 폐쇄 시 알림 모달 */}
            <AlertModal
                visible={modalVisible}
                title={"정말 모임을 폐쇄하시겠어요?"}
                message={"폐쇄를 할 시, 모임과 관련된\n모든 기록들은 사라져요."}
                showCancelButton={true}
                confirmText={"폐쇄하기"}
                cancelText={"취소"}
                onConfirm={async () => {
                    setModalVisible(false);

                    try {
                        const response = await axios.delete(
                            `주소/gathering/set/${gs_id}`
                        );

                        if (response.data.success) {
                            // 성공 -> 모임 목록으로 이동 (또는 이전 화면)
                            navigation.navigate(MainRoutes.HOME_STACK, { screen: 'GatheringList' });
                        }
                    } catch (err) {
                        console.log("모임 폐쇄 실패:", err);
                    }
                }}
                onCancel={() => {
                    setModalVisible(false);

                }}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    stickyButtonBox: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 10,
        paddingTop: 20,
        // 상단 그림자 효과
        shadowColor: BLACK,
        shadowOffset: {
            width: 0,
            height: -1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 5,

    },
    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 10,
    },
    secondBox: {
        paddingHorizontal: 15,
        backgroundColor: GRAY.BRIGHT,
        borderWidth: 1,
        borderColor: GRAY.LIGHT,
        borderRadius: 10,
        width: scale(370),
    },
    secondTitleText: {
        fontSize: fontScale(14), marginVertical: verticalScale(20), color: GRAY.DARK, fontWeight: '300'
    },
    secondText: {
        fontSize: fontScale(16), fontWeight: '300',
    },
    secondTimeText: {
        fontSize: 18, fontWeight: '300'
    },
    thirdBox: {
        paddingVertical: 16, marginTop: 10, backgroundColor: "#FAFAF7", borderRadius: 10,
    },
    ActionAndTime: {
        marginLeft: -35,
        marginRight: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    moreIndicator: {
        backgroundColor: GRAY.LIGHT,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // BottomSheet 관련 스타일
    bottomSheetBackground: {
        backgroundColor: WHITE,        
        borderTopLeftRadius: 15,       
        borderTopRightRadius: 15,
        shadowColor: BLACK,           
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    handleIndicator: {
        backgroundColor: GRAY.LIGHT,
        marginTop: 5,
        width: '10%',
        height: 5,
    },
    bottomSheetContent: {
        flex: 1,
        paddingVertical: 10,
    },
    joinDoneFirstText: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: BLACK
    },
    joinDoneSecondText: {
        fontSize: moderateScale(14),
        fontWeight: '600',
        color: BLACK
    },

});

export default GatheringDetailScreen;