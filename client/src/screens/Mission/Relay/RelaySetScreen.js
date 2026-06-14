//릴레이 개설 화면
import {
    View, Text, StyleSheet, TextInput, Pressable, Keyboard,
    KeyboardAvoidingView, ActivityIndicator, ScrollView
} from "react-native";
import { useScale } from "../../../hooks/useScale";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../../colors";
import { useState, useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import { useUserState } from "../../../contexts/UserContext";
import axios from "axios";
import HR from "../../../components/Common/HR";
import EditorToolbar from "../../../components/Common/EditorToolbar";
import Toast from "react-native-toast-message";
import SpellBottomSheet from "../../Common/SpellBottomSheet";
import AIReviseBottomSheet from "../AIReviseBottomSheet";
import AlertModal from "../../../components/Common/AlertModal";

const RelaySetScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();

    const MAX_LENGTH = 200;

    const inputRef = useRef(null); //텍스트 포커스

    useEffect(() => {
        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 300);

        return () => clearTimeout(timer);
    }, []);

    //옵션메뉴
    const [visible, setVisible] = useState(false);

    //옵션 메뉴 제어
    const openMenu = () => {
        setVisible(true);
    };
    const closeMenu = () => {
        setVisible(false);
    };

    const relayTextMap = {
        "public": "모든 사람이 릴레이할 수 있습니다",
        "followers": "내 팔로워만 릴레이할 수 있습니다",
        "following": "내가 팔로우하는 프로필만 릴레이할 수 있습니다",
    };

    // 컴포넌트 상단에 매핑 객체 추가 -> DB저장용
    const relayOptionMap = {
        "모든 사람": "public",
        "내 팔로워": "followers",
        "내가 팔로우하는 프로필": "following"
    };

    const [activeInputType, setActiveInputType] = useState(null);   //키보드 종류 파악

    // 각 필터의 선택된 값 관리하는 상태 추가(실제 적용)
    const [relayTitle, setRelayTitle] = useState(''); // 릴레이 제목
    const [bodyContent, setBodyContent] = useState(''); // 릴레이 본문
    // AI 관련 상태
    const [originText, setOriginText] = useState('');   // 최초 원본
    const [aiText, setAiText] = useState(null);         // AI 결과
    // 맞춤법 바텀시트
    const spellSheetRef = useRef(null);
    const [isSpellSheetOpen, setSpellSheetOpen] = useState(false);

    // AI 바텀시트
    const aiSheetRef = useRef(null);
    const [isAiSheetOpen, setAiSheetOpen] = useState(false);

    // AI 확인 모달
    const [aiConfirmVisible, setAiConfirmVisible] = useState(false);

    const isAnySheetOpen = isSpellSheetOpen || isAiSheetOpen;

    const handleToolbarPress = (name) => {
        if (activeInputType !== 'body') return;

        if (name === "맞춤법 검사") {
            Keyboard.dismiss();

            if (!bodyContent.trim()) {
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

            if (!bodyContent.trim()) {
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

    //옵션메뉴
    const [selectedOption, setSelectedOption] = useState("public");

    // 체크 버튼: 확인
    const handleCreateRelay = async () => {
        if (!relayTitle.trim() || !bodyContent.trim()) {
            return;
        }

        const newRelay = {
            rs_u_id: user.u_idx,
            rs_title: relayTitle.trim(),

            // 원본
            rs_content: originText || bodyContent,

            // AI 결과
            rs_ai_content: aiText || null,

            // 최종 사용자 확정본
            rs_last_content: bodyContent,

            rs_visibility: selectedOption,
        };

        try {
            const res = await axios.post(
                "주소/relay/set",
                newRelay
            );

            Toast.show({
                type: 'customPoint',
                text1: '릴레이 개설 완료',
                text2: res.data.point,
                position: 'top',
                topOffset: 65,
            });

            navigation.goBack();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <>
            <View style={[styles.container, { paddingTop: top }]}>
                {/* 헤더 */}
                <View style={styles.header}>
                    <Pressable
                        onPress={() => navigation.goBack()}
                    >
                        <Feather name="x" size={27} color={BLACK} />
                    </Pressable>

                    <Pressable
                        onPress={() => { handleCreateRelay() }}
                    >
                        <CheckIcon />
                    </Pressable>
                </View>

                {/* 제목 작성 */}
                <View style={{ marginHorizontal: scale(10), marginTop: verticalScale(16) }}>
                    <TextInput
                        ref={inputRef}
                        style={{ fontSize: moderateScale(20), paddingVertical: 15, paddingLeft: 10, marginTop: 5 }}
                        placeholder="내가 시작하는 릴레이"
                        placeholderTextColor={GRAY.DARK}
                        value={relayTitle}
                        onChangeText={setRelayTitle}
                        /* 툴바 숨김용 */
                        onFocus={() => setActiveInputType('title')}
                        onBlur={() => setActiveInputType(null)}
                    />
                </View>

                {/* 본문 작성 */}
                <View style={{ marginHorizontal: 10 }}>
                    <HR styles={{
                        container: { marginBottom: 5, width: '97%' },
                        line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                    }} />
                    <TextInput
                        style={[styles.textarea, {
                            letterSpacing: verticalScale(16) * (-0.02),
                            lineHeight: verticalScale(16) * 1.6,
                            minHeight: verticalScale(160)
                        }]}
                        placeholder="재밌는 이야기를 출발해 볼까요?"
                        keyboardType='default'
                        placeholderTextColor={GRAY.DARK}
                        value={bodyContent}
                        onChangeText={(text) => {
                            if (text.length <= MAX_LENGTH) {
                                setBodyContent(text);
                            }
                        }}
                        multiline={true}
                        textAlignVertical="top"
                        borderWidth={0}
                        fontSize={moderateScale(16)}
                        scrollEnabled={false}

                        onFocus={() => setActiveInputType('body')}
                        onBlur={() => setActiveInputType(null)}
                    />
                </View>
            </View>

            {/* 하단 고정 툴바 */}
            {!isAnySheetOpen && (<KeyboardAvoidingView
                behavior="padding"
                keyboardVerticalOffset={0}
                style={[
                    styles.toolbarContainer,
                ]}
            >
                {/* 툴바 위 메뉴 */}
                <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: GRAY.LIGHT }}>
                    <Ionicons name="people" size={18} color={BLACK}
                        style={{ marginLeft: 15, marginBottom: 9, marginRight: 7 }}
                    />
                    <Pressable onPress={() => { openMenu() }}>
                        {!visible && (<Text
                            style={{
                                marginBottom: 10,
                                fontSize: moderateScale(16),
                                color: BLACK,
                                fontWeight: '300',
                            }}
                        >
                            {relayTextMap[selectedOption]}
                        </Text>)}
                    </Pressable>
                </View>

                {/* 옵션 메뉴*/}
                {/* 메뉴 View를 Portal로 최상단에 띄우기 */}
                {visible && (
                    <View>
                        {/* 바깥 영역 터치 시 닫기 */}
                        <Pressable
                            onPress={closeMenu}
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundColor: 'transparent',
                            }}
                        />

                        {/* 실제 메뉴 박스 */}
                        <View
                            style={{
                                position: 'absolute',
                                bottom: verticalScale(10),
                                left: 15,
                                backgroundColor: GRAY.BRIGHT,
                                borderWidth: 1,
                                borderColor: GRAY.LIGHT,
                                width: scale(402) * 0.62,
                                borderRadius: 6,
                                shadowColor: '#000',
                                shadowOpacity: 0.02,
                                shadowRadius: 3,
                                elevation: 5,
                                zIndex: 9999,
                            }}
                        >
                            {["모든 사람", "내 팔로워", "내가 팔로우하는 프로필"].map((text, idx) => (
                                <Pressable
                                    key={idx}
                                    onPress={() => {
                                        const mappedValue = relayOptionMap[text];
                                        setSelectedOption(mappedValue);
                                        closeMenu();
                                    }}
                                    style={({ pressed }) => [
                                        {
                                            paddingVertical: 11,
                                            paddingHorizontal: 16,
                                            borderBottomWidth: idx < 2 ? 1 : 0,
                                            borderColor: GRAY.LIGHT,
                                            backgroundColor: pressed ? 'rgba(0,0,0,0.08)' : 'transparent',
                                        },
                                    ]}
                                >
                                    <Text style={{ fontSize: moderateScale(16), color: BLACK }}>{text}</Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>
                )}

                {activeInputType === 'body' ? (
                    <EditorToolbar
                        enabled={["맞춤법 검사", "AI 교정/교열"]}
                        onToolbarPress={handleToolbarPress}
                    />
                ) : (
                    <EditorToolbar
                        enabled={[]}
                        onToolbarPress={() => { }}
                    />
                )}
            </KeyboardAvoidingView>)}

            <SpellBottomSheet
                ref={spellSheetRef}
                visible={isSpellSheetOpen}
                onClose={() => setSpellSheetOpen(false)}
                bodyContent={bodyContent}
                onApply={(corrected) => {
                    setBodyContent(corrected);
                }}
            />

            <AIReviseBottomSheet
                ref={aiSheetRef}
                visible={isAiSheetOpen}
                bodyContent={bodyContent}
                onClose={() => setAiSheetOpen(false)}
                onApply={(corrected) => {
                    if (!originText) {
                        setOriginText(bodyContent);
                    }
                    setAiText(corrected);
                    setBodyContent(corrected);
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
        zIndex: 999,
        elevation: 1,
        backgroundColor: WHITE,
    },
});
export default RelaySetScreen;