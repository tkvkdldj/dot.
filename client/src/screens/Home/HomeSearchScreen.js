//홈 검색 화면
import { View, Text, StyleSheet, TextInput, useWindowDimensions, Pressable } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from "@react-navigation/native";
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BackButton from "../../components/Common/BackButton";
import SearchIcon from "../../../assets/icons/magnifyingglass.svg";
import { BLACK, WHITE, GRAY } from "../../colors";
import SearchHistory from "../../components/Common/SearchHistory";

const RECENT_SEARCH_KEY = "recent_searches";

const HomeSearchScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const layout = useWindowDimensions();

    const [keyword, setKeyword] = useState("");
    const [recent, setRecent] = useState([]);

    /* 최근 검색어 불러오기 */
    const loadRecentSearches = async () => {
        try {
            const data = await AsyncStorage.getItem(RECENT_SEARCH_KEY);
            setRecent(data ? JSON.parse(data) : []);
        } catch (e) {
            console.warn("Failed to load recent searches:", e);
        }
    };

    /* 검색어 추가 */
    const addRecentSearch = async (text) => {
        try {
            const q = text.trim();
            if (!q) return;

            let history = [...recent];
            // 중복 제거 후 최신 순으로 정렬
            history = [q, ...history.filter(item => item !== q)];
            // 최대 10개까지만 유지
            if (history.length > 10) history = history.slice(0, 10);

            await AsyncStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(history));
            setRecent(history);
        } catch (e) {
            console.warn("Failed to save recent search:", e);
        }
    };

    /* 개별 검색어 삭제 */
    const removeSearchItem = async (item) => {
        try {
            const updated = recent.filter(word => word !== item);
            await AsyncStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(updated));
            setRecent(updated);
        } catch (e) {
            console.warn("Failed to remove search:", e);
        }
    };

    /*  모두 지우기 */
    const clearRecentSearches = async () => {
        try {
            await AsyncStorage.removeItem(RECENT_SEARCH_KEY);
            setRecent([]);
        } catch (e) {
            console.warn("Failed to clear recent searches:", e);
        }
    };

    /* 검색 실행 */
    const goSearch = async () => {
        const q = keyword.trim();
        if (!q) return;

        await addRecentSearch(q);
        navigation.navigate(
            MainRoutes.HOME_STACK, { screen: 'searchResult', params: { q } }
        );
    };

    /* 화면 진입 시 최근 검색어 불러오기 */
    useEffect(() => {
        loadRecentSearches();
    }, []);

    return (
        <View style={[styles.container, { paddingTop: top + 10 }]}>
            <View style={{ marginTop: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={styles.searchArea}>
                    <BackButton 
                    onPress={()=>navigation.navigate(MainRoutes.CONTENT_TAB, 
                        {screen : ContentRoutes.MAIN_HOME}
                    )}
                    />
                    <TextInput
                        placeholder="검색어를 입력해 주세요"
                        value={keyword}
                        onChangeText={setKeyword}
                        onSubmitEditing={goSearch}
                        style={{ marginLeft: 15, fontSize: 17 }}
                        returnKeyType="search"
                    />
                </View>

                <Pressable onPress={goSearch}>
                    <SearchIcon
                        style={{ marginRight: 20 }}
                    />
                </Pressable>
            </View>

            <View style={styles.recentArea}>
                <View style={styles.recentHeader}>
                    <Text style={styles.recentTitle}>최근 검색어</Text>
                    {recent.length > 0 && (
                        <Pressable onPress={clearRecentSearches}>
                            <Text style={{ color: GRAY.DARK }}>모두 지우기</Text>
                        </Pressable>
                    )}
                </View>

                {recent.length === 0 ? (
                    <View style={{ marginTop: 20, alignItems: "center" }}>
                        <Text>최근 검색어가 없습니다.</Text>
                    </View>
                ) : (
                    <View style={styles.historyWrap}>
                        {recent.map((word, idx) => (
                            <Pressable
                                key={idx}
                                onPress={() =>
                                    navigation.navigate(MainRoutes.HOME_STACK, {
                                        screen: "searchResult",
                                        params: { q: word },
                                    })
                                }
                            >
                                <SearchHistory
                                    keyword={word}
                                    styles={{ container: { marginRight: 8, marginBottom: 8 } }}
                                    onRemove={()=>removeSearchItem(word)}
                                />
    
                            </Pressable>
                        ))}
                    </View>
                )}
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    searchArea: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    //검색 영역
    recentArea: {
        marginHorizontal: 20,
        marginTop: 20,
    },
    recentHeader: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
    },
    recentTitle: {
        fontSize: 17,
        fontWeight: "600",
    },
    historyWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 15,
    },
});

export default HomeSearchScreen;