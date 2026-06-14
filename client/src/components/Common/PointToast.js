import { View, Text, StyleSheet } from 'react-native';
import { BLACK, WHITE, PRIMARY } from '../../colors';
import { Dimensions } from 'react-native';
import { fontScale } from '../../fontScale';
import Octicons from '@expo/vector-icons/Octicons';


const PointToast = ({ text1, point }) => {
  const { height: SCREEN_HEIGHT } = Dimensions.get('window');
  const TOAST_HEIGHT = SCREEN_HEIGHT * 0.013;
  const TOAST_WIDTH = Dimensions.get('window').width * 0.92;

  return (
    <View style={[styles.toastContainer, { width: TOAST_WIDTH, paddingVertical: TOAST_HEIGHT }]}>
      {/* 왼쪽: dot + text1 */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Octicons name="dot-fill" size={13} color={WHITE} />
        <Text style={[styles.toastText, { marginLeft: 8 }]}>{text1}</Text>
      </View>

      {/* 오른쪽: point + dot */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[styles.toastText, { marginRight: 8 }]}>{"+ " + point + " Point"}</Text>
        <Octicons name="dot-fill" size={13} color={WHITE} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: 'row',
    backgroundColor: PRIMARY.DEFAULT,
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,  // 양옆 여백
  },
  toastText: {
    color: WHITE,
    fontSize: fontScale(16),
    fontWeight: '400',
  },
});

export default PointToast;