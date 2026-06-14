//맞춤법 관련 바텀시트
import { useState, useRef, useMemo, useCallback, useEffect, forwardRef } from "react";
import { View, Text, ActivityIndicator, Pressable, StyleSheet, Keyboard, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { BLACK, WHITE, GRAY } from "../../colors";
import axios from "axios";
import Feather from '@expo/vector-icons/Feather';
import { useScale } from "../../hooks/useScale";
import Entypo from '@expo/vector-icons/Entypo';

const API_BASE = ""; //주소

const SpellBottomSheet = forwardRef(({ visible, bodyContent, onClose, onApply }, ref) => {
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const snapPoints = useMemo(() => ["60%"], []);

    const [loading, setLoading] = useState(false);
    const [spellResult, setSpellResult] = useState([]);
    const [error, setError] = useState(null);

    /* 교정 API 호출 */
    useEffect(() => {
        if (!visible || !bodyContent?.trim()) return;

        const fetchSpell = async () => {
            setLoading(true);
            setError(null);
            setSpellResult([]);
            try {
                const res = await axios.post(`${API_BASE}/spellcheck`, { text: bodyContent });      
                const resultData = res?.data?.result;
               
                if (Array.isArray(resultData)) {
                    setSpellResult(resultData);
                } else {
                    console.warn("비정상 응답 구조:", res.data);
                    setSpellResult([]);
                    setError("맞춤법 결과를 불러오지 못했습니다.");
                }
            } catch (err) {
                console.error("맞춤법 검사 실패:", err);
                setError("맞춤법 검사 중 오류가 발생했습니다.");
                setSpellResult([]);
            } finally {
                setLoading(false);
            }
        };

        fetchSpell();
    }, [visible, bodyContent]);

    /* highlight 함수 */
    const highlightCorrections = (original, corrections) => {
        if (!Array.isArray(corrections) || corrections.length === 0) {
            return <Text style={[styles.spellText, {
                fontSize: moderateScale(14),
                lineHeight: verticalScale(22),
            }]}>{original}</Text>;
        }

        let elements = [];
        let remaining = original;

        corrections.forEach((item, idx) => {
            const wrong = item.token?.trim();
            const right = item.suggestions?.[0]?.trim();
            const type = item.type;

            if (!wrong || !right || wrong === right) return;

            // 색상 분기
            let color;
            switch (type) {
                case "space_spell":
                    color = "#00A676"; // 초록
                    break;
                case "space":
                    color = "#007AFF"; // 파랑
                    break;
                case "spell":
                    color = "#FF3B30"; // 빨강
                    break;
                default:
                    color = GRAY.DARK;
            }

            const parts = remaining.split(wrong);
            if (parts.length > 1) {
                elements.push(<Text key={`before-${idx}`}>{parts[0]}</Text>);
                elements.push(
                    <Text key={`highlight-${idx}`} style={{ color, fontWeight: "500" }}>
                        {right}
                    </Text>
                );
                remaining = parts.slice(1).join(wrong);
            }
        });

        elements.push(<Text key="rest">{remaining}</Text>);
        return <Text style={[styles.spellText, {
            fontSize: moderateScale(14),
            lineHeight: verticalScale(22),
        }]}>{elements}</Text>;
    };

    /* 교정문 생성 */
    function buildCorrectedText(original, corrections) {
        if (!Array.isArray(corrections) || corrections.length === 0) {
            return original;
        }

        let resultText = original;
        corrections.forEach((item) => {
            const wrong = item.token?.trim();
            const right = item.suggestions?.[0]?.trim();
            if (wrong && right && wrong !== right) {
                const regex = new RegExp(wrong.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
                resultText = resultText.replace(regex, right);
            }
        });
        return resultText;
    }

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop
                {...props}
                pressBehavior="close"
                appearsOnIndex={0}
                disappearsOnIndex={-1}
            />
        ),
        []
    );

    return (
        <BottomSheet
            ref={ref}
            index={-1}
            snapPoints={snapPoints}
            enablePanDownToClose
            onClose={onClose}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={styles.handleIndicator}
            backdropComponent={renderBackdrop}
            onChange={(index) => {
                if (index === -1) onClose?.();
            }}
            containerStyle={{ zIndex: 100, elevation: 100 }}
            stackBehavior="above"
        >
            <BottomSheetView style={styles.container}>
                {/* 상단 헤더 */}
                {!loading && !error && (
                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            paddingHorizontal: scale(24),
                            marginTop: verticalScale(10),
                        }}
                    >
                        <Pressable onPress={onClose}>
                            <Feather name="x" size={27} color={BLACK} />
                        </Pressable>
                        <Text style={[styles.sheetTitle, { fontSize: moderateScale(16) }]}>맞춤법 검사</Text>
                        <View style={{ width: scale(20) }} />
                    </View>)}

                {/* 버튼 */}
                {loading ? <></> : (
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginTop: verticalScale(20),
                            paddingHorizontal: scale(10),
                        }}
                    >
                        <View
                            style={{
                                flexDirection: "row",
                                width: scale(105),
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Entypo name="chevron-small-left" size={24} color={GRAY.DEEP} />
                            <Text style={[styles.sheetText, { fontSize: moderateScale(14), }]}>{"01 / 01"}</Text>
                            <Entypo name="chevron-small-right" size={24} color={GRAY.DEEP} />
                        </View>
                        <Pressable
                            style={[styles.buttonContainer, {
                                width: scale(80),
                                height: verticalScale(40),
                            }]}
                            onPress={() => {
                                if (!Array.isArray(spellResult) || spellResult.length === 0) return;

                                const corrected = buildCorrectedText(bodyContent, spellResult);
                                onApply?.(corrected);
                                ref.current?.close();
                            }}
                        >
                            <Text style={[styles.buttonText, {
                                fontSize: moderateScale(14),
                            }]}>적용하기</Text>
                        </Pressable>
                    </View>
                )}

                {/* 로딩 중 */}
                {loading ? (
                    <View style={{ alignItems: "center", marginTop: 40 }}>
                        <ActivityIndicator size="small" color={GRAY.DEFAULT} />
                        <Text style={{ marginTop: verticalScale(20), color: GRAY.DEFAULT }}>맞춤법 검사 중...</Text>
                    </View>
                ) : error ? (
                    <Text style={{ color: "red", textAlign: "center", marginTop: 20 }}>
                        {error}
                    </Text>
                ) : (
                    <ScrollView style={{ marginTop: 10 }}>
                        {/* 원본 */}
                        <View style={[styles.spellContainer, {
                            gap: verticalScale(15),
                            margin: scale(16),
                        }]}>
                            <Text style={[styles.sheetText, { fontSize: moderateScale(14), }]}>원본</Text>
                            <Text style={[styles.spellText, {
                                fontSize: moderateScale(14),
                                lineHeight: verticalScale(22),
                            }]}>{bodyContent}</Text>
                        </View>

                        {/* 교정본 */}
                        <View style={[styles.spellContainer, {
                            gap: verticalScale(15),
                            margin: scale(16),
                        }]}>
                            <Text style={[styles.sheetText, { fontSize: moderateScale(14), }]}>교정본</Text>
                            {highlightCorrections(bodyContent, spellResult)}
                        </View>

                        {/* 표시 설명 */}
                        <View style={[styles.markBox, {
                            gap: scale(10),
                            marginRight: scale(25),
                            marginBottom: scale(30),
                            marginTop: verticalScale(15),
                        }]}>
                            <View style={[styles.spellStyle, {
                                width: scale(16),
                                height: scale(16),
                            }]} />
                            <Text style={[styles.markTitle, {fontSize: moderateScale(12)}]}>철자</Text>
                            <View style={[styles.spaceStyle, {
                                width: scale(16),
                                height: scale(16),
                            }]} />
                            <Text style={[styles.markTitle, {fontSize: moderateScale(12)}]}>띄어쓰기</Text>
                            <View style={[styles.spellSpaceStyle, {
                                width: scale(16),
                                height: scale(16),
                            }]} />
                            <Text style={[styles.markTitle, {fontSize: moderateScale(12)}]}>통합교정</Text>
                        </View>

                    </ScrollView>
                )}
            </BottomSheetView>
        </BottomSheet >

    );
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: WHITE },
    sheetBackground: {
        backgroundColor: WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        shadowColor: BLACK,
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    handleIndicator: { backgroundColor: GRAY.LIGHT, marginTop: 5 },
    sheetTitle: {
        fontWeight: "600",
        color: BLACK,
    },
    sheetText: {
        fontWeight: "600",
        color: BLACK,
    },
    buttonContainer: {
        borderRadius: 2,
        backgroundColor: BLACK,
        justifyContent: "center",
        alignItems: "center",
    },
    buttonText: {
        fontWeight: "600",
        color: WHITE,
    },
    spellContainer: {
        flexDirection: "column",
    },
    spellText: {
        fontWeight: "400",
        color: GRAY.DARK,

    },
    markBox: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-end",

    },
    spellStyle: {
        borderRadius: 8,
        backgroundColor: "#FF3B30",
    },
    spaceStyle: {
        borderRadius: 8,
        backgroundColor: "#007AFF",
    },
    spellSpaceStyle: {
        borderRadius: 8,
        backgroundColor: "#00A676",
    },
    markTitle: {
        color: GRAY.DARK,
        fontWeight: "500",
    },
});

export default SpellBottomSheet;
