//마이페이지 화면
import { ScrollView, StyleSheet, Text, View, Pressable, RefreshControl, ActivityIndicator, Image } from "react-native";
import { useUserState } from "../../contexts/UserContext";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import DotLogo from "../../../assets/icons/dot._new.svg";
import BellIcon from "../../../assets/icons/bell.svg";
import Chips from "../../components/Common/Chips";
import Button from "../../components/Common/Button";
import HR from "../../components/Common/HR";
import { BLACK, WHITE, PRIMARY, GRAY } from "../../colors";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../navigations/routes";
import TranscriptBook from "../../components/Home/TranscriptBook";
import RankUpIcon from "../../../assets/icons/rank_up.svg";
import { useScale } from "../../hooks/useScale";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AlertModal from "../../components/Common/AlertModal";

const API_BASE = ""; //주소

//목표시간 포맷 변환
function formatMinutesToHHMM(mins) {
    const m = Math.max(0, Number(mins) || 0);
    const hh = String(Math.floor(m / 60)).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    return `${hh}:${mm}`;
}

const MypageScreen = () => {

    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();
    const navigation = useNavigation();
    const [user, setUser] = useUserState();

    const USER_ID = user.u_idx;

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    //모달
    const [modalVisible, setModalVisible] = useState(false);

    //프로필 데이터
    const [profile, setProfile] = useState("");
    const [nicknm, setNicknm] = useState("");
    const [username, setUsername] = useState("");
    const [following, setFollowing] = useState(0);
    const [followers, setFollowers] = useState(0);
    const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState(0);
    const [keywords, setKeywords] = useState([]);

    //내 서재 데이터
    const [library, setLibrary] = useState([]);

    const fetchProfile = useCallback(async () => {
        try {
            setError(null);
            const res = await axios.get(`${API_BASE}/profile/users/${USER_ID}/my`);
            const { user, stats, weeklyGoalMinutes, keywords } = res.data.data;
            setProfile(user.avatarUrl);
            setNicknm(user.nicknm);
            setUsername(user.username);
            setFollowing(stats.following);
            setFollowers(stats.followers);
            setWeeklyGoalMinutes(weeklyGoalMinutes);
            setKeywords(Array.isArray(keywords) ? keywords : []);
        } catch (e) {
            setError("프로필을 불러오는 중 오류가 발생했어요.");
            console.warn(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    useEffect(() => {
        (async () => {
            try {
                const res = await axios.get(`${API_BASE}/library/user`, { params: { u_idx: user.u_idx } });
                setLibrary(Array.isArray(res.data.books) ? res.data.books : []);
            } catch (e) {
                console.warn("내 서재 불러오기 실패:", e);
                setLibrary([]);
            }
        })();
    }, []);

    if (loading) {
        return (
            <View style={[styles.center, { paddingTop: top + 10, backgroundColor: WHITE }]}>
                <ActivityIndicator />
            </View>
        );
    }

    const logout = async () => {
        try {
            await AsyncStorage.removeItem("jwt_token"); // 저장된 토큰 삭제
            setUser(null); // Context 초기화 (Navigation이 AuthStack으로 전환됨)
            console.log("로그아웃 완료");
        } catch (error) {
            console.error("로그아웃 오류:", error);
        }
    };


    return (
        <>
            <ScrollView
                contentContainerStyle={{ paddingTop: top + 10 }}
                showsVerticalScrollIndicator={false}
                bounces={false}
                backgroundColor={WHITE}
            >
                {/* 로고 및 알림*/}
                <View style={styles.LogoContainer}>
                    <DotLogo width={55} height={18} />
                    <BellIcon width={40} height={24} />
                </View>

                <View style={{ paddingHorizontal: 10 }}>
                    {/* 사용자 정보*/}
                    <View style={{ flexDirection: 'row', marginTop: 40, }}>
                        <Image
                            source={{ uri: profile }}
                            resizeMode="cover"
                            style={{
                                width: scale(80),
                                height: scale(80),
                                borderRadius: scale(80) * 0.5,
                                marginHorizontal: 10,
                                backgroundColor: GRAY.LIGHT,
                            }}
                        />
                        <View style={{ alignItems: 'flex-start', }}>
                            <View style={{ flexDirection: 'row', marginBottom: 10, alignItems: 'baseline' }}>
                                <Text style={{ fontSize: 23, fontWeight: '600', marginHorizontal: 5 }}>{nicknm}</Text>
                                <Text style={{ color: GRAY.DARK, marginHorizontal: 5 }}>@{username}</Text>
                            </View>
                            <Pressable
                                onPress={() => navigation.navigate(
                                    MainRoutes.MYPAGE_STACK, { screen: 'Follow' }
                                )}
                            >
                                <View
                                    style={{ flexDirection: 'row', alignItems: 'stretch' }}>

                                    <Text style={{ fontSize: 16, marginHorizontal: 5 }}>팔로잉 {following}</Text>
                                    <Text>|</Text>
                                    <Text style={{ fontSize: 16, marginHorizontal: 5 }}>팔로워 {followers}</Text>

                                </View>
                            </Pressable>

                            {/* 키워드 Chips */}
                            <View style={{ marginVertical: 15, flexDirection: "row", flexWrap: "wrap" }}>
                                {keywords.slice(0, 5).map((kw, idx) => (
                                    <View key={`${kw}-${idx}`} style={{ marginRight: 6, marginBottom: 6 }}>
                                        <Chips
                                            keyword={kw}
                                            styles={{
                                                container: {
                                                    paddingVertical: 3
                                                }
                                            }}
                                        />
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* 프로필 수정 버튼 */}
                    <Button
                        title="프로필 수정"
                        onPress={() => {
                            setModalVisible(true);
                        }}
                        styles={{
                            container: {
                                width: '95%',
                                borderRadius: 3,
                                alignSelf: 'center',
                            },
                            button: { height: verticalScale(32) },
                            title: { fontSize: moderateScale(14), fontWeight: '500' }
                        }}
                        bgColor={BLACK}
                        pressedBgColor={BLACK}
                    />

                    <HR styles={{
                        container: { marginVertical: 15, width: '95%', },
                        line: {
                            borderBottomColor: GRAY.LIGHT, borderBottomWidth: 1.5,
                        }
                    }} />


                    {/* 주간목표독서시간, 랭킹, 보유포인트 */}
                    <View
                        style={{
                            padding: 20,
                            backgroundColor: GRAY.BRIGHT,
                            width: "95%",
                            borderRadius: 8,
                            alignSelf: "center",
                        }}
                    >
                        {/* 상단: 목표 시간 */}
                        <View
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <Text style={{
                                fontSize: moderateScale(14),
                                lineHeight: moderateScale(14) * 1.6,
                            }}>
                                {nicknm}{" 님의\n주간 목표 독서 시간"}
                            </Text>
                            <Text style={{ fontSize: 40, fontWeight: "400" }}> {formatMinutesToHHMM(weeklyGoalMinutes)}</Text>
                        </View>

                        {/* 구분선 */}
                        <View
                            style={{
                                borderBottomColor: GRAY.LIGHT,
                                borderBottomWidth: 1,
                                marginVertical: 15,
                            }}
                        />

                        {/* 하단: 랭킹 / 보유 포인트 */}
                        <View
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                            }}
                        >
                            {/* 랭킹 */}
                            <Pressable
                                onPress={() => navigation.navigate(MainRoutes.MISSION_STACK, { screen: 'RankingList' })}
                                style={{ flexDirection: 'row', justifyContent: 'space-between', flex: 0.5 }}
                            >
                                <Text style={{ fontSize: 14 }}>랭킹</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
                                    <Text style={{ fontSize: 40, fontWeight: "400" }}>3</Text>
                                    <RankUpIcon
                                        style={{
                                            transform: [
                                                { translateX: 0 },  
                                                { translateY: -5 } 
                                            ]
                                        }}
                                    />
                                </View>
                            </Pressable>



                            {/* 구분선 */}
                            <View
                                style={{
                                    width: 1,
                                    backgroundColor: GRAY.LIGHT,
                                    marginHorizontal: 10,
                                }}
                            />

                            {/* 보유 포인트 */}
                            <Pressable
                                onPress={() => navigation.navigate(MainRoutes.MYPAGE_STACK, { screen: 'Point' })}
                                style={{ flexDirection: 'row', justifyContent: 'space-between', flex: 1 }}
                            >

                                <Text style={{ fontSize: 14, }}>보유 포인트</Text>
                                <Text style={{ fontSize: 40, fontWeight: "400" }}>10</Text>

                            </Pressable>
                        </View>
                    </View>
                    {!!error && (
                        <Text style={{ color: "red", padding: 16, textAlign: "center" }}>{error}</Text>
                    )}


                    {/* 내서재 */}
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, marginTop: 20 }}>
                        <Text style={{ marginLeft: scale(10), fontSize: moderateScale(16), fontWeight: "600" }}>내 서재</Text>
                        <Pressable onPress={() => {
                            navigation.navigate(MainRoutes.MYPAGE_STACK, { screen: 'MyLibrary' });
                        }}>
                            <Text style={{ marginRight: 10, fontWeight: "500" }}>전체 보기</Text>
                        </Pressable>
                    </View>

                    <ScrollView
                        horizontal
                        bounces={false}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingLeft: 10, paddingRight: 10 }}
                    >
                        {library.slice(0, 10).map((item) => (
                            <TranscriptBook
                                key={String(item.m_idx ?? item.m_isbn)}
                                coverUri={item.m_cover}          
                                bookTitle={item.m_title}
                                onPress={() => {
                                    navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: item.m_isbn });
                                }}
                            />
                        ))}

                        {/* 서재가 비었을 때 가이드 */}
                        {library.length === 0 && (
                            <View style={{ height: verticalScale(100), justifyContent: 'center' }}>
                                <Text style={{ color: GRAY.DARK, marginLeft: 10 }}>서재가 비어 있어요. 책을 추가해보세요.</Text>
                            </View>
                        )}


                    </ScrollView>

                    <HR styles={{
                        container: { marginVertical: 15, width: '95%', },
                        line: {
                            borderBottomColor: GRAY.LIGHT, borderBottomWidth: 1.5,
                        }
                    }} />

                    {/* 내 독서모임 */}

                    {/* 내 독서 리포트 */}
                    <Pressable
                        onPress={() => {
                            navigation.navigate(MainRoutes.MYPAGE_STACK, { screen: 'Report' });
                        }}
                        style={{ marginLeft: scale(10), marginVertical: verticalScale(5) }}>
                        <Text style={{ fontSize: moderateScale(16), fontWeight: '600', color: BLACK }}>내 독서 리포트</Text>
                    </Pressable>

                    <HR styles={{
                        container: { marginVertical: 15, width: '95%', },
                        line: {
                            borderBottomColor: GRAY.LIGHT, borderBottomWidth: 1.5,
                        }
                    }} />

                    {/* 활동 관리 */}
                    <Pressable
                        onPress={() => {
                            setModalVisible(true);
                        }}
                        style={{ marginLeft: scale(10), marginVertical: verticalScale(5) }}>
                        <Text style={{ fontSize: moderateScale(16), fontWeight: '600', color: BLACK }}>활동 관리</Text>
                    </Pressable>

                    <HR styles={{
                        container: { marginVertical: 15, width: '95%', },
                        line: {
                            borderBottomColor: GRAY.LIGHT, borderBottomWidth: 1.5,
                        }
                    }} />

                    {/* 계정 관리 */}
                    <Pressable
                        onPress={() => {
                            setModalVisible(true);
                        }}
                        style={{ marginLeft: scale(10), marginVertical: verticalScale(5) }}>
                        <Text style={{ fontSize: moderateScale(16), fontWeight: '600', color: BLACK }}>계정 관리</Text>
                    </Pressable>

                    <HR styles={{
                        container: { marginVertical: 15, width: '95%', },
                        line: {
                            borderBottomColor: GRAY.LIGHT, borderBottomWidth: 1.5,
                        }
                    }} />

                </View>
            </ScrollView >
            
            {/* 모달 */}
            <AlertModal
                visible={modalVisible}
                title={"알림"}
                message={"해당 기능은 본 전시에서\n지원되지 않습니다."}
                autoClose={true}
                autoCloseDuration={1500}
                onConfirm={() => {
                    setModalVisible(false);
                }}
            />
        </>

    );
};

const styles = StyleSheet.create({
    LogoContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    center: { flex: 1, alignItems: "center", justifyContent: "center" },

});

export default MypageScreen;