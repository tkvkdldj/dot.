//릴레이 답글달기 바텀시트
import { TextInput, View, Pressable, Text, Keyboard } from "react-native";
import { useState, useEffect, useRef, forwardRef } from "react";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { GRAY, PRIMARY, BLACK, WHITE } from "../../colors";
import { scale, moderateScale, verticalScale } from "../../scale";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import EditorToolbar from "../../components/Common/EditorToolbar";
import AlertModal from "../Common/AlertModal";

const RelayInputSheet = forwardRef(({ onExpand, onOpenExpand, relayText, setRelayText, onSubmit }, ref) => {

    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false); // 키보드 상태
    const inputRef = useRef(null); // 포커스용

    //전시 알림용 모달
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        // 키보드 올라올 때
        const showSub = Keyboard.addListener("keyboardDidShow", () =>
            setIsKeyboardVisible(true)
        );
        // 키보드 내려갈 때
        const hideSub = Keyboard.addListener("keyboardDidHide", () =>
            setIsKeyboardVisible(false)
        );

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    const handleToolbarPress = (name) => {
        if (name === "맞춤법 검사") {
            setModalVisible(true);
        }

        if (name === "AI 교정/교열") {
            setModalVisible(true);
        }
    };

    return (
        <>
            <BottomSheet
                index={1}
                snapPoints={["10%"]}
                handleComponent={null}
                enablePanDownToClose={false}
                backgroundStyle={{
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: -3 },
                    shadowOpacity: 0.1,
                    shadowRadius: 5,
                }}
            >
                <BottomSheetView style={{ paddingBottom: verticalScale(5) }}>
                    <View
                        style={{
                            paddingTop: verticalScale(14),
                            paddingHorizontal: scale(16),
                            backgroundColor: WHITE,
                            borderRadius: 2,
                        }}
                    >
                        <View
                            style={{
                                backgroundColor: GRAY.BRIGHT,
                                width: scale(370),
                                height: verticalScale(41),
                                flexDirection: "row",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <TextInput
                                ref={inputRef}
                                placeholder={"이 릴레이 참여하기"}
                                placeholderTextColor={GRAY.DEEP}
                                value={relayText} //공유 상태 사용 -> 공유 기능 삭제, 여기에서만 사용
                                onChangeText={setRelayText}
                                onFocus={() => setIsKeyboardVisible(true)} // 혹시 안잡히는 경우 대비
                                onBlur={() => setIsKeyboardVisible(false)}
                                style={{
                                    borderRadius: 2,
                                    paddingHorizontal: 8,
                                    paddingVertical: 10,
                                    backgroundColor: GRAY.BRIGHT,
                                    fontSize: moderateScale(14),
                                    width: scale(310),
                                }}
                                multiline
                                returnKeyType="default"
                            />
                            {isKeyboardVisible && (
                                <Pressable
                                    style={{ marginRight: scale(10) }}
                                    onPress={() => {
                                        onOpenExpand(); //화면 이동
                                    }}>

                                    <MaterialCommunityIcons
                                        name="arrow-expand"
                                        size={scale(20)}
                                        color={BLACK}
                                    />
                                </Pressable>
                            )}
                        </View>
                    </View>

                    {isKeyboardVisible && (
                        <View
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginTop: verticalScale(5),
                            }}
                        >
                            <EditorToolbar
                                enabled={["맞춤법 검사", "AI 교정/교열"]}
                                onToolbarPress={handleToolbarPress}
                            />
                            <Pressable onPress={onSubmit}>
                                <View
                                    style={{
                                        width: scale(49),
                                        height: scale(32),
                                        backgroundColor: BLACK,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        marginRight: scale(10),
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: moderateScale(14),
                                            fontWeight: "400",
                                            color: WHITE,
                                        }}
                                    >
                                        게시
                                    </Text>
                                </View>
                            </Pressable>
                        </View>
                    )}
                </BottomSheetView>
            </BottomSheet>

            <AlertModal
                visible={modalVisible}
                title={"알림"}
                message={"본 기능은 확장 화면에서\n체험 해주시면 감사하겠습니다."}
                autoClose={true}
                autoCloseDuration={2500}
                onConfirm={() => {
                    setModalVisible(false);
                }}
            />
        </>

    );
});

export default RelayInputSheet;