//미션 글쓰기 화면
import { StyleSheet, Text, View, Pressable } from "react-native";
import MissionButton from "../../components/Mission/MissionButton";
import { BLACK, WHITE, PRIMARY, GRAY } from "../../colors";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RankingList from "../../components/Mission/RankingList";
import HR from "../../components/Common/HR";
import DotLogo from "../../../assets/icons/dot._new.svg";
import BellIcon from "../../../assets/icons/bell.svg";
import RankingHeaderButton from "../../components/Mission/RankingHeaderButton";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { MainRoutes } from "../../navigations/routes";
import { useScale } from "../../hooks/useScale";
import { useUserState } from "../../contexts/UserContext";
import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import Svg, { Line } from "react-native-svg";

const MissionScreen = () => {
    const navigation = useNavigation();
    

    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState(); //사용자 정보 불러오기
    const userId = user.u_idx;

    // 프로필 상태
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(null);


    //프로필 정보 불러오기
    useEffect(() => {
        const fetchProfile = async () => {
            if (!userId) return;
            try {
                setLoading(true);
                const res = await axios.get(`주소/profile/users/${userId}/mini`);
                setProfile(res.data);
                console.log(res.data);
            } catch (err) {
                console.error("프로필 불러오기 실패:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [userId]);

    return (
        <View style={[styles.container, { paddingTop: top + 10 }]}>
            {/* 로고 및 알림*/}
            <View style={styles.LogoContainer}>
                <DotLogo width={55} height={18} />

                    <BellIcon width={40} height={24} />
     
            </View>

            {/* 랭킹 */}
            <View style={styles.Rankingcontainer}>
                <View>
                    <RankingHeaderButton onPress={() => {
                        navigation.navigate(MainRoutes.MISSION_STACK, { screen: 'RankingList' })
                    }} />
                </View>

                <View style={styles.RankingList}>
                    <RankingList rank={1} name="김독자" percentage={98} />
                    
                    <Svg
                        height={verticalScale(6)}
                        width="95%"
                        alignSelf="center"
                        marginVertical={verticalScale(15)}
                    >
                        <Line
                            x1="0"
                            y1="3"
                            x2="100%"
                            y2="3"
                            stroke={GRAY.DEEP}
                            strokeWidth={verticalScale(3)}
                            strokeDasharray="10 5"
                        />
                    </Svg>

                    <RankingList rank={2} name="헤징" percentage={86} />
                   
                    <Svg
                        height={verticalScale(6)}
                        width="95%"
                        alignSelf="center"
                        marginVertical={verticalScale(15)}
                    >
                        <Line
                            x1="0"
                            y1="3"
                            x2="100%"
                            y2="3"
                            stroke={GRAY.DEEP}
                            strokeWidth={verticalScale(3)}
                            strokeDasharray="10 5"
                        />
                    </Svg>
                    <RankingList rank={3} name="구름속으로" percentage={70} />

                </View>
            </View>

            {/* 글쓰기 버튼 */}
            <View style={styles.missionContaner}>
                <View style={[styles.introMentBox, {
                    gap: verticalScale(7),
                    marginBottom: verticalScale(20)
                }]}>
                    {loading || !profile ? (
                        <Text style={[styles.introName, { fontSize: moderateScale(20) }]}>..... 님,</Text>
                    ) : (
                        <Text style={[styles.introMent, { fontSize: moderateScale(20) }]}>{profile.u_nicknm + " 님,"}</Text>
                    )}
                    <Text style={[styles.introMent, { fontSize: moderateScale(20) }]}>글을 쓰러 가 볼까요?</Text>
                </View>

                <View style={[styles.missonButtons, {
                    paddingHorizontal: scale(16)
                }]}>
                    <MissionButton
                        title={'릴레이 글쓰기'}
                        detail={'다른 사용자와 릴레이로 작성해요'}
                        onPress={() => navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen: 'RelayList' }
                        )}
                        styles={{ button: { width: scale(370) } }}

                    />
                    <MissionButton
                        title={'100일 글쓰기'}
                        detail={'100일간 이어지는 습관 형성과 함께 글쓰기 실력도 향상해요'}
                        onPress={() => navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen: 'HundredDays' }
                        )}
                        styles={{ button: { width: scale(181) } }}
                    />
                    <MissionButton
                        title={'타임어택 글쓰기'}
                        detail={'게으름을 낳는 완벽주는 이제 그만! 일단 쓰고 퇴고해요'}
                        onPress={() => navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen: 'TimeattackSelect' }
                        )}
                        styles={{ button: { width: scale(181) } }}

                    />
                    <MissionButton
                        title={'고전 문장 글쓰기'}
                        detail={'첫 문장 공포증을 타파하기 위해 준비했어요'}
                        onPress={() => navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen: 'Sentence' }
                        )}
                        styles={{ button: { width: scale(181) } }}
                    />
                    <MissionButton
                        title={'랜덤 어휘 글쓰기'}
                        detail={'마땅한 글감이 없는 당신을 위해 준비했어요'}
                        onPress={() => navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen: 'RandomWord', }
                        )}
                        styles={{ button: { width: scale(181) } }}

                    />
                </View>
            </View>

        </View>

    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'stretch',
        backgroundColor: GRAY.BRIGHT,
    },
    LogoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    Rankingcontainer: {
        flex: 0.7,
        marginTop: 10,
        paddingLeft: 15,
        paddingRight: 15,
        backgroundColor: PRIMARY.DEFAULT
    },
    RankingList: {
        justifyContent: 'center',
        alignContent: 'stretch',
    },

    introMentBox: {
        marginLeft: 15,
        marginTop: 25,
        flexDirection: 'column',
    },
    introName: {
        color: BLACK,
        fontWeight: '700',
    },
    introMent: {
        color: BLACK,
        fontWeight: '700',
    },
    missionContaner: {
        flex: 1,
        backgroundColor: WHITE,
    },

    missonButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    }

});

export default MissionScreen;