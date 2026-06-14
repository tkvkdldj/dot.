//팔로우 화면
import { FlatList, StyleSheet, Text, View, Pressable, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useCallback, useEffect } from "react";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import BackButton from "../../components/Common/BackButton";
import { useNavigation } from "@react-navigation/native";
import FollowList from "../../components/Mypage/FollowList";
import { GRAY, BLACK, WHITE } from "../../colors";
import axios from 'axios';
import { scale, verticalScale, moderateScale } from "../../scale";
import { useUserState } from "../../contexts/UserContext";


const API_BASE = ""; //주소

// 팔로잉 목록 가져오기
async function getFollowing(userId, { cursor, limit = 30 } = {}) {
    const res = await axios.get(`${API_BASE}/follow/users/${userId}/following`, {
        params: { cursor, limit }
    });
    return res.data; 
}

// 팔로워 목록 가져오기
async function getFollowers(userId, { cursor, limit = 30 } = {}) {
    const res = await axios.get(`${API_BASE}/follow/users/${userId}/followers`, {
        params: { cursor, limit }
    });
    return res.data; 
}

// 팔로우
async function follow(meId, targetUserId) {
    const res = await axios.post(`${API_BASE}/follow/follows`, { meId, targetUserId });
    return res.data;
}

// 언팔로우
async function unfollowById(followId) {
    const res = await axios.delete(`${API_BASE}/follow/follows/${followId}`);
    return res.data || {}; 
}


const FollowScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const layout = useWindowDimensions();
    const [user] = useUserState(); //사용자 정보

    const A = user.u_idx; // 로그인 사용자 id

    // TabView 상태
    const [index, setIndex] = useState(0);
    const [routes] = useState([
        { key: "followers", title: "팔로워" },
        { key: "following", title: "팔로잉" },
    ]);

    // 상태: followers / following 각각 데이터 & nextCursor
    const [followers, setFollowers] = useState([]); // [{user, relation}]
    const [followersCursor, setFollowersCursor] = useState(null);
    const [followersLoading, setFollowersLoading] = useState(false);
    const [followersRefreshing, setFollowersRefreshing] = useState(false);

    const [following, setFollowing] = useState([]);
    const [followingCursor, setFollowingCursor] = useState(null);
    const [followingLoading, setFollowingLoading] = useState(false);
    const [followingRefreshing, setFollowingRefreshing] = useState(false);

    // 초기 로드
    useEffect(() => {
        loadFollowers(true);
        loadFollowing(true);
    }, []);

    // followers 불러오기
    const loadFollowers = useCallback(async (initial = false) => {
        if (followersLoading) return;
        try {
            initial ? setFollowersRefreshing(true) : setFollowersLoading(true);
            const cursor = initial ? null : followersCursor;
            const res = await getFollowers(A, { cursor, limit: 30 });
            const next = res.data || [];
            setFollowers(prev => (initial ? next : [...prev, ...next]));
            setFollowersCursor(res.nextCursor || null);
        } catch (e) {
            console.warn(e);
        } finally {
            initial ? setFollowersRefreshing(false) : setFollowersLoading(false);
        }
    }, [A, followersCursor, followersLoading]);

    // following 불러오기
    const loadFollowing = useCallback(async (initial = false) => {
        if (followingLoading) return;
        try {
            initial ? setFollowingRefreshing(true) : setFollowingLoading(true);
            const cursor = initial ? null : followingCursor;
            const res = await getFollowing(A, { cursor, limit: 30 });
            const next = res.data || [];
            setFollowing(prev => (initial ? next : [...prev, ...next]));
            setFollowingCursor(res.nextCursor || null);
        } catch (e) {
            console.warn(e);
        } finally {
            initial ? setFollowingRefreshing(false) : setFollowingLoading(false);
        }
    }, [A, followingCursor, followingLoading]);

    // 맞팔 (followers 탭에서 버튼)
    const handleFollowBack = useCallback(async (userId) => {
        try {
            const res = await follow(A, userId);
            const myFollowId = res.id;

            // followers 목록에서 i_follow=true + my_follow_id 업데이트
            setFollowers(prev => prev.map(it =>
                it.user.id === userId
                    ? { ...it, relation: { ...it.relation, i_follow: true, my_follow_id: myFollowId } }
                    : it
            ));

            // 선택: following 목록에도 같은 유저를 추가(동기화 원할 때)
            // 이미 있는지 체크 후 prepend
            setFollowing(prev => {
                const exists = prev.some(it => it.user.id === userId);
                if (exists) return prev;
                // they_follow 값은 followers 아이템 기준으로 참조 가능
                const src = followers.find(it => it.user.id === userId);
                const theyFollow = src ? src.relation.they_follow : false;
                return [
                    {
                        user: src ? src.user : { id: userId, username: "", nicknm: "", avatarUrl: null },
                        relation: {
                            i_follow: true,
                            they_follow: theyFollow,
                            my_follow_id: myFollowId,
                            their_follow_id: src ? src.relation.their_follow_id : null,
                        },
                    },
                    ...prev,
                ];
            });
        } catch (e) {
            console.warn(e);
        }
    }, [A, followers]);

    // 언팔 (following 탭에서 버튼)
    const handleUnfollow = useCallback(async (myFollowId, userId) => {
        try {
            await unfollowById(myFollowId);

            // following 목록에서 제거
            setFollowing(prev => prev.filter(it => it.user.id !== userId));

            // followers 목록에 존재한다면 i_follow=false 로만 업데이트
            setFollowers(prev => prev.map(it =>
                it.user.id === userId
                    ? { ...it, relation: { ...it.relation, i_follow: false, my_follow_id: null } }
                    : it
            ));
        } catch (e) {
            console.warn(e);
        }
    }, []);


    // ---- 탭별 렌더링 ----
    //팔로워 리스트
    const FollowersTab = () => (
        <View style={{ paddingRight: scale(15), paddingLeft: scale(10) }}>
            <FlatList
                data={followers}
                keyExtractor={(item) => String(item.user.id)}
                contentContainerStyle={{ paddingHorizontal: 0, }}
                refreshing={followersRefreshing}
                onRefresh={() => loadFollowers(true)}
                renderItem={({ item }) => (
                    <FollowList
                        mode="followers"
                        nicknm={item.user.nicknm}
                        id={item.user.username}
                        profileUri={item.user.avatarUrl}
                        isMutual={!!(item.relation.i_follow && item.relation.they_follow)}
                        onFollowBack={() => handleFollowBack(item.user.id)}
                        onUnfollow={
                            item.relation.my_follow_id
                                ? () => handleUnfollow(item.relation.my_follow_id, item.user.id)
                                : undefined
                        }
                        isList={true}
                    />
                )}
                onEndReachedThreshold={0.6}
                onEndReached={() => {
                    if (followersCursor && !followersLoading) loadFollowers(false);
                }}
                ListFooterComponent={
                    followersLoading ? <ActivityIndicator style={{ paddingVertical: 16 }} /> : null
                }
                bounces={false}
            />
        </View>
    );

    //팔로잉 리스트
    const FollowingTab = () => (
        <View style={{ paddingRight: scale(15), paddingLeft: scale(10) }}>
            <FlatList
                data={following}
                keyExtractor={(item) => String(item.user.id)}
                contentContainerStyle={{ paddingHorizontal: 0, }}
                refreshing={followingRefreshing}
                onRefresh={() => loadFollowing(true)}
                renderItem={({ item }) => (
                    <FollowList
                        mode="following"
                        nicknm={item.user.nicknm}
                        id={item.user.username}
                        profileUri={item.user.avatarUrl}
                        isMutual={!!(item.relation.i_follow && item.relation.they_follow)}
                        onUnfollow={
                            item.relation.my_follow_id
                                ? () => handleUnfollow(item.relation.my_follow_id, item.user.id)
                                : undefined
                        }
                        isList={true}
                    />
                )}
                onEndReachedThreshold={0.6}
                onEndReached={() => {
                    if (followingCursor && !followingLoading) loadFollowing(false);
                }}
                ListFooterComponent={
                    followingLoading ? <ActivityIndicator style={{ paddingVertical: 16 }} /> : null
                }
            />
        </View>
    );

    const renderScene = SceneMap({
        followers: FollowersTab,
        following: FollowingTab, 
    });

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            {/* 스와이프 가능한 탭 */}
            <TabView
                navigationState={{ index, routes }}
                renderScene={renderScene}
                onIndexChange={setIndex}
                initialLayout={{ width: layout.width }}
                renderTabBar={(props) => (
                    <TabBar
                        {...props}
                        indicatorStyle={{ backgroundColor: BLACK }}
                        style={{
                            backgroundColor: WHITE,
                            borderBottomColor: GRAY.LIGHT,
                            borderBottomWidth: 1,
                        }}
                        labelStyle={{ color: BLACK, fontWeight: "600" }}
                        inactiveColor={GRAY.LIGHT}
                        activeColor={BLACK}
                    />
                )}
            />
        </View>


    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 10,
    },

});
export default FollowScreen;