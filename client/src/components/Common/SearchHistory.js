//최근 검색어
import { StyleSheet, Text, View, Pressable } from "react-native";
import PropTypes from "prop-types";
import { GRAY, WHITE, BLACK } from '../../colors';
import Feather from '@expo/vector-icons/Feather';

const SearchHistory = ({ styles, keyword, onRemove }) => {
    return (
        <View style={[defaultStyles.container, styles?.container]}>
            <View style={{flexDirection : 'row', alignItems : 'center',  padding : 5,}}>
            <Text style={[defaultStyles.keyword, styles?.keyword]}>{keyword}</Text>
            {onRemove && (
                    <Pressable onPress={() => onRemove(keyword)}>
                        <Feather name="x" size={16} color={GRAY.DEFAULT} />
                    </Pressable>
                )}
            </View>
        </View>
    );
};

SearchHistory.propTypes = {
    styles: PropTypes.object,
    keyword: PropTypes.string.isRequired,
    onRemove: PropTypes.func,
};

const defaultStyles = StyleSheet.create({
    container: {
        alignSelf: "flex-start",        // 부모의 가로 확장 방지
        borderWidth: 1,
        borderRadius: 3,
        padding : 3,
        borderColor : GRAY.LIGHT,
        backgroundColor: WHITE,
    },
    keyword:{
        color : GRAY.DEFAULT,
        marginRight : 5,
    }

});

export default SearchHistory;