//이메일 입력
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
import axios from "axios";

const SetEmailScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { form, updateForm, resetFields } = useSignUp();

    const [emailError, setEmailError] = useState('');

    const checkEmailDuplicate = async (email) => {

        // 이메일 형식 검증
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setEmailError('올바른 이메일 형식이 아닙니다');
            return false;
        }
        
        setEmailError('');

        try {
            const response = await axios.post('주소/auth/check-email', {
                email: email
            });

            if (!response.data.available) {
                setEmailError('이미 사용 중인 이메일이에요');
                return false;
            }

            return true; // 사용 가능

        } catch (error) {
            console.error('이메일 체크 오류:', error);
            setEmailError('확인 중 오류가 발생했습니다');
            return false;
        }
    };

    const handleNext = async () => {
        const isAvailable = await checkEmailDuplicate(form.email);
        if (isAvailable) {
            navigation.navigate(AuthRoutes.SET_NICKNM);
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
                            currentStep={1}
                            introMent={"이메일을 입력해 주세요."}
                        />

                        {/* 이메일 입력칸 */}
                        <Input
                            value={form.email}
                            inputType={InputTypes.EMAIL}
                            onChangeText={(text) => {
                                updateForm({ email: text });
                                setEmailError(''); // 입력 시 에러 메시지 초기화
                            }}
                            returnKeyType={ReturnKeyTypes.DONE}
                            title={"이메일"}
                            placeholder={"dot@email.com"}
                            styles={{
                                container: { marginBottom: verticalScale(10) },
                            }}
                            showTitle={true}
                        />

                        {emailError && (
                            <Text style={styles.checkText}>*{emailError}</Text>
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
                    disabled={!form.email}
                    onPress={()=>{
                        handleNext();
                        resetFields(['nickname']);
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

export default SetEmailScreen;