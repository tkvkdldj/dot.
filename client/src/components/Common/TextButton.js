import { Pressable, StyleSheet, Text } from "react-native";
import PropTypes from "prop-types";
import { GRAY, PRIMARY, WHITE, BLACK } from "../../colors";
import { useScale } from "../../hooks/useScale";

//selected : 키워드 선택 화면에서 사용
//keywordStyle : 키워드 선택할 때만 style 변경되도록 하는 변수
const TextButton = ({styles, title, onPress, hitSlop, selected, keywordStyle})=>{  
  //크기
  const { scale, verticalScale, moderateScale } = useScale();

    const getTextStyle = () => {
        if (keywordStyle) {
          return [
              defaultStyles.title,
              baseKeywordStyle,
              {height : verticalScale(34), fontSize: moderateScale(14), lineHeight: verticalScale(34), },
              selected ? selectedKeywordStyle : unselectedKeywordStyle,
              styles?.title,
          ];
        }
        return [defaultStyles.title, {fontSize: moderateScale(16)}, styles?.title]; // 기본 스타일 분기
  };

    
    return(
        <Pressable
            style={[defaultStyles.button, styles?.button]} // button 스타일도 유지
            hitSlop={hitSlop ? hitSlop : 10} //터치 영역 확장
            onPress={onPress}    
        >
             <Text style={getTextStyle()}>{title}</Text>
            
        </Pressable>
    );
};

TextButton.propTypes = {
    styles : PropTypes.object,
    title : PropTypes.string.isRequired,
    onPress : PropTypes.func.isRequired,
    hitSlop : PropTypes.number,
    selected : PropTypes.bool,
    keywordStyle: PropTypes.bool,
};

const defaultStyles = StyleSheet.create({
  title: {
    color: GRAY.DARK,
    fontWeight: '700',
    
  },
  button: {
    marginRight: 10,
    marginBottom: 10,
    
  },
});

const baseKeywordStyle = {
  borderWidth: 1,
  paddingHorizontal: 12,
  marginRight : -10,
  borderRadius : 5,
};

const selectedKeywordStyle = {
  color: WHITE,
  backgroundColor: BLACK,
  borderColor: BLACK,
};

const unselectedKeywordStyle = {
  color: GRAY.DEFAULT,
  fontWeight : '400',
  backgroundColor: WHITE,
  borderColor: GRAY.LIGHT,
};


export default TextButton;