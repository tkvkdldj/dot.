// 수정 버전
import { View } from "react-native";
import PropTypes from "prop-types";

//dismiss는 개별 TextInput 화면에서 적용, 전역으로 적용시키면 사고 확률
const SafeInputView = ({ children }) => {
  return (
    <View style={{ flex: 1 }}>{children}</View>
  );
};

SafeInputView.propTypes = {
  children: PropTypes.node,
};

export default SafeInputView;
