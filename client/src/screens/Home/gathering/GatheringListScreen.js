//독서모임 리스트
import { View, Text, StyleSheet, ScrollView, Pressable, ImageBackground, } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainRoutes, ContentRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import BellIcon from "../../../../assets/icons/bell.svg";
import { Dimensions } from "react-native";
import { GRAY, WHITE, PRIMARY } from "../../../colors";
import GatheringMenu from "../../../components/Home/GatheringMenu";
import InputFAB from "../../../components/Common/InputFAB";
import { LinearGradient } from "expo-linear-gradient";
import { fontScale } from "../../../fontScale";
import { scale, verticalScale, moderateScale } from "../../../scale";


const GatheringListScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();

    // 각 메뉴 버튼을 눌렀을 때 실행될 함수 정의
    const navigateToBookGathering = () => {
        navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringType', params: { type: 'book' } });
    };

    const navigateToSubjectGathering = () => {
        navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringType', params: { type: 'subject' } });
    };

    const navigateToRoutineGathering = () => {
        navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringType', params: { type: 'time' } });
    };

    const navigateToGoodGathering = () => {
        navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringCurrent', params: { current: 'good' } });
    };

    const navigateToJoinGathering = () => {
        navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringCurrent', params: { current: 'join' } });
    };


    //배너 이미지 크기
    const WIDTH = Dimensions.get('window').width * 0.92;
    const HEIGHT = WIDTH * 1.37;

    //4분할 이미지 크기
    const WIDTH_QUAT = WIDTH * 0.49;
    const HEIGHT_QUAT = HEIGHT * 0.48;


    return (
        <View style={[styles.container, { paddingTop: top, }]}>
            {/* 고정된 헤더 */}
            <View style={styles.header}>
                <BackButton
                    onPress={() => navigation.navigate(MainRoutes.CONTENT_TAB, {
                        screen: ContentRoutes.MAIN_HOME,
                    })}
                />
                <BellIcon />
            </View>

            {/* 스크롤 가능한 컨텐츠 */}
            <ScrollView
                style={styles.scrollView}
                bounces={false}
                contentContainerStyle={{
                    paddingBottom: bottom
                }}
            >
                {/* 가장 상단 배너 */}
                <Pressable
                    onPress={() => {
                        navigation.navigate(
                        MainRoutes.GATHERING_STACK, {
                        screen: 'GatheringDetail',
                        params: {
                            gs_id: 88,
                            coverUri: "", // 서버 이미지 경로
                            title: "",
                            author: "",
                        }})
                    }
                    }
                >
                    <ImageBackground
                        source={require('../../../../assets/images/gathering_ex1.jpg')}
                        resizeMode="cover"
                        style={[styles.imageBackgroud, { width: WIDTH, height: HEIGHT }]}
                    >
                        <LinearGradient
                            colors={['transparent', 'rgba(0, 0, 0, 0.6)']}
                            style={styles.overlay}
                        >

                            <View style={[styles.label, { marginTop: 20, marginLeft: 15, width: WIDTH * 0.17, height: WIDTH * 0.08, }]}>
                                <Text style={styles.labelText}>
                                    {"주제 중심"}
                                </Text>
                            </View>

                            <View style={{ flex: 1, justifyContent: 'flex-end', paddingLeft: 20, paddingBottom: 30 }}>
                                <Text style={{ color: WHITE, fontSize: 27, fontWeight: '600', lineHeight: 40 }}>
                                    {"겨울을 맞이할\n모닝 철학 독서"}
                                </Text>
                                <Text style={{ color: WHITE, fontSize: 18, marginTop: 10 }}>
                                    {"철학 관련 모임"}
                                </Text>
                            </View>
                        </LinearGradient>
                    </ImageBackground>
                </Pressable>

                {/* 바로 가기 메뉴 */}
                <View style={{ flexDirection: 'row', gap: 6 }}>
                    <GatheringMenu
                        title="한 권 모임"
                        icon="book"
                        onPress={navigateToBookGathering}
                    />
                    <GatheringMenu
                        title="주제별 모임"
                        icon="subject"
                        onPress={navigateToSubjectGathering}
                    />
                    <GatheringMenu
                        title="습관 형성 모임"
                        icon="routine"
                        onPress={navigateToRoutineGathering}
                    />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 7 }}>
                    <GatheringMenu
                        title="좋아요한 모임"
                        icon="good"
                        onPress={navigateToGoodGathering}
                    />
                    <GatheringMenu
                        title="참여 중 모임"
                        icon="in"
                        onPress={navigateToJoinGathering}
                    />
                </View>


                {/* 내가 좋아할 만한 모임 */}
                <View style={{ marginVertical: verticalScale(40) }}>
                    <View style={{ marginBottom: verticalScale(20) }}>
                        <Text style={{ fontSize: moderateScale(20), fontWeight: '600', marginBottom: 10 }}>내가 좋아할 만한 모임</Text>
                        <Text style={{ fontSize: moderateScale(16) }}>내가 좋아하는 키워드에 딱 맞는 모임이에요</Text>
                    </View>

                    {/* 모임 첫번째 줄 */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 84,
                                    coverUri: "",
                                    title: "[눈 맞추는 소설] 읽기",
                                    author: "김금희, 장은진, 김종광, 서이제, 임선우, 황정은, 천선란",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering1.jpg')}
                                resizeMode="cover"
                                style={styles.imageContainer}
                            >
                                {/* 라벨 */}
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"책 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.5, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"[눈 맞추는 소설] 읽기"}</Text>
                                    <Text style={styles.secondText}>{"눈 맞추는 소설 | 김금희 ..."}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>

                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 86,
                                    coverUri: "",
                                    title: "",
                                    author: "",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering2.jpg')}
                                resizeMode="cover"
                                style={styles.imageContainer}
                            >
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"주제 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.6, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"목표는 퇴사"}</Text>
                                    <Text style={styles.secondText}>{"경제"}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>
                    </View>

                    {/* 모임 두번째 줄 */}
                    <View style={{ marginTop: verticalScale(15), flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 87,
                                    coverUri: "",
                                    title: "",
                                    author: "",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering9.jpg')}
                                resizeMode="cover"
                                style={styles.imageContainer}
                            >
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"주제 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.6, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"실존주의 독파"}</Text>
                                    <Text style={styles.secondText}>{"철학"}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>

                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 85,
                                    coverUri: "",
                                    title: "[사랑과 결함] 읽기",
                                    author: "예소연",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering10.jpg')}
                                resizeMode="cover"
                                style={styles.imageContainer}
                            >
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"책 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.6, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"[사랑과 결함] 읽기"}</Text>
                                    <Text style={styles.secondText}>{"사랑과 결함 | 예소연"}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>
                    </View>
                </View>

                {/* 지금 인기 있는 모임 */}
                <View style={{ marginVertical: verticalScale(10) }}>
                    <View style={{ marginBottom: verticalScale(20) }}>
                        <Text style={{ fontSize: moderateScale(20), fontWeight: '600', marginBottom: 10 }}>인기 모임</Text>
                        <Text style={{ fontSize: moderateScale(16) }}>닷에서 지금 가장 핫한 모임만 추렸어요</Text>
                    </View>
                    <Pressable
                        onPress={() => navigation.navigate(
                            MainRoutes.GATHERING_STACK, {
                            screen: 'GatheringDetail',
                            params: {
                                gs_id: 85,
                                coverUri: "",
                                title: "[사랑과 결함] 읽기",
                                author: "예소연",
                            }
                        })}
                    >
                        <ImageBackground
                            source={require('../../../../assets/images/gathering10.jpg')}
                            resizeMode="cover"
                            style={[styles.imageBackgroud, { borderRadius: 2, marginTop: verticalScale(0), width: WIDTH, height: HEIGHT }]}
                        >
                            <LinearGradient
                                colors={['transparent', 'rgba(0, 0, 0, 0.6)']}
                                style={[styles.overlay, { borderRadius: 2 }]}
                            >
                                <View style={{ flex: 1, justifyContent: 'flex-end', paddingLeft: 20, paddingBottom: 30 }}>
                                    <Text style={{ color: WHITE, fontWeight: '400', fontSize: moderateScale(26), fontWeight: '600', lineHeight: 40 }}>
                                        {"[사랑과 결함] 읽기"}
                                    </Text>
                                    <Text style={{ color: GRAY.LIGHT, fontWeight: '400', fontSize: moderateScale(16), marginTop: 10 }}>
                                        {"사랑과 결함 | 예소연"}
                                    </Text>
                                </View>
                            </LinearGradient>
                        </ImageBackground>
                    </Pressable>

                    <View style={{ flexDirection: 'row', gap: scale(8) }}>
                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 84,
                                    coverUri: "",
                                    title: "[눈 맞추는 소설] 읽기",
                                    author: "김금희, 장은진, 김종광, 서이제, 임선우, 황정은, 천선란",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering1.jpg')}
                                resizeMode="cover"
                                style={[styles.imageContainer, { borderRadius: 2, overflow: 'hidden', width: scale(118), height: verticalScale(157) }]}
                            >
                                {/* 라벨 */}
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"책 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.5, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"[눈 맞추는 ..."}</Text>
                                    <Text style={styles.secondText}>{"눈 맞추는 소설 |..."}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>

                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 86,
                                    coverUri: "",
                                    title: "",
                                    author: "",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering2.jpg')}
                                resizeMode="cover"
                                style={[styles.imageContainer, {
                                    borderRadius: 2,
                                    overflow: 'hidden', width: scale(118), height: verticalScale(157)
                                }]}
                            >
                                {/* 라벨 */}
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"주제 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.5, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"N잡·퇴사·..."}</Text>
                                    <Text style={styles.secondText}>{"경제"}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>

                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: 87,
                                    coverUri: "",
                                    title: "",
                                    author: "",
                                }
                            })}
                        >
                            <ImageBackground
                                source={require('../../../../assets/images/gathering9.jpg')}
                                resizeMode="cover"
                                style={[styles.imageContainer, { borderRadius: 2, overflow: 'hidden', width: scale(118), height: verticalScale(157) }]}
                            >
                                {/* 라벨 */}
                                <View style={[styles.label]}>
                                    <Text style={styles.labelText}>
                                        {"주제 중심"}
                                    </Text>
                                </View>
                                {/* 그라디언트 오버레이 */}
                                <LinearGradient
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                                    locations={[0, 0.5, 1]}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                    }}
                                    pointerEvents="none"
                                />
                                {/* 모임 제목 및 주제 */}
                                <View style={styles.textContainer}>
                                    <Text style={styles.titleText}>{"인간관계·심리학..."}</Text>
                                    <Text style={styles.secondText}>{"철학"}</Text>
                                </View>
                            </ImageBackground>
                        </Pressable>
                    </View>
                </View>
            </ScrollView>

            <InputFAB
                onPress={() => navigation.navigate(MainRoutes.GATHERING_STACK, {
                    screen: 'GatheringSubj',
                    params: { isNewFlow: true }
                })}
                styles={{
                    button: { bottom: WIDTH * 0.3 },
                }}
            />

        </View>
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
    scrollView: {
        flex: 1,
        paddingHorizontal: 15,
    },
    imageBackgroud: {
        marginTop: 20,
        marginBottom: 15,
        backgroundColor: GRAY.DEFAULT,
        alignSelf: 'center',
        borderRadius: 8,
        overflow: 'hidden',
    },
    overlay: {
        flex: 1,
        borderRadius: 8,
    },

    //독서모임
    imageContainer: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: scale(179),
        height: verticalScale(245),
        padding: scale(10),
        overflow: 'hidden',
        borderRadius: 2,
    },
    label: {
        backgroundColor: PRIMARY.DEFAULT,
        borderTopRightRadius: 15,
        borderBottomRightRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        height: verticalScale(25),
        alignSelf: 'flex-start',
        paddingLeft: scale(6),
        paddingRight: scale(8)

    },
    labelText: {
        fontSize: moderateScale(12),
        fontWeight: '400',
    },
    textContainer: {
        flexDirection: 'column',
        gap: verticalScale(5),
        marginBottom: verticalScale(5),
    },
    titleText: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: WHITE,
    },
    secondText: {
        fontSize: moderateScale(13),
        fontWeight: '400',
        color: WHITE
    },
});


export default GatheringListScreen;