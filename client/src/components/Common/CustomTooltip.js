//코치마크 화면
import { View, Text, StyleSheet } from "react-native";

export default function CustomTooltip({ currentStep }) {
  return (
    <View style={styles.container}>
      <Text style={{ color: "black" }}>
        {currentStep?.text || "여기를 눌러보세요"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(0,0,0,0.85)",
    padding: 10,
    borderRadius: 8,
  }
});