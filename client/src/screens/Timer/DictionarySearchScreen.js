//사전 검색 UI
import { View, Text, StyleSheet, TextInput, useWindowDimensions, Pressable } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from "@react-navigation/native";
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BackButton from "../../components/Common/BackButton";
import { BLACK, WHITE, GRAY } from "../../colors";
import SearchHistory from "../../components/Common/SearchHistory";
import SearchField from "../../components/Feed/SearchField";
import { useScale } from "../../hooks/useScale";
import BellIcon from "../../../assets/icons/bell.svg";
import MiniTimerBar from "../../components/Timer/MiniTimerBar";

const DICT_RECENT_SEARCH_KEY = "dict_recent_searches";

const DictionarySearchScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();
    const navigation = useNavigation();
    const route = useRoute();

    // TimerScreen에서 넘어온 책 id (타이머 유지용)
    const { idx } = route.params || {};

    const [keyword, setKeyword] = useState("");
    const [recent, setRecent] = useState([]);

    /* 최근 검색어 불러오기 */
    const loadRecentSearches = async () => {
        try {
            const data = await AsyncStorage.getItem(DICT_RECENT_SEARCH_KEY);
            setRecent(data ? JSON.parse(data) : []);
        } catch (e) {
            console.warn("Failed to load dict recent searches:", e);
        }
    };

    /* 검색어 추가(중복 제거, 최대 10개) */
    const addRecentSearch = async (text) => {
        try {
            const q = text.trim();
            if (!q) return;

            let history = [...recent];
            history = [q, ...history.filter((item) => item !== q)];
            if (history.length > 10) history = history.slice(0, 10);

            await AsyncStorage.setItem(DICT_RECENT_SEARCH_KEY, JSON.stringify(history));
            setRecent(history);
        } catch (e) {
            console.warn("Failed to save dict recent search:", e);
        }
    };

    /* 개별 검색어 삭제 */
    const removeSearchItem = async (item) => {
        try {
            const updated = recent.filter((word) => word !== item);
            await AsyncStorage.setItem(DICT_RECENT_SEARCH_KEY, JSON.stringify(updated));
            setRecent(updated);
        } catch (e) {
            console.warn("Failed to remove dict search:", e);
        }
    };

    /* 모두 지우기 */
    const clearRecentSearches = async () => {
        try {
            await AsyncStorage.removeItem(DICT_RECENT_SEARCH_KEY);
            setRecent([]);
        } catch (e) {
            console.warn("Failed to clear dict searches:", e);
        }
    };

    /* 검색 실행 */
    const goSearch = async () => {
        const q = keyword.trim();
        if (!q) return;
        await addRecentSearch(q);
        navigation.navigate(MainRoutes.TIMER_STACK, {
            screen: "DictionResult",
            params: { q : q, idx : idx }, // 검색어와 현재 책 id 전달 (타이머 유지)
        });
    };

    /* 최근 검색어에서 바로 검색 */
    const goSearchWithWord = async (word) => {
        const q = word.trim();
        if (!q) return;
        await addRecentSearch(q);
        navigation.navigate(MainRoutes.TIMER_STACK, {
            screen: "DictionResult",
            params: { q : q, idx : idx }, // 검색어와 현재 책 id 전달 (타이머 유지)
        });
    };


    useEffect(() => {
        loadRecentSearches();
    }, []);



    return (
        <View style={[styles.container, { paddingTop: top + 10 }]}>
            <View style={[styles.header, {paddingHorizontal: scale(20),}]}>
                <BackButton />
                {/* 타이머 */}
                <MiniTimerBar bookId={idx} />
                <BellIcon />
            </View>


            {/* 검색 영역 */}
            <SearchField
                styles={{
                    searchBox: {
                        width: scale(370),
                        alignSelf: 'center',
                        marginTop: verticalScale(20),
                    }
                }}
                value={keyword}
                onChangeText={setKeyword}
                onSubmitEditing={goSearch}
                returnKeyType="search"
                onPress={goSearch}
                active={true}
            />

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
                                onPress={()=>goSearchWithWord(word)}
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
    header: {
        marginTop: 5,
        
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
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

export default DictionarySearchScreen;