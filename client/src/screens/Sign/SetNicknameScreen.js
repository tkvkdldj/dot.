//닉네임
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { scale, moderateScale, verticalScale } from "../../scale";
import SignForm from "../../components/Sign/SignForm";
import { AuthRoutes } from "../../navigations/routes";
import Button from "../../components/Common/Button";
import Input, { ReturnKeyTypes, InputTypes } from "../../components/Common/Input";
import { useState } from "react";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";
import SafeInputView from "../../components/Common/SafeInputView";
import { useSignUp } from "../../contexts/SignUpContext";

const SetNicknameScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { form, updateForm, resetFields } = useSignUp();

    return (
        <>
            <SafeInputView>
                <View style={[styles.container, { paddingTop: top }]}>
                    <View style={styles.backHeader}>
                        <BackButton />
                    </View>

                    <ScrollView
                        bounces={false}
                        keyboardShouldPersistTaps="handled">
                        {/* 인트로 */}
                        <SignForm
                            currentStep={2}
                            introMent={"닉네임을 입력해 주세요."}
                        />

                        {/* 닉네임 입력칸 */}
                        <Input
                            value={form.nickname}
                            inputType={InputTypes.NICKNAME}
                            onChangeText={(text) => {
                                updateForm({ nickname: text });
                            }}
                            returnKeyType={ReturnKeyTypes.DONE}
                            title={"닉네임"}
                            placeholder={"ex)오늘은내가독서왕"}
                            styles={{
                                container: { marginBottom: verticalScale(10) },
                            }}
                            showTitle={true}
                        />
                    </ScrollView>
                </View>

            </SafeInputView>
            {/* 다음 버튼 */}
            <View
                style={[
                    styles.stickyButtonWrap,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
                pointerEvents="box-none"
            >
                <Button
                    title="다음"
                    disabled={!form.nickname}
                    onPress={() => {
                        resetFields(['id']);
                        navigation.navigate(AuthRoutes.SET_ID);}}
                    styles={{
                        title: { fontSize: moderateScale(16) }
                    }}
                />
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: scale(15),
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    checkText: {
        fontSize: moderateScale(12),
        fontWeight: '500',
        color: PRIMARY.DEFAULT,
    },
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: scale(20),
    },
});

export default SetNicknameScreen;