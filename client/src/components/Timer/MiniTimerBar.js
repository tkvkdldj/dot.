//사전과 메모 내의 타이머 표시
import { View, Text, StyleSheet } from "react-native";
import { useTimer } from "../../contexts/TimerContext";
import { BLACK, WHITE, GRAY } from "../../colors";
import { scale, verticalScale, moderateScale } from "../../scale";
import Ionicons from '@expo/vector-icons/Ionicons';

const MiniTimerBar = ({ bookId }) => {
  const { timers, formatTime } = useTimer();
  const timer = timers[bookId] || { seconds: 0, isRunning: false };

  return (
    <View style={styles.container}>
        <Ionicons name="timer-outline" size={moderateScale(15)} color={WHITE} />
      <Text style={styles.time}>{formatTime(timer.seconds)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection : 'row',
    gap : 3,
    backgroundColor: BLACK,
    width : scale(95),
    height : verticalScale(30),
    borderRadius : 27,
    alignItems : 'center',
    justifyContent : 'center',
  },
  time: {
    fontSize: moderateScale(14),
    fontWeight: '400',
    color: WHITE,
  },

});

export default MiniTimerBar;