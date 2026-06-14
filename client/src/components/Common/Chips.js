//키워드 칩
import { StyleSheet, Text, View } from "react-native";
import PropTypes from "prop-types";
import { GRAY, WHITE, BLACK } from '../../colors';
import { useScale } from "../../hooks/useScale";

const Chips = ({ styles, keyword }) => {
    //크기
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <View style={[defaultStyles.container, styles?.container]}>
            <Text style={[defaultStyles.keyword, {
                paddingVertical: verticalScale(3),
                paddingHorizontal: scale(6),
                fontSize: moderateScale(12)
            }, styles?.keyword]}>{keyword}</Text>
        </View>
    );
};

Chips.propTypes = {
    styles: PropTypes.object,
    keyword: PropTypes.string.isRequired,
};

const defaultStyles = StyleSheet.create({
    container: {
        alignSelf: "flex-start",        // 부모의 가로 확장 방지
        borderWidth: 1,
        borderRadius: 2,
        borderColor: GRAY.LIGHT,
        backgroundColor: GRAY.BRIGHT,
    },
    keyword: {
        color: GRAY.DEEP,
        fontWeight: '600'
    }

});

export default Chips;