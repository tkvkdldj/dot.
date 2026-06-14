//디스플레이 반응형
import { useWindowDimensions } from "react-native";

const guidelineBaseWidth = 402;
const guidelineBaseHeight = 874;

export function useScale() {
  const { width, height } = useWindowDimensions();

  const BASE_WIDTH = Math.min(width, 430); // 아이폰 폭 상한

  const scale = (size) => (BASE_WIDTH / guidelineBaseWidth) * size;
  const verticalScale = (size) => (height / guidelineBaseHeight) * size;
  const moderateScale = (size, factor = 0.5) =>
    size + (scale(size) - size) * factor;

  return { scale, verticalScale, moderateScale };
}