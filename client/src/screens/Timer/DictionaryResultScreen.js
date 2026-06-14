//사전 검색 결과
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView, ActivityIndicator } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import BellIcon from "../../../assets/icons/bell.svg";
import SearchIcon from '../../../assets/icons/magnifyingglass.svg';
import { GRAY, BLACK, WHITE } from "../../colors";
import { MainRoutes } from "../../navigations/routes";
import MiniTimerBar from "../../components/Timer/MiniTimerBar";
import axios from "axios";
import { useState, useEffect } from "react";

const API_BASE = ""; //주소

const DictionaryResultScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const route = useRoute();
    const { q, idx } = route.params || {};

    const [wordData, setWordData] = useState({ total: 0, items: [] });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /* 검색 API 호출 */
    const fetchDictionaryData = async () => {
        if (!q) return;
        setLoading(true);
        setError(null);

        try {
            const res = await axios.get(`${API_BASE}/dictionary/search`, {
                params: { query: q },
            });

            // 정상 응답
            setWordData(res.data);
  
        } catch (err) {
            console.error("Dictionary search error:", err);
            setError("검색 결과를 불러오지 못했습니다.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDictionaryData();
    }, [q]);

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <MiniTimerBar bookId={idx} />
                <BellIcon />
            </View>

            {/* 검색결과필드 */}
            <View style={[styles.searchBox, {
                height: verticalScale(40),
                width: scale(370),
                marginTop: verticalScale(20)
            }]}>
                <Text>{q}</Text>
                <SearchIcon />
            </View>

            {/* 결과 리스트 */}
            {loading ? (
                <View style={{ marginTop: 50, alignItems: "center" }}>
                    <ActivityIndicator size="small" color={GRAY.DEFAULT} />

                </View>
            ) : error ? (
                <View style={{ marginTop: 50, alignItems: "center" }}>
                    <Text style={{ color: "red" }}>{error}</Text>
                </View>
            ) : wordData.total === 0 ? (
                <View style={{ marginTop: 50, alignItems: "center" }}>
                    <Text>검색 결과가 없습니다.</Text>
                </View>
            ) : (
                <ScrollView style={{ marginTop: verticalScale(20) }}>
                    {wordData.items.map((item, index) => (
                        <Pressable
                            key={`${item.targetCode}-${index}`}
                            style={[styles.wordItem, {
                                padding: scale(16),
                                marginBottom: verticalScale(8),
                                width: scale(370),
                            }]}
                            onPress={() => navigation.navigate(
                                MainRoutes.TIMER_STACK,
                                {
                                    screen: 'DictionDetail',
                                    params: {
                                        target: item.targetCode,
                                        supNo: item.supNo,
                                        definition: item.definition,
                                        idx: idx,
                                    }
                                }
                            )}
                        >
                            {/* 단어와 번호 */}
                            <View style={{
                                flexDirection: 'row',
                                gap: scale(4)
                            }}>
                                <Text style={[styles.wordText, { fontSize: moderateScale(20) }]}>{item.word}</Text>
                                {item.supNo && <Text style={[styles.supNo, { fontSize: moderateScale(10), }]}>{item.supNo}</Text>}
                            </View>

                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'baseline',
                                gap: scale(8),
                                marginTop: verticalScale(8),
                            }}>
                                {item.pos && <Text style={[styles.pos, { fontSize: moderateScale(14), }]}>{item.pos}</Text>}
                                {item.definition && <Text style={[styles.definition, {
                                    fontSize: moderateScale(14),
                                    lineHeight: verticalScale(22),
                                    width: scale(305),
                                }]}>{item.definition}</Text>}
                            </View>
                        </Pressable>
                    ))}
                </ScrollView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        backgroundColor: GRAY.BRIGHT,
        alignSelf: 'center',

    },
    wordItem: {
        backgroundColor: GRAY.BRIGHT,
        borderRadius : 4,
    },
    wordText: {

        fontWeight: '600',
        color: BLACK,
    },
    supNo: {

        fontWeight: '500',
        color: BLACK,
    },
    pos: {

        color: GRAY.DARK,
        fontWeight: '600',
    },
    definition: {
        color: BLACK,
        fontWeight: '400',
    },


});

export default DictionaryResultScreen;