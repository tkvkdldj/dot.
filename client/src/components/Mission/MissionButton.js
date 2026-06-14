import { Pressable, StyleSheet, Text } from "react-native";
import PropTypes from "prop-types";
import { GRAY, PRIMARY, WHITE, BLACK } from "../../colors";
import { useScale } from "../../hooks/useScale";

//selected : 키워드 선택 화면에서 사용
//keywordStyle : 키워드 선택할 때만 style 변경되도록 하는 변수
const MissionButton = ({styles, title, detail, onPress, hitSlop, keywordStyle})=>{

  const { scale, verticalScale, moderateScale } = useScale();
    
    const getTextStyle = () => {
        if (keywordStyle) {
          return [
              defaultStyles.title,
              {fontSize : moderateScale(16)},
              baseKeywordStyle,
              styles?.title,
          ];
        }
        return [defaultStyles.title, {fontSize : moderateScale(16)}, styles?.title]; // 기본 스타일 분기
  };

    
    return(
        <Pressable
            style={[defaultStyles.button, {
              marginBottom : verticalScale(8), 
              padding : scale(10)
            }, 
              styles?.button]}
            hitSlop={hitSlop ? hitSlop : 10}
            onPress={onPress}    
        >
             <Text style={getTextStyle()}>{title}</Text>
             <Text style={[defaultStyles.detail, {fontSize : moderateScale(12)}]}>{detail}</Text>
            
        </Pressable>
    );
};

MissionButton.propTypes = {
    styles : PropTypes.object,
    title : PropTypes.string.isRequired,
    detail : PropTypes.string.isRequired,
    onPress : PropTypes.func.isRequired,
    hitSlop : PropTypes.number,
    selected : PropTypes.bool,
    keywordStyle: PropTypes.bool,
};

const defaultStyles = StyleSheet.create({
  title: {
    color: BLACK,
    fontWeight: '600',
    marginBottom : 5,
  },
  button: {
    borderWidth : 1,
    borderColor : PRIMARY.LIGHT,
    borderRadius : 2
  },
  detail: {
    fontWeight : '500',
    lineHeight : 18,
    color : BLACK,
  }
});

const baseKeywordStyle = {
  borderWidth: 1,
  borderRadius: 20,
  paddingHorizontal: 12,
  paddingVertical: 10,
  marginBottom : -12,
  marginRight : -10,
  fontSize: 15,
};


export default MissionButton;