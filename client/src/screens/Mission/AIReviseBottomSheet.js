//AI 수정 바텀시트
import { useState, useRef, useMemo, useCallback, useEffect, forwardRef } from "react";
import { View, Text, ActivityIndicator, Pressable, StyleSheet, Keyboard, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { BLACK, WHITE, GRAY } from "../../colors";
import axios from "axios";
import Feather from '@expo/vector-icons/Feather';
import { useScale } from "../../hooks/useScale";
import Entypo from '@expo/vector-icons/Entypo';
import AntDesign from '@expo/vector-icons/AntDesign';
import CheckIcon from "../../../assets/icons/checkmark.svg";

const API_BASE = ""; //주소

const AIReviseBottomSheet = forwardRef(({ visible, bodyContent, onClose, onApply }, ref) => {

    const { scale, verticalScale, moderateScale } = useScale();
    const snapPoints = useMemo(() => ["60%"], []);

    const [loading, setLoading] = useState(false);
    const [aiText, setAiText] = useState(null);
    const [error, setError] = useState(null);

    /* BottomSheet가 열릴 때 API 호출 */
    useEffect(() => {
        if (!visible || !bodyContent?.trim()) return;

        const fetchAI = async () => {
            setLoading(true);
            setError(null);
            setAiText(null);

            try {
                const res = await axios.post(`${API_BASE}/openai/proofread`, {
                    content: bodyContent,
                });

                if (res.data?.result) {
                    setAiText(res.data.result);
                } else {
                    setError("AI 교정 결과가 비어 있습니다.");
                }
            } catch (err) {
                console.log("AI 교정 오류:", err);
                setError("AI 교정 중 오류가 발생했습니다.");
            } finally {
                setLoading(false);
            }
        };

        fetchAI();
    }, [visible, bodyContent]);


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
                if (index === -1) onClose?.(); // 닫힘 시 상태 동기화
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
                        <Text style={[styles.sheetTitle, { fontSize: moderateScale(16) }]}>AI 교정/교열</Text>
                        <Pressable
                            onPress={() => {
                                if (!aiText) return;
                                onApply?.(aiText);
                                ref.current?.close();
                            }}
                        >
                           <CheckIcon/>
                        </Pressable>
                    </View>)}

                {/* 로딩 중 */}
                {loading ? (
                    <View style={{ alignItems: "center", marginTop: 40 }}>
                        <ActivityIndicator size="small" color={GRAY.DEFAULT} />
                        <Text style={{ marginTop: verticalScale(20), color: GRAY.DEFAULT }}>AI 검사 중...</Text>
                    </View>
                ) : error ? (
                    <Text style={{ color: "red", textAlign: "center", marginTop: 20 }}>
                        {error}
                    </Text>
                ) : (
                    <ScrollView style={{ marginTop: 10 }}>
                        {/* 원본 */}
                        <View style={[styles.aiContainer, {
                            gap: verticalScale(15),
                            margin: scale(16),
                        }]}>
                            <Text style={[styles.sheetText, {
                                fontSize: moderateScale(14),
                            }]}>원본</Text>
                            <Text style={[styles.aiText, {
                                fontSize: moderateScale(14),
                                lineHeight: verticalScale(22),
                            }]}>{bodyContent}</Text>
                        </View>

                        {/* 교정본 */}
                        <View style={[styles.aiContainer, {
                            gap: verticalScale(15),
                            margin: scale(16),
                        }]}>
                            <Text style={[styles.sheetText, {
                                fontSize: moderateScale(14),
                            }]}>교정본</Text>
                            <Text style={[styles.aiText, {
                                fontSize: moderateScale(14),
                                lineHeight: verticalScale(22),
                            }]}>{aiText}</Text>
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
    aiContainer: {
        flexDirection: "column",

    },
    aiText: {
        fontWeight: "400",
        color: GRAY.DARK,
    },
});

export default AIReviseBottomSheet;