//게시글 작성 플로팅 버튼
import { Pressable, StyleSheet, View } from "react-native";
import { BLACK, WHITE, GRAY, PRIMARY } from "../../colors";
import Feather from '@expo/vector-icons/Feather';
import { useScale } from "../../hooks/useScale";

const InputFAB = ({ onPress, styles }) => {

    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                defaultStyles.button,
                styles?.button,
                {
                    width: scale(54),
                    height: scale(54),
                    marginBottom: scale(54) * 0.1,
                    bottom: verticalScale(70),
                    backgroundColor: pressed ? GRAY.DEEP : BLACK,
                }
            ]}
        >
            <Feather name="plus" size={scale(28)} color={WHITE} />
        </Pressable>

    );

};

const defaultStyles = StyleSheet.create({
    button: {
        position: 'absolute',
        right: 20,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default InputFAB;