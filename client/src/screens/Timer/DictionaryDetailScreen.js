//단어 디테일
import {
    View, StyleSheet, Text, TouchableOpacity, Pressable,
    ScrollView, useWindowDimensions, ActivityIndicator
} from "react-native";
import { useState, useMemo, useEffect, useRef } from "react";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import BellIcon from "../../../assets/icons/bell.svg";
import { GRAY, WHITE, BLACK, PRIMARY } from "../../colors";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import axios from "axios";
import MiniTimerBar from "../../components/Timer/MiniTimerBar";
import SetUpBackButton from "../../components/Home/SetUpBackButton";
import Button from "../../components/Common/Button";
import UseWordBottomSheet from "./UseWordBottomSheet";


const DictionaryDetailScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const layout = useWindowDimensions();
    const route = useRoute();

    const { target, supNo, idx } = route.params || {};

    //idx로 책 정보 가져오기
    const [bookData, setBookData] = useState(null);

    useEffect(() => {
        if (!idx) return;

        const fetchBookData = async () => {
            try {
                const res = await axios.get(`주소/library/${idx}`);
                setBookData(res.data);
            } catch (error) {
                console.error('도서 정보 불러오기 실패:', error);
            }
        };

        fetchBookData();
    }, [idx]);


    //BottomSheet 관련 상태
    const wordSheetRef = useRef(null);
    const [isWordSheetOpen, setWordSheetOpen] = useState(false);

    //문장 활용하기 버튼
    const useWordPress = () => {
        setTimeout(() => {
            setWordSheetOpen(true);
            wordSheetRef.current?.expand();
        }, 150);
    };

    // API로 받아올 단어 상세 데이터
    const [wordDetail, setWordDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    useEffect(() => {
        if (!target) return;
        const fetchDetail = async () => {
            setLoading(true);
            setErr(null);
            try {
                const res = await axios.get(`주소/dictionary/detail`, {
                    params: { target },
                });
                setWordDetail(res.data);
            } catch (e) {
                console.error("사전 detail 호출 실패:", e);
                setErr("단어 정보를 불러오는 데 실패했어요.");
            } finally {
                setLoading(false);
            }
        };
        fetchDetail();
    }, [target]);


    // 동적으로 탭 routes 생성
    const routes = useMemo(() => {
        if (!wordDetail || !wordDetail.pos_info) return [{ key: "all", title: "전체" }];

        // "전체" 탭
        const allTab = { key: "all", title: "전체" };

        // pos_info에서 품사별 탭 생성
        const posTabs = wordDetail.pos_info.map((item, index) => ({
            key: `pos_${index}`,
            title: item.pos,  // "동사", "형용사" 등
            data: item
        }));

        return [allTab, ...posTabs];
    }, [wordDetail]);

    const [index, setIndex] = useState(0);

    // 각 탭의 렌더링 함수
    const renderScene = ({ route: tabRoute }) => {
        if (!wordDetail) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={GRAY.DEFAULT} />

                </View>
            );
        }

        if (tabRoute.key === "all") {
            // 전체 탭: 모든 품사의 뜻풀이 표시
            return (
                <ScrollView style={styles.sceneContainer}>
                    {wordDetail.pos_info.map((posItem, posIndex) => (
                        <View key={posIndex} style={[styles.posSection, { paddingHorizontal: scale(16) }]}>
                            <Text style={[styles.posTitle, {
                                fontSize: moderateScale(20),
                                marginBottom: verticalScale(16),
                            }]}>{posItem.pos}</Text>

                            {posItem.senses.map((sense, senseIndex) => (
                                <View key={senseIndex} style={[styles.senseItem, { marginBottom: verticalScale(20) }]}>

                                    {posItem.senses.length > 1 && <Text style={[styles.senseNumber, {
                                        fontSize: moderateScale(16),
                                        marginRight: scale(5),
                                        marginTop: verticalScale(2),
                                    }]}>{senseIndex + 1}.</Text>}

                                    <View style={styles.senseContent}>
                                        <Text style={[styles.definition, {
                                            fontSize: moderateScale(16),
                                            lineHeight: moderateScale(22),
                                            marginBottom: verticalScale(10),
                                        }]}>{sense.definition}</Text>
                                        {sense.example_info && sense.example_info.length > 0 && (
                                            <View style={[styles.exampleContainer, {
                                                marginTop: verticalScale(8),
                                                gap: verticalScale(8),
                                            }]}>
                                                {sense.example_info.map((ex, exIndex) => (
                                                    <View key={exIndex} style={styles.exampleItem}>
                                                        <Text style={[styles.exampleBullet, {
                                                            fontSize: moderateScale(14),
                                                            marginRight: scale(8),
                                                        }]}>•</Text>
                                                        <View style={styles.exampleTextContainer}>
                                                            <Text style={[styles.exampleText, {
                                                                fontSize: moderateScale(14),
                                                                lineHeight: moderateScale(22),
                                                            }]}>
                                                                {ex.example}
                                                                {ex.source && (
                                                                    <Text style={[styles.exampleText, {
                                                                        fontSize: moderateScale(14),
                                                                        lineHeight: moderateScale(22),
                                                                    }]}>≪{ex.source}≫</Text>
                                                                )}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                ))}
                                            </View>
                                        )}
                                    </View>
                                </View>
                            ))}
                        </View>
                    ))}
                </ScrollView>
            );
        } else {
            // 개별 품사 탭
            const posData = tabRoute.data;
            return (
                <ScrollView style={styles.sceneContainer}>
                    <View style={[styles.posSection, { paddingHorizontal: scale(16) }]}>
                        {posData.senses.map((sense, senseIndex) => (
                            <View key={senseIndex} style={[styles.senseItem, { marginBottom: verticalScale(20) }]}>

                                {posData.senses.length > 1 && <Text style={[styles.senseNumber, {
                                    fontSize: moderateScale(16),
                                    marginRight: scale(5),
                                    marginTop: verticalScale(2),
                                }]}>{senseIndex + 1}.</Text>}

                                <View style={styles.senseContent}>
                                    <Text style={[styles.definition, {
                                        fontSize: moderateScale(16),
                                        lineHeight: moderateScale(22),
                                        marginBottom: verticalScale(10),
                                    }]}>{sense.definition}</Text>
                                    {sense.example_info && sense.example_info.length > 0 && (
                                        <View style={[styles.exampleContainer, {
                                            marginTop: verticalScale(8),
                                            gap: verticalScale(8),
                                        }]}>
                                            {sense.example_info.map((ex, exIndex) => (
                                                <View key={exIndex} style={styles.exampleItem}>
                                                    <Text style={[styles.exampleBullet, {
                                                        fontSize: moderateScale(14),
                                                        marginRight: scale(8),
                                                    }]}>•</Text>
                                                    <View style={styles.exampleTextContainer}>
                                                        <Text style={[styles.exampleText, {
                                                            fontSize: moderateScale(14),
                                                            lineHeight: moderateScale(22),
                                                        }]}>
                                                            {ex.example}
                                                            {ex.source && (
                                                                <Text style={[styles.exampleText, {
                                                                    fontSize: moderateScale(14),
                                                                    lineHeight: moderateScale(22),
                                                                }]}>≪{ex.source}≫</Text>
                                                            )}
                                                        </Text>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
            );
        }
    };

    const renderTabBar = (props) => (
        <TabBar
            {...props}
            indicatorStyle={styles.indicator}
            style={[styles.tabBar, {
                marginBottom: verticalScale(16),
                marginHorizontal: scale(16),
            }]}
            labelStyle={[styles.label, { fontSize: moderateScale(14) }]}
            activeColor={BLACK}
            inactiveColor={GRAY.LIGHT}
            scrollEnabled={routes.length > 3}
        />
    );

    // 상단 로딩/에러
    if (loading) {
        return (
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <View style={styles.backHeader}>
                    <BackButton />
                    <MiniTimerBar bookId={idx} />
                    <BellIcon />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={GRAY.DEFAULT} />

                </View>
            </View>
        );
    }

    if (err || !wordDetail) {
        return (
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <View style={styles.backHeader}>
                    <BackButton />
                    <MiniTimerBar bookId={idx} />
                    <BellIcon />
                </View>
                <View style={styles.loadingContainer}>
                    <Text style={{ color: "red" }}>{err || "데이터가 없습니다."}</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <MiniTimerBar bookId={idx} />
                <BellIcon />
            </View>

            {/* 헤더 */}
            <View style={[styles.wordHeader, {
                marginTop: verticalScale(15),
                height: verticalScale(133),
            }]}>
                <View style={{
                    flexDirection: 'column',
                    gap: verticalScale(12),
                    alignItems: 'center'
                }}>
                    <View style={{
                        flexDirection: 'row',
                        gap: scale(4)
                    }}>
                        <Text style={[styles.wordText, { fontSize: moderateScale(20) }]}>{wordDetail.word}</Text>
                        {supNo ? <Text style={[styles.supNo, { fontSize: moderateScale(10) }]}>{supNo}</Text> : null}
                    </View>
                    {wordDetail.pronunciation ? (
                        <Text style={[styles.pronunceText, { fontSize: moderateScale(16) }]}>{"[" + wordDetail.pronunciation + "]"}</Text>
                    ) : null}

                    {/* 반원 */}
                    <View style={[styles.semiCircle, {
                        borderTopLeftRadius: scale(46) * 0.5,
                        borderTopRightRadius: scale(46) * 0.5,
                        height: scale(46) * 0.5,
                        width: scale(46),
                    }]} />
                </View>
            </View>

            {/* 동적 탭뷰 */}
            <TabView
                navigationState={{ index, routes }}
                renderScene={renderScene}
                onIndexChange={setIndex}
                initialLayout={{ width: layout.width }}
                renderTabBar={renderTabBar}
            />


            {/* 하단 고정 버튼 */}
            <View
                style={[
                    styles.stickyButtonWrap,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
                pointerEvents="box-none"
            >
                <View style={styles.buttonContainer}>
                    <SetUpBackButton />
                    <Button
                        title="문장으로 활용하기"
                        onPress={useWordPress}
                        styles={{
                            container: { width: '80%' }
                        }}
                    />
                </View>
            </View>

            {/* 바텀시트 */}
            <UseWordBottomSheet
                ref={wordSheetRef}
                bookTitle={bookData?.m_title}
                bookAuthor={bookData?.m_author}
                bookCover={bookData?.m_cover}
                visible={isWordSheetOpen}
                onClose={() => {
                    setWordSheetOpen(false);
                    wordSheetRef.current?.close();
                }}
                word={wordDetail.word}                                         // 단어 전달
                definition={wordDetail.pos_info?.[0]?.senses?.[0]?.definition} // 첫 번째 뜻 전달
                idx={idx}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    wordHeader: {
        width: '100%',
        backgroundColor: PRIMARY.DEFAULT,
        justifyContent: 'flex-end'
    },
    semiCircle: {
        backgroundColor: WHITE,
        overflow: 'hidden',
    },
    wordText: {
        fontWeight: '600',
        color: BLACK,
    },
    supNo: {
        fontWeight: '500',
        color: BLACK,
    },
    pronunceText: {
        fontWeight: '600',
        color: BLACK,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // TabView 스타일
    tabBar: {
        backgroundColor: WHITE,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 2,
        borderBottomColor: GRAY.LIGHT,
        width : '80%'

    },
    indicator: {
        backgroundColor: BLACK,
        height: 2,
        marginBottom: -2,
    },
    label: {
        fontWeight: '600',
    },
    sceneContainer: {
        flex: 1,
        backgroundColor: WHITE,
    },
    // 뜻풀이 스타일
    posSection: {

    },
    posTitle: {

        fontWeight: '600',
        color: BLACK,

    },
    senseItem: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'baseline',

    },
    senseNumber: {
        fontWeight: '600',
        color: BLACK,
    },
    senseContent: {
        flex: 1,
    },
    definition: {
        color: BLACK,
        fontWeight: '600',

    },
    exampleContainer: {

    },
    exampleItem: {
        flexDirection: 'row',
    },
    exampleBullet: {

        color: BLACK,

    },
    exampleTextContainer: {
        flex: 1,
    },
    exampleText: {

        color: BLACK,
        fontWeight: '400',

    },
    //하단 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 20,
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
        justifyContent: 'space-between'
    }
});

export default DictionaryDetailScreen;