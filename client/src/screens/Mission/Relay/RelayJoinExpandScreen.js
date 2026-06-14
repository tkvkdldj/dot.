//릴레이 참여 확장 화면
import {
    View, Text, StyleSheet, TextInput, Pressable, Keyboard,
    KeyboardAvoidingView, ActivityIndicator, ScrollView, Image, Platform
} from "react-native";
import { useScale } from "../../../hooks/useScale";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../../colors";
import { useState, useEffect, useRef } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import { useUserState } from "../../../contexts/UserContext";
import axios from "axios";
import HR from "../../../components/Common/HR";
import EditorToolbar from "../../../components/Common/EditorToolbar";
import Toast from "react-native-toast-message";
import RelayPost from "../../../components/Mission/RelayPost";
import SpellBottomSheet from "../../Common/SpellBottomSheet";
import AIReviseBottomSheet from "../AIReviseBottomSheet";
import AlertModal from "../../../components/Common/AlertModal";

const RelayJoinExpandScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();

    const route = useRoute();
    const { relayId, lastRelay, currentProfileUri } = route.params;

    const inputRef = useRef(null); //텍스트 포커스

    const [text, setText] = useState("");
    // AI / 원본 관리
    const [originText, setOriginText] = useState("");
    const [aiText, setAiText] = useState(null);

    // 맞춤법 바텀시트
    const spellSheetRef = useRef(null);
    const [isSpellSheetOpen, setSpellSheetOpen] = useState(false);

    // AI 바텀시트
    const aiSheetRef = useRef(null);
    const [isAiSheetOpen, setAiSheetOpen] = useState(false);

    // AI 확인 모달
    const [aiConfirmVisible, setAiConfirmVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 300);

        return () => clearTimeout(timer);
    }, []);

    const handleSubmit = async () => {
        if (!text.trim()) return;

        await axios.post("주소/relay/reply", {
            rj_rs_id: relayId,
            rj_u_id: user.u_idx,

            // 원본
            rj_content: originText || text,

            // AI 결과
            rj_ai_content: aiText || null,

            // 최종본
            rj_last_content: text,
        });

        navigation.goBack();
    };

    const handleToolbarPress = (name) => {
        if (name === "맞춤법 검사") {
            Keyboard.dismiss();
            if (!text.trim()) {
                Toast.show({
                    type: "customWarning",
                    text1: "글을 먼저 입력해주세요.",
                    position: "bottom",
                    visibilityTime: 2000,
                    bottomOffset: 65,
                });
                return;
            }
            setTimeout(() => {
                setSpellSheetOpen(true);
                spellSheetRef.current?.expand();
            }, 150);
            return;
        }

        if (name === "AI 교정/교열") {
            Keyboard.dismiss();

            if (!text.trim()) {
                Toast.show({
                    type: "customWarning",
                    text1: "글을 먼저 입력해주세요.",
                    position: "bottom",
                    visibilityTime: 2000,
                    bottomOffset: 65,
                });
                return;
            }

            setAiConfirmVisible(true);
        }
    };

    return (
        <>

            <View style={[styles.container, { paddingTop: top }]}>
                {/* 헤더 */}
                <View style={[styles.header, { paddingBottom: verticalScale(10) }]}>
                    <Pressable
                        onPress={() => navigation.goBack()}
                    >
                        <Feather name="x" size={27} color={BLACK} />
                    </Pressable>

                    <Pressable
                        onPress={handleSubmit}
                    >
                        <CheckIcon />
                    </Pressable>
                </View>

                <View
                    style={{ flex: 1, marginTop: verticalScale(10) }}
                >
                    {/* 바로 앞의 릴레이 */}
                    {lastRelay ? (
                        <RelayPost
                            profileUri={lastRelay.profileUri}
                            nickname={lastRelay.nickname}
                            userId={lastRelay.userId}
                            text={lastRelay.text}
                            isFirst={false}
                        />
                    ) :
                        <></>
                    }

                    {/* 글 작성 */}
                    <View style={{
                        flexDirection: 'row',
                        gap: scale(10),
                        alignItems: 'flex-start',
                        paddingHorizontal: scale(15)
                    }}>
                        <Image
                            source={{ uri: currentProfileUri }}
                            resizeMode="cover"
                            style={{
                                width: scale(40),
                                height: scale(40),
                                borderRadius: scale(40) * 0.5,
                            }}
                        />
                        <TextInput
                            ref={inputRef}
                            placeholder="이 릴레이 참여하기"
                            placeholderTextColor={GRAY.DARK}
                            style={{
                                fontSize: moderateScale(16),
                                lineHeight: moderateScale(16) * 1.6,
                                letterSpacing: moderateScale(16) * (-0.02),
                                fontWeight: '400',
                                marginTop: verticalScale(5),
                                width: scale(320),
                                minHeight: verticalScale(100),
                            }}
                            multiline
                            value={text}
                            onChangeText={setText}
                        />
                    </View>
                </View>
            </View>

            <SpellBottomSheet
                ref={spellSheetRef}
                visible={isSpellSheetOpen}
                bodyContent={text}
                onClose={() => setSpellSheetOpen(false)}
                onApply={(corrected) => {
                    setText(corrected);
                }}
            />

            <AlertModal
                visible={aiConfirmVisible}
                title="AI 교정/교열을 사용하시겠어요?"
                message="10p가 사용돼요."
                showCancelButton={true}
                confirmText="사용하기"
                onConfirm={() => {
                    setAiConfirmVisible(false);
                    setAiSheetOpen(true);

                    setTimeout(() => {
                        aiSheetRef.current?.expand();
                    }, 150);
                }}
                onCancel={() => setAiConfirmVisible(false)}
            />

            <AIReviseBottomSheet
                ref={aiSheetRef}
                visible={isAiSheetOpen}
                bodyContent={text}
                onClose={() => setAiSheetOpen(false)}
                onApply={(corrected) => {
                    if (!originText) {
                        setOriginText(text);
                    }
                    setAiText(corrected);
                    setText(corrected);
                }}
            />

            <KeyboardAvoidingView
                behavior="padding"
                keyboardVerticalOffset={0}
                style={styles.toolbarContainer}
            >
                <EditorToolbar
                    enabled={["맞춤법 검사", "AI 교정/교열"]}
                    onToolbarPress={handleToolbarPress}
                />
            </KeyboardAvoidingView>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,

    },
    //바텀시트 본문
    textarea: {
        borderWidth: 1,
        padding: 10,
        fontSize: 16,
        color: BLACK,
    },
    //툴바
    toolbarContainer: {
        position: "absolute",
        bottom: 15,
        left: 0,
        right: 0,
        elevation: 1,
        backgroundColor: WHITE,
        borderTopWidth : 1,
        borderColor : GRAY.LIGHT,
    },
});

export default RelayJoinExpandScreen;

