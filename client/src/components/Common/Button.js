//버튼 커스텀 컴포넌트 (로그인 모양)
import { ActivityIndicator, Pressable, StyleSheet, Text, View, Dimensions } from 'react-native';
import PropTypes from 'prop-types';
import { WHITE, GRAY, PRIMARY, BLACK } from '../../colors';
import { useScale } from '../../hooks/useScale';

const Button = ({
    styles,
    title,
    onPress,
    disabled,
    isLoading,
    bgColor,           // 추가: 기본 배경색
    pressedBgColor,    // 추가: 눌렸을 때 배경색
    disabledBgColor,   // 추가: 비활성/로딩 배경색
    textColor,         // 추가: 텍스트 색
    icon, // 타이틀에 아이콘 넣고 싶을 때
}) => {
    //버튼 높이
    const { verticalScale, moderateScale } = useScale();

    // 기본값 (기존 동작 유지)
    const _disabledBg = disabledBgColor ?? PRIMARY.LIGHT;
    const _pressedBg = pressedBgColor ?? BLACK;
    const _baseBg = bgColor ?? BLACK;

    const _textColor = textColor ?? WHITE;

    return (
        <View style={[defaultStyles.container, styles?.container]}>
            <Pressable
                onPress={() => onPress()}
                disabled={disabled || isLoading}
                style={({ pressed }) => [
                    defaultStyles.button,
                    {   
                        backgroundColor: (disabled || isLoading)
                            ? _disabledBg
                            : (pressed ? _pressedBg : _baseBg),
                        height: verticalScale(56)
                    },
                    styles?.button,
                ]}
            >
                {isLoading ? (
                    <ActivityIndicator size="small" color={GRAY.DARK} />
                ) : (
                    <>
                        <Text style={[defaultStyles.title, { fontSize: moderateScale(16), color: _textColor }, styles?.title]}>
                            {title}
                        </Text>
                    </>
                )}
            </Pressable>
        </View>
    );
};

Button.propTypes = {
    styles: PropTypes.object,
    title: PropTypes.string.isRequired,
    onPress: PropTypes.func.isRequired,
    disabled: PropTypes.bool,
    isLoading: PropTypes.bool,
    bgColor: PropTypes.string,
    pressedBgColor: PropTypes.string,
    disabledBgColor: PropTypes.string,
    textColor: PropTypes.string,
};

const defaultStyles = StyleSheet.create({
    container: {
        width: '100%',
    },
    button: {
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 2,
    },
    title: {
        fontWeight: '400',
    },

});

export default Button;