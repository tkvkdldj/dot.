//커스텀 컴포넌트
import { StyleSheet,Text, TextInput, View } from "react-native";
import PropTypes from "prop-types";
import { forwardRef, useState } from "react";
import { GRAY, PRIMARY, BLACK } from '../../colors';
import TextButton from './TextButton'; //회원가입-중복확인 버튼을 내장시키기 위함

export const ReturnKeyTypes = {
    DONE : 'done',
    NEXT : 'next',
};

/* 텍스트 필드 타입 */
// Input 컴포넌트의 props로 inputType을 추가하여 이 값을 받도록 함
export const InputTypes = { 
    NICKNAME : 'NICKNAME', //닉네임
    EMAIL : 'EMAIL', //이메일
    PASSWORD : 'PASSWORD', //비밀번호
    PASSWORD_CONFIRM : 'PASSWORD_CONFIRM', //비밀번호 확인
    DEFAULT : 'DEFAULT', //회원가입 외 모든 필드
};

/* 비밀번호 & 비밀번호 확인의 속성이 공통되어 따로 빼줌 */
const PasswordProps = {
    keyboardType: 'default',
    secureTextEntry: true,
    /* 자동 덮어쓰기 방지 */
    autoCapitalize: 'none',
    autoCorrect: false,
    importantForAutofill: 'no',
    iconName: {active: 'key', inactive: 'key'}
}

// InputTypes 변수 별로 받을 props를 미리 정의
const InputTypeProps = {
    DEFAULT : {
        title : '',
        placeholder : '',
        keyboardType: 'default',
        secureTextEntry : false,
        textContentType : 'none',
        autoCapitalize : 'none',
        autoCorrect : false,
        importantForAutofill : 'no',
        iconName : {active : null, inactive : null},
    },

    NICKNAME : {
        title : '닉네임',
        placeholder : '닉네임',
        keyboardType: 'default',
        secureTextEntry : false,
        textContentType: 'nickName',
        
        iconName : { active: 'user', inactive: 'user'},
    },

    EMAIL : {
        title: '아이디(이메일)',
        placeholder: '이메일 주소',
        keyboardType: 'email-address',
        secureTextEntry : false,
        //추가 (비밀번호와 구분)
        textContentType: 'emailAddress',     
        iconName: { active : 'mail', inactive: 'mail'},
       
    },

    PASSWORD : {
        title: '비밀번호',
        placeholder : '비밀번호',
        textContentType: 'none',
        ...PasswordProps,
    },

    PASSWORD_CONFIRM : {
        title : '비밀번호 확인',
        placeholder : '비밀번호를 한 번 더 입력하세요',
        textContentType: 'none', // 비밀번호 확인은 자동완성 비활성화
        ...PasswordProps,
    },
};

const Input = forwardRef(({inputType, styles, showTitle=false, showIcon=false, 
    showCheckButton=false, onCheckPress, isRequired = false, ...props}, ref) => {
    //이름 충돌을 피하기 위해 별칭으로 받음
    const {
        title: typeTitle,
        placeholder: typePlaceholder,
        keyboardType,
        secureTextEntry,
        autoCapitalize,
        textContentType,
        autoCorrect,
        importantForAutofill,
        iconName: { active, inactive},
    } = InputTypeProps[inputType];

    //const { value, onFocus, onBlur } = props;

     // 최종 사용값: props가 있으면 props 우선
    const finalTitle = props.title ?? typeTitle;
    const finalPlaceholder = props.placeholder ?? typePlaceholder;

    //포커스 상태에 따라 다른 아이콘을 사용하도록 포커스 상태 관리하는 상태변수
    //const [isFocused, setIsFocused] = useState(false);

    return(
        <View style={[defaultStyles.container, styles?.container]}>
            {/* title 렌더링 여부 */}
            {showTitle && (
                <Text style={[defaultStyles.title, styles?.title]}>
                {finalTitle}
                {isRequired && <Text style={{ color: 'red' }}> *</Text>}
                </Text>
            )}
            <View>
                <TextInput
                    ref={ref}
                    {...props}
                    placeholder={finalPlaceholder}
                    placeholderTextColor={GRAY.LIGHT}
                    keyboardType={keyboardType}
                    secureTextEntry={secureTextEntry}
            
                    style={[
                        defaultStyles.input, 
                        {
                            paddingRight: showCheckButton ? 100 : 50,
                        },
                        styles?.input

                    ]}
                    textContentType={textContentType}
                    autoCapitalize={autoCapitalize}
                    importantForAutofill={importantForAutofill}
                    autoCorrect={autoCorrect}
                />


                {/* 중복확인 버튼 보일 때만 렌더링 */}
                 {showCheckButton && (
                    <View style={defaultStyles.checkButtonWrapper}>
                        <TextButton
                            title="중복 확인"
                            onPress={onCheckPress}
                            styles={{ title: defaultStyles.checkButtonText }}
                        />
                    </View>
                )}
            </View>
        </View>
    );
});

Input.displayName = 'Input';

Input.propTypes = {
    inputType: PropTypes.oneOf(Object.values(InputTypes)).isRequired,
    value: PropTypes.string.isRequired,
    styles: PropTypes.object,
    showTitle: PropTypes.bool,
    showIcon: PropTypes.bool,
    showCheckButton: PropTypes.bool,
    onCheckPress: PropTypes.func,
    isRequired: PropTypes.bool, 
    title: PropTypes.string,
    placeholder: PropTypes.string,
    onFocus: PropTypes.func,
    onBlur: PropTypes.func, 
  };
  
const defaultStyles = StyleSheet.create({
    container:{
        width:'100%',
    },
    inputWrapper: {
        position: 'relative',
        width: '100%',
    },
    input: {
        borderBottomWidth : 1,
        borderBottomColor : GRAY.LIGHT,
        height : 50,
        fontSize : 16,
    },
    icon:{
        position: 'absolute',
        left : 20,
        height : '100%',
        justifyContent : 'center',
    },
    title:{
        marginVertical : 8,
        fontSize : 16,
        fontWeight: '600',
        color : BLACK,
    },
    checkButtonWrapper: {
        position: 'absolute',
        right: 15,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
    },
    checkButtonText: {
        color: PRIMARY.DEFAULT,
        borderWidth: 1,
        borderColor: PRIMARY.DEFAULT,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        marginTop: 10,
        marginRight : -5,
        fontSize: 13,
    },
});

export default Input;