// spacing 통일
import { Dimensions } from 'react-native'; 

const { width, height } = Dimensions.get('window');

// Figma 기준 기기 (ex. iPhone 16 Pro = 393x852)
const guidelineBaseWidth = 402;
const guidelineBaseHeight = 874;

// 가로 스케일 (margin, padding, width)
export const scale = (size) => (width / guidelineBaseWidth) * size;

// 세로 스케일 (height, vertical padding)
export const verticalScale = (size) => (height / guidelineBaseHeight) * size;

// 완화 스케일 (예: 버튼 크기나 폰트 크기 등 너무 커지면 어색할 때)
export const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;
