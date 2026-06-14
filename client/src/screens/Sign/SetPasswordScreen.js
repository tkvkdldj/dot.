//패스워드 입력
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

const SetPasswordScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    const { form, updateForm, resetFields } = useSignUp();

    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [confirmError, setConfirmError] = useState('');

    // 비밀번호 유효성 검사
    const validatePassword = (password) => {
        const regex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
        return regex.test(password);
    };

    // 비밀번호 입력칸 포커스 벗어날 때
    const handlePasswordBlur = () => {
        if (form.password && !validatePassword(form.password)) {
            setPasswordError('영문, 숫자, 특수문자를 포함한 8자 이상 작성해 주세요');
        } else {
            setPasswordError('');
        }

        // 비밀번호 확인이 이미 입력되어 있다면 일치 여부도 체크
        if (passwordConfirm) {
            checkPasswordMatch(form.password, passwordConfirm);
        }
    };

    // 비밀번호 일치 여부 체크
    const checkPasswordMatch = (password, confirm) => {
        if (confirm && password !== confirm) {
            setConfirmError('비밀번호가 일치하지 않습니다');
            return false;
        } else {
            setConfirmError('');
            return true;
        }
    };

    // 비밀번호 확인 입력 중 (실시간 체크)
    const handleConfirmChange = (text) => {
        setPasswordConfirm(text);
        if (text) {
            checkPasswordMatch(form.password, text);
        } else {
            setConfirmError('');
        }
    };

    // 다음 버튼 클릭
    const handleNext = () => {
        let hasError = false;

        // 비밀번호 유효성 검사
        if (!validatePassword(form.password)) {
            setPasswordError('영문, 숫자, 특수문자를 포함한 8자 이상 작성해 주세요');
            hasError = true;
        } else {
            setPasswordError('');
        }

        if (!checkPasswordMatch(form.password, passwordConfirm)) {
            hasError = true;
        }

        if (!hasError) {
            navigation.navigate(AuthRoutes.SET_PROFILE);
        }
    };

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
                            currentStep={4}
                            introMent={"비밀번호를 입력해 주세요."}
                        />

                        {/* 비밀번호 입력칸 */}
                        <View style={{width : '100%', height : verticalScale(120) }}>
                            <Input
                                value={form.password}
                                inputType={InputTypes.PASSWORD}
                                onChangeText={(text) => {
                                    updateForm({ password: text });
                                    setPasswordError(''); // 입력 중엔 에러 숨김
                                }}
                                onBlur={handlePasswordBlur}
                                returnKeyType={ReturnKeyTypes.DONE}
                                title={"비밀번호"}
                                placeholder={"미리보기 예시 텍스트"}
                                styles={{
                                    container: { marginBottom: verticalScale(10) },
                                }}
                                showTitle={true}
                            />

                            {/* 항상 표시되는 안내 또는 에러 */}
                            {passwordError ? (
                                <Text style={[styles.checkText, styles.errorText]}>
                                    *{passwordError}
                                </Text>
                            ) : <></>}
                        </View>

                        {/* 비밀번호 확인 입력칸 */}
                        <Input
                            value={passwordConfirm}
                            inputType={InputTypes.PASSWORD_CONFIRM}
                            onChangeText={handleConfirmChange}
                            returnKeyType={ReturnKeyTypes.DONE}
                            title={"비밀번호 확인"}
                            placeholder={"미리보기 예시 텍스트"}
                            styles={{
                                container: { marginBottom: verticalScale(10) },
                            }}
                            showTitle={true}
                        />

                        {confirmError && (
                            <Text style={[styles.checkText, styles.errorText]}>
                                *{confirmError}
                            </Text>
                        )}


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
                    disabled={!form.password || !passwordConfirm}
                    onPress={()=>{
                        handleNext();
                        resetFields(['coverUri', 'coverFile']);
                    }}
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
        marginBottom: verticalScale(20),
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

export default SetPasswordScreen;