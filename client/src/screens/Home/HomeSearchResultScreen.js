//홈 검색 결과 화면
import { View, Text, StyleSheet, TextInput, useWindowDimensions, FlatList, ActivityIndicator, Pressable } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from "@react-navigation/native";
import { MainRoutes } from '../../navigations/routes';
import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import BackButton from "../../components/Common/BackButton";
import SearchHistory from "../../components/Common/SearchHistory";
import SearchIcon from "../../../assets/icons/magnifyingglass.svg";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import { BLACK, WHITE, GRAY } from "../../colors";
import TranscriptBook from "../../components/Home/TranscriptBook"; // 책 검색 결과
import FollowList from "../../components/Mypage/FollowList";
import axios from "axios";

const API_BASE = ""; //주소

/* 같은 파일에 API 호출 함수 포함 */
async function fetchBooks(q) {
    const res = await axios.get(`${API_BASE}/books/search`, { params: { q } });
    return res.data; // { ok:true, data:[...] }
}

async function fetchUsers(q, limit = 20, cursor) {
    const res = await axios.get(`${API_BASE}/users/search`, { params: { q, limit, cursor } });
    return res.data; // { ok:true, data:[...], nextCursor }
}

const HomeSearchResultScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const layout = useWindowDimensions();
    const route = useRoute();
    const q = route.params?.q || ""; // 네비게이션에서 넘어온 검색어

    // TabView 상태
    const [index, setIndex] = useState(0);
    const [routes] = useState([
        { key: "books", title: "책" },
        { key: "users", title: "사용자" },
    ]);

    // 책 상태(단일로드)
    const [books, setBooks] = useState([]);
    const [booksLoading, setBooksLoading] = useState(false);

    // 사용자 상태 (프리패치 + 커서로 더보기)
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersCursor, setUsersCursor] = useState(null);
    const [usersPrefetched, setUsersPrefetched] = useState(false);

    // 검색어 바뀌면 초기화 + 로드
    useEffect(() => {
        if (!q) return;

        // 초기화
        setBooks([]); setUsers([]); setUsersCursor(null); setUsersPrefetched(false);

        // 1) 책: 한 번만 로드
        (async () => {
            setBooksLoading(true);
            try {
                const r = await fetchBooks(q);
                if (r?.ok) setBooks(r.data || []);
            } catch (e) {
                console.warn("books error:", e?.response?.data || e.message);
            } finally {
                setBooksLoading(false);
            }
        })();

        // 2) 사용자: 얕게 프리패치(limit 10)
        (async () => {
            setUsersLoading(true);
            try {
                const r = await fetchUsers(q, 10);
                if (r?.ok) {
                    setUsers(r.data || []);
                    setUsersCursor(r.nextCursor || null);
                    setUsersPrefetched(true);
                }
            } catch (e) {
                console.warn("users prefetch error:", e?.response?.data || e.message);
            } finally {
                setUsersLoading(false);
            }
        })();
    }, [q]);

    // 사용자 더 불러오기(스크롤)
    const loadMoreUsers = useCallback(async () => {
        if (usersLoading || !usersCursor) return;
        setUsersLoading(true);
        try {
            const r = await fetchUsers(q, 20, usersCursor);
            if (r?.ok) {
                setUsers(prev => [...prev, ...(r.data || [])]);
                setUsersCursor(r.nextCursor || null);
            }
        } catch (e) {
            console.warn("users more error:", e?.response?.data || e.message);
        } finally {
            setUsersLoading(false);
        }
    }, [usersLoading, usersCursor, q]);

    // 사용자 탭 진입 보장 로드(프리패치 실패 대비)
    useEffect(() => {
        if (routes[index].key !== "users") return;
        if (usersPrefetched) return;
        (async () => {
            setUsersLoading(true);
            try {
                const r = await fetchUsers(q, 20);
                if (r?.ok) {
                    setUsers(r.data || []);
                    setUsersCursor(r.nextCursor || null);
                    setUsersPrefetched(true);
                }
            } catch (e) {
                console.warn("users tab fetch error:", e?.response?.data || e.message);
            } finally {
                setUsersLoading(false);
            }
        })();
    }, [index, q, routes, usersPrefetched]);


    const BookTab = () => (
        <FlatList
            data={books}
            keyExtractor={(item) => String(item.isbn13)}
            renderItem={({ item }) => (
                <TranscriptBook
                    coverUri={item.cover}
                    bookTitle={item.title}
                    bookAuthor={item.author}
                    onPress={() => {
                        console.log("go detail", item.isbn13);
                        navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: item.isbn13 });
                    }}
                />
            )}
            numColumns={3}
            columnWrapperStyle={{ justifyContent: "flex-start", gap: 5, marginBottom: 15 }}
            contentContainerStyle={{ 
                marginTop: 20, 
                paddingHorizontal: 20, //강제
                paddingBottom: bottom 
            }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
                booksLoading
                    ? <ActivityIndicator style={{ marginTop: 32 }} />
                    : <Text style={{ textAlign: "center", marginTop: 32, color: GRAY.DARK }}>검색 결과가 없습니다.</Text>
            }
            bounces={false}
        />

    );

    const UserTab = () => (
        <FlatList
            data={users}
            keyExtractor={(item) => String(item.user.id)}
            renderItem={({ item }) => (
                <FollowList
                    // 검색 모드(버튼 숨김): mode 전달하지 않음
                    nicknm={item.user.nicknm}
                    id={item.user.username}
                    profileUri={item.user.avatarUrl}
                    isMutual={!!(item.relation.i_follow && item.relation.they_follow)}
                    isList={true}
                />
            )}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottom }}
            onEndReachedThreshold={0.6}
            onEndReached={loadMoreUsers}  // 사용자만 커서 기반 더보기
            ListEmptyComponent={
                usersLoading
                    ? <ActivityIndicator style={{ marginTop: 32 }} />
                    : <Text style={{ textAlign: "center", marginTop: 32, color: GRAY.DARK }}>검색 결과가 없습니다.</Text>
            }
            ListFooterComponent={usersLoading ? <ActivityIndicator style={{ paddingVertical: 16 }} /> : null}
        />
    );



    const renderScene = useMemo(() => SceneMap({
        books: BookTab,
        users: UserTab,
    }), [books, users, booksLoading, usersLoading, bottom]);

    return (
        <View style={[styles.container, { paddingTop: top + 10 }]}>
            <View style={styles.headerRow}>
                <View style={styles.searchArea}>
                    <BackButton 
                    onPress={()=>navigation.navigate(MainRoutes.HOME_STACK,
                        {screen : 'search'}
                    )}
                    />
                    <Text style={{ marginLeft: 10, fontSize: 16 }} numberOfLines={1}>{q}</Text>
                </View>
                <Pressable onPress={() => navigation.goBack()}>
                    <SearchIcon style={{ marginRight: 20 }} />
                </Pressable>
            </View>


            {/* 탭 영역  */}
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
                            borderBottomWidth: 1.5,
                            width: '90%',
                            alignSelf: 'center',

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
    headerRow: { marginTop: 5, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    searchArea: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,

    },
});

export default HomeSearchResultScreen;