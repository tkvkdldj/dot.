//로그인 화면 구현
import { useNavigation } from '@react-navigation/native';
import { Keyboard, StyleSheet, Text, View, KeyboardAvoidingView, Platform } from 'react-native'; 
import TextButton from "../../components/Common/TextButton"; 
import Button from '../../components/Common/Button'; 
import Input, { ReturnKeyTypes, InputTypes } from "../../components/Common/Input"; 
import { useSafeAreaInsets } from 'react-native-safe-area-context'; 
import SafeInputView from '../../components/Common/SafeInputView'; 
import { useState, useRef, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { WHITE, PRIMARY } from "../../colors";
import { AuthRoutes } from '../../navigations/routes';
import axios from 'axios';
import { useUserState } from '../../contexts/UserContext'; 
import { useScale } from '../../hooks/useScale';
import AsyncStorage from "@react-native-async-storage/async-storage";

const SignInScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets(); 
  const { scale, verticalScale, moderateScale } = useScale(); 

  const passwordRef = useRef(); //비밀번호 -> 텍스트 필드 포커스 이동
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('') 
  const [isLoading, setIsLoading] = useState(false) 
  const [disabled, setDisabled] = useState(false) 

  const [, setUser] = useUserState(); //UserContext에서 값을 받기 위함

  //이메일이나 패스워드 입력 여부에 따라 활성화/비활성화 결정
  useEffect(() => {
    setDisabled(!email || !password); 
  }, [email, password]);

  //로그인 api 요청
  const onSubmit = async () => {
    Keyboard.dismiss();

    if (!disabled && !isLoading) {
      setIsLoading(true);

      try {
        const response = await axios.post('주소/auth/login', {
          email,
          password,
        });

        const { message, token, user } = response.data;

        // 토큰 저장
        await AsyncStorage.setItem("jwt_token", token);
        setUser(user); //Context에 넣음

        console.log('로그인 성공!', message, user);
      }
      catch (error) {
        const errMsg =
          error.response?.data?.message || '서버 연결 실패 또는 로그인 정보 오류';
        alert(errMsg);
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <SafeInputView>
        <View style={[styles.container, { paddingTop: top }]}>

          {/* 인트로 */}
          <View>
            <Text style={[styles.introMent, {
              fontSize: moderateScale(20),
              lineHeight: verticalScale(32),
              paddingHorizontal: scale(20),
            }]}>{"DOT에 오신 것을 환영해요!\n로그인해 주세요."}</Text>
          </View>

          <View style={[styles.form, {
            paddingBottom: bottom,
            paddingHorizontal: scale(20),
            paddingTop: verticalScale(30),
          }]}>
            <Input
              value={email}
              placeholder="이메일을 입력해 주세요."
              inputType={InputTypes.EMAIL}
              onChangeText={(text) => setEmail(text.trim())}
              returnKeyType={ReturnKeyTypes.NEXT}
              onSubmitEditing={() => passwordRef.current.focus()}
              styles={{
                container: { marginBottom: verticalScale(20) },
              }}
              showTitle={true}
              title="이메일"
              showCheckButton={false}
            />
            <Input
              ref={passwordRef}
              value={password}
              placeholder="비밀번호를 입력해 주세요."
              inputType={InputTypes.PASSWORD}
              onChangeText={(text) => setPassword(text.trim())}
              returnKeyType={ReturnKeyTypes.DONE}
              onSubmitEditing={onSubmit}
              styles={{
                container: { marginBottom: verticalScale(15) },
              }}
              showTitle={true}
              title="비밀번호"
              showCheckButton={false}
            />
            <Button
              title="로그인"
              onPress={onSubmit}
              disabled={disabled}
              isLoading={isLoading}
              styles={
                {
                  container: { marginTop: verticalScale(25), marginBottom: verticalScale(10) },
                }
              }
            />
            <TextButton
              title={'회원가입하기'}
              onPress={() => navigation.navigate(AuthRoutes.SIGN_UP_CHECK)}
              styles={{
                title: { fontSize: moderateScale(12), fontWeight: '500' },
                button: { marginTop: 5 }
              }}
            />

          </View>

        </View>
      </SafeInputView>
    </KeyboardAvoidingView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1, 
    justifyContent: 'center'
  },
  form: {
    width: '100%', 
    alignItems: 'center',
    backgroundColor: WHITE,

  },
  introMent: {
    fontWeight: '400',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 20,
    paddingHorizontal: 15,
    marginBottom: 15,
    width: '100%',
    height: 45,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, fontSize: 16 },
  loginButton: {
    backgroundColor: '#75C9F1',
    borderRadius: 20,
    width: '100%',
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  disabled: {
    backgroundColor: '#ccc',
  },
  loginText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupText: {
    color: '#333',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});

export default SignInScreen;