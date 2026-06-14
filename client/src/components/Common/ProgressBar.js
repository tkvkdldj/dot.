//책 진도율 프로그래스바
import { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { BLACK, GRAY } from "../../colors";
import PropTypes from "prop-types";
import { useScale } from "../../hooks/useScale";

// value/total -> 비율 계산해서 막대 너비 애니메이션
const ProgressBar = ({
  value = 0,
  total = 100,
  height = 10,
  radius = 6,
  trackColor = "#ECEFF3",
  fillColor = BLACK,
  showLabel = true,
  labelPosition = "right", // "right" | "inside"
  animated = false,
  duration = 500,
  newStyles,
}) => {
  
  //크기
  const { scale, verticalScale, moderateScale } = useScale();

  const ratio = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0; // 0~1
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.timing(animatedWidth, {
        toValue: ratio,
        duration,
        useNativeDriver: false, // width 애니메이션은 false
      }).start();
    } else {
      animatedWidth.setValue(ratio);
    }
  }, [ratio, animated, duration, animatedWidth]);

  const widthInterpolate = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const labelText = total > 0 ? `${Math.round(ratio * 100)}%` : "-";

  return (
    <View style={[styles.container, {gap: scale(15)}, newStyles?.container]} accessible accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(ratio*100), min: 0, max: 100 }}>
      <View style={[styles.track, { height, borderRadius: radius, backgroundColor: trackColor }]}>
        <Animated.View
          style={[
            styles.fill,
            { height, borderRadius: radius, backgroundColor: fillColor, width: widthInterpolate },
          ]}
        />
        {showLabel && labelPosition === "inside" && (
          <View style={styles.insideLabelWrap}>
            <Text style={styles.insideLabel}>{labelText}</Text>
          </View>
        )}
      </View>
      {showLabel && labelPosition === "right" && (
        <Text style={[styles.rightLabel, {fontSize: moderateScale(20)}]}>{labelText}</Text>
      )}
    </View>
  );
};

ProgressBar.propTypes = {
  value: PropTypes.number,
  total: PropTypes.number,
  height: PropTypes.number,
  radius: PropTypes.number,
  trackColor: PropTypes.string,
  fillColor: PropTypes.string,
  showLabel: PropTypes.bool,
  labelPosition: PropTypes.oneOf(["right", "inside"]),
  animated: PropTypes.bool,
  duration: PropTypes.number,
};

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", },
  track: { flex: 1, overflow: "hidden" },
  fill: { width: "0%" },
  rightLabel: { color: BLACK, fontWeight : '400' },
  insideLabelWrap: { ...StyleSheet.absoluteFillObject, justifyContent: "center", alignItems: "center" },
  insideLabel: { fontSize: 12, color: "#fff", fontWeight: "600" },
});

export default ProgressBar;