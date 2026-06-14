//경고 토스트 메시지
import { View, Text, StyleSheet } from 'react-native';
import { BLACK, WHITE, GRAY } from '../../colors';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useScale } from '../../hooks/useScale';

const WarningToast = ({ text1 }) => {
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <View style={[styles.toastContainer, { width: scale(370), height: verticalScale(45) }]}>
            {/* 아이콘 + text1 */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="warning" size={scale(17)} color="#FE5453" />
                <Text style={[styles.toastText, { fontSize : moderateScale(14) }]}>{text1}</Text>
            </View>


        </View>
    );
};

const styles = StyleSheet.create({
    toastContainer: {
        flexDirection: 'row',
        backgroundColor: GRAY.BRIGHT,
        borderRadius: 4,
        borderWidth : 1,
        borderColor : GRAY.LIGHT,
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    toastText: {
        color: "#FE5453",
        fontWeight: '400',
        marginLeft : 4,
    },
});

export default WarningToast;