//독서토론 입장
import { StyleSheet, Text, View } from "react-native";
import PropTypes from "prop-types";
import { GRAY, WHITE, BLACK } from '../../colors';
import { fontScale } from "../../fontScale";
import Chips from "../Common/Chips";

const EntryAlert = ({
    nicknm,
    option,
    isChanged,
}) => {
    return (
        <View style={styles.container}>
            <Text style={styles.keyword}>{nicknm + " 님이"}</Text>
            <Chips
                keyword={option}
            />
            {isChanged ?
                <Text style={styles.keyword}>{"로 변경했어요"}</Text>
                :
                <Text style={styles.keyword}>{"를 선택했어요"}</Text>
            }

        </View>
    );
};

EntryAlert.propTypes = {
    nicknm: PropTypes.string.isRequired,
    option: PropTypes.string.isRequired,
    isChanged: PropTypes.bool.isRequired,
};

const styles = StyleSheet.create({
    container: {
        width : '100%',
        alignSelf : 'center',
        flexDirection : 'row',
        alignItems : 'center',
        justifyContent : 'center',
        backgroundColor: GRAY.BRIGHT,
        paddingVertical : 4,
        marginVertical : 10
    },
    keyword: {
        paddingHorizontal: 5,
        color: BLACK,
        fontSize: fontScale(12),
        fontWeight: '600'
    }

});

export default EntryAlert;