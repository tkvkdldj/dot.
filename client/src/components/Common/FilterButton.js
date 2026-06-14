//필터버튼
import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { BLACK, WHITE, GRAY, PRIMARY } from '../../colors';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { fontScale } from "../../fontScale";
import { Dimensions } from 'react-native';


const FilterButton = ({ styles, title, defaultValue, onPress }) => {
  const { height: SCREEN_HEIGHT } = Dimensions.get('window');
  const BUTTON_HEIGHT = SCREEN_HEIGHT * 0.037;


  // 선택 여부 판단
  const isSelected = title !== defaultValue;

  return (
    <View>
      <Pressable
        style={[defaultstyles.button,
        {
          height: BUTTON_HEIGHT,
          backgroundColor: isSelected ? BLACK : WHITE,
          borderColor: isSelected ? BLACK : PRIMARY.LIGHT,
        },
        styles?.button]}
        onPress={onPress}>
        <View style={[defaultstyles.innerContainer, styles?.innerContainer]}>
          <Text style={[defaultstyles.text, 
            { color: isSelected ? WHITE : GRAY.DEFAULT },
            styles?.text]}>{title}</Text>
          <MaterialIcons name="keyboard-arrow-down" size={22} style={[defaultstyles.icon, styles?.icon]} />
        </View>
      </Pressable>


    </View>


  );
};

FilterButton.propTypes = {
  title: PropTypes.string.isRequired,
  defaultValue: PropTypes.string,
  onPress: PropTypes.func.isRequired,
};

const defaultstyles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 20,
    borderColor: PRIMARY.LIGHT,
    justifyContent: 'center',
    marginRight: 4,
  },
  innerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 8,
  },
  text: {
    fontSize: fontScale(14),
    color: GRAY.DEFAULT,
    fontWeight: '500',
  },
  icon: {
    color: GRAY.DEFAULT,
  }
});

export default FilterButton;