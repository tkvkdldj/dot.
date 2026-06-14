//타이머 도중 메모
import { View, StyleSheet, Text, KeyboardAvoidingView, Pressable, ScrollView, TextInput, Keyboard } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useState, useRef, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import CheckIcon from "../../../assets/icons/checkmark.svg";
import BookInfoBox from "../../components/Timer/BookInfoBox";
import { GRAY, WHITE, BLACK } from "../../colors";
import { useScale } from "../../hooks/useScale";
import MiniTimerBar from "../../components/Timer/MiniTimerBar";
import EditorToolbar from "../../components/Common/EditorToolbar";
import SpellBottomSheet from "../Common/SpellBottomSheet";
import { MainRoutes } from "../../navigations/routes";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import Toast from "react-native-toast-message";
import { useUserState } from "../../contexts/UserContext";

const API_BASE = ''; //주소

const MemoScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();

    const route = useRoute()

    const { idx, title, cover, author } = route.params || {};

    const [quoteText, setQuoteText] = useState('');
    const [feelText, setFeelText] = useState('');

    const QUOTE_MAX = 40;
    const FEEL_MAX = 80;

    // 인용 TextInput 포커스용 ref
    const quoteInputRef = useRef(null);

    //BottomSheet 관련 상태
    const spellSheetRef = useRef(null);
    const [isSpellSheetOpen, setSpellSheetOpen] = useState(false);

    // 화면 진입 시 자동 포커스
    useEffect(() => {
        const unsub = navigation.addListener("transitionEnd", () => {
            quoteInputRef.current?.focus();
        });
        return unsub;
    }, [navigation]);

    //OCR
    const handleToolbarPress = (name) => {
        if (name === "OCR") {
            handleOCR();
        }

    };

    const handleOCR = async () => {
        Keyboard.dismiss();

        const clampText = (text, max) => {
            if (!text) return "";
            return text.length > max ? text.slice(0, max) : text;
        };

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                quality: 0.3,
                base64: true,
                skipProcessing: true,
            });

            if (result.canceled) return;

            const base64 = result.assets[0].base64;

            const res = await axios.post(`${API_BASE}/ocr`, { base64 });

            const text = res.data.text;

            if (text) {
                setQuoteText(prev => {
                    const merged = prev ? prev + "\n" + text : text;
                    return clampText(merged, QUOTE_MAX);
                });
            }

        } catch (err) {
            Toast.show({
                type: "customWarning",
                text1: "이미지에서 텍스트를 인식하지 못했어요.",
                position: "bottom",
                visibilityTime: 1500,
                bottomOffset: 65,
            });
        }
    };

    const handleSaveMemo = async () => {
        if (!quoteText.trim() && !feelText.trim()) {
            Toast.show({
                type: "customWarning",
                text1: "메모를 입력해 주세요.",
                position: "bottom",
                bottomOffset: 65,
            });
            return;
        }

        try {
            await axios.post(`${API_BASE}/timer-logs/memo`, {
                userId: user.u_idx,
                bookId: idx,
                quoteText,
                feelText,
            });
            navigation.goBack();
        } catch (e) {
            Toast.show({
                type: "customWarning",
                text1: "메모 저장에 실패했어요.",
                position: "bottom",
                bottomOffset: 65,
            });
        }
    };


    return (
        <>
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <View style={styles.backHeader}>
                    <BackButton />
                    <MiniTimerBar bookId={idx} />
                    <Pressable
                        onPress={handleSaveMemo}
                    >
                        <CheckIcon />
                    </Pressable>
                </View>

                {/* 책 정보 */}
                <View style={[styles.infoBox, { marginTop: verticalScale(17), }]}>
                    <BookInfoBox
                        title={title}
                        author={author}
                        coverUri={cover}
                    />
                </View>

                {/* 인용 */}
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                }}>
                    <TextInput
                        ref={quoteInputRef}
                        autoFocus
                        placeholder="인용하고 싶은 문장을 입력해 주세요."
                        placeholderTextColor={GRAY.LIGHT}
                        style={[styles.textArea, {
                            fontSize: moderateScale(16),
                            marginLeft: scale(10),
                            marginTop: verticalScale(7),
                            width: scale(340),
                            minHeight: verticalScale(120),
                            lineHeight: moderateScale(16) * 1.5,
                            letterSpacing: moderateScale(16) * (-0.02),
                        }]}
                        multiline
                        textAlignVertical="top"
                        value={quoteText}
                        onChangeText={(text) => {
                            if (text.length <= QUOTE_MAX) {
                                setQuoteText(text);
                            }
                        }}
                        borderWidth={0}
                        scrollEnabled={false}
                    />
                </View>

                <View style={[styles.devideLine, {
                    marginVertical: verticalScale(16),
                    height: verticalScale(2),
                    width: scale(370),
                }]} />

                {/* 감상 */}
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                }}>
                    <TextInput
                        placeholder="감상을 작성해 주세요."
                        placeholderTextColor={GRAY.LIGHT}
                        style={[styles.textArea, {
                            fontSize: moderateScale(16),
                            marginLeft: scale(10),
                            width: scale(340),
                            lineHeight: moderateScale(16) * 1.5,
                            letterSpacing: moderateScale(16) * (-0.02),
                            minHeight: verticalScale(120)
                        }]}
                        multiline
                        textAlignVertical="top"
                        value={feelText}
                        onChangeText={(text) => {
                            if (text.length <= FEEL_MAX) {
                                setFeelText(text);
                            }
                        }}
                        borderWidth={0}
                        scrollEnabled={false} 
                    />
                </View>
            </View>

            {/* 하단 고정 툴바 */}
            <KeyboardAvoidingView
                behavior="padding"
                keyboardVerticalOffset={0}
                style={styles.toolbarContainer}
                pointerEvents="box-none"
            >
                <EditorToolbar
                    enabled={["OCR"]}
                    onToolbarPress={handleToolbarPress}
                />
            </KeyboardAvoidingView>

        </>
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
    infoBox: {

    },
    textArea: {
        fontWeight: '400',

    },
    devideLine: {
        backgroundColor: GRAY.LIGHT
    },
    //툴바
    toolbarContainer: {
        position: "absolute",
        bottom: 15,
        left: 0,
        right: 0,
        zIndex: 1,
        elevation: 1,
        backgroundColor: WHITE,
        borderTopWidth: 1,
        borderColor: GRAY.LIGHT,
    },
});

export default MemoScreen;