//랭킹 리스트 화면
import { View, StyleSheet, Text, Pressable, Image, ScrollView, ImageBackground, Dimensions } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { fontScale } from "../../fontScale";
import { GRAY, PRIMARY, BLACK, WHITE } from "../../colors";
import { useScale } from "../../hooks/useScale";
import { useUserState } from "../../contexts/UserContext";

const rankingData = [
    { id: 1, nickname: '김독자', point: 98 },
    { id: 2, nickname: '헤징', point: 86 },
    { id: 3, nickname: '구름속으로', point: 70 },
    { id: 4, nickname: '북카페거북이', point: 68 },
    { id: 5, nickname: '책읽는토끼', point: 56 },
    { id: 6, nickname: '크랭크', point: 50 },
    { id: 7, nickname: '닷닷닷', point: 48 },
    { id: 8, nickname: '바람의아이', point: 36 },
    { id: 9, nickname: '다주', point: 30 },
];

const RankingListScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();

    const MVP_WIDTH = scale(370);
    const MVP_HEIGHT = verticalScale(237);
    const MINE_HEIGHT = verticalScale(71);

    // u_idx -> rankingData index 매핑 (전시용)
    const userRankingIndexMap = {
        9: 3,  // 북카페거북이
        10: 4, // 책읽는토끼
    };

    const currentUserIndex =
        userRankingIndexMap[user?.u_idx] ?? null;

    const currentUser =
        currentUserIndex !== null ? rankingData[currentUserIndex] : null;

    const currentUserRanking =
        currentUserIndex !== null ? currentUserIndex + 1 : null;



    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                {/* 월간 MVP 영역 */}
                <View
                    style={{
                        marginTop: verticalScale(20),
                        alignSelf: 'center',
                        width: MVP_WIDTH,
                        height: MVP_HEIGHT,
                        borderWidth: 2,
                        borderColor: GRAY.LIGHT,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 4
                    }}
                >
                    <ImageBackground
                        source={require('../../../assets/images/mvp_pattern.jpg')}
                        style={{
                            width: MVP_WIDTH * 0.99,
                            height: MVP_HEIGHT * 0.99,
                            overflow: 'hidden',
                            borderRadius: 4
                        }}
                    >
                        <View style={{ margin: 15 }}>
                            {/* 제목 */}
                            <Text
                                style={{
                                    fontSize: moderateScale(20),
                                    fontWeight: '600',
                                    color: BLACK,
                                    marginBottom: 12,
                                }}
                            >10월의 MVP</Text>
                            {/* 프로필 */}
                            <View style={{
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: 7,
                            }}>
                                <Image
                                    source={require('../../../assets/images/mvp_profile.png')}
                                    style={{
                                        marginBottom: 5,
                                        width: MVP_WIDTH * 0.25,
                                        height: MVP_WIDTH * 0.25,
                                        borderRadius: (MVP_WIDTH * 0.25) * 0.5,
                                    }}
                                />
                                <Text
                                    style={{
                                        fontSize: moderateScale(28),
                                        fontWeight: '600',
                                        color: BLACK
                                    }}
                                >쵸코송이</Text>
                                <Text
                                    style={{
                                        fontSize: moderateScale(16),
                                        fontWeight: '600',
                                        color: BLACK
                                    }}
                                >240P</Text>
                            </View>
                        </View>
                    </ImageBackground>
                </View>

                {/* 랭킹 순위 영역 */}
                <View>
                    <Text style={styles.rankingTitle}>이번 주 랭킹</Text>
                    {rankingData.map((item, index) => {
                        const isCurrentUser = index === currentUserIndex;

                        return (
                            <View key={item.id}>
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        paddingHorizontal: 7,
                                        backgroundColor: isCurrentUser ? PRIMARY.BRIGHT : 'transparent',
                                    }}
                                >
                                    <View style={{ flexDirection: 'row', gap: 15, paddingVertical: 20 }}>
                                        <Text style={styles.rankingText}>{index + 1}</Text>
                                        <Text style={styles.rankingText}>{item.nickname}</Text>
                                    </View>
                                    <Text style={styles.rankingText}>{item.point}P</Text>
                                </View>

                                <View
                                    style={{
                                        width: MVP_WIDTH,
                                        height: 1,
                                        backgroundColor: GRAY.LIGHT,
                                    }}
                                />
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
            {currentUser && (
                <View
                    style={[
                        styles.stickyShadowBox,
                        {
                            paddingTop: top * 0.25,
                            paddingBottom: bottom
                        },
                    ]}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: MVP_WIDTH,
                            height: MINE_HEIGHT,
                            alignSelf: 'center',
                            borderRadius: 5,
                            backgroundColor: PRIMARY.DEFAULT,
                            paddingHorizontal: 15,
                        }}
                    >
                        <View style={{
                            flexDirection: 'row',
                            gap: 15,
                            alignItems: 'center'
                        }}>
                            {/* 동적으로 변경 */}
                            <Text style={styles.myRankingText}>{currentUserRanking}</Text>
                            <Text style={styles.myRankingText}>{currentUser.nickname}</Text>
                        </View>
                        <Text style={styles.myRankingText}>{currentUser.point}P</Text>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    rankingTitle: {
        marginTop: 25,
        marginBottom: 10,
        fontSize: fontScale(20),
        fontWeight: '600',
        color: BLACK,
    },
    rankingText: {
        fontSize: fontScale(24),
        fontWeight: '400',
        color: BLACK,
    },
    rankingNum: {
        fontSize: fontScale(24),
        fontWeight: '400',
        color: BLACK,
    },
    myRankingText: {
        fontSize: fontScale(27),
        fontWeight: '400',
        color: BLACK,
    },
    //하단 고정 영역
    stickyShadowBox: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        // 상단 그림자 효과
        shadowColor: BLACK,
        shadowOffset: {
            width: 0,
            height: -1,
        },
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
});

export default RankingListScreen;