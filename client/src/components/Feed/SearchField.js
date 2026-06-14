//검색 ui
import { Pressable, TextInput, StyleSheet, View, Keyboard } from 'react-native';
import SearchIcon from '../../../assets/icons/magnifyingglass.svg';
import { BLACK, GRAY, PRIMARY } from '../../colors';
import { useScale } from '../../hooks/useScale';

const SearchField = ({ styles, value, onChangeText, returnKeyType, onSubmitEditing, onPress, active = false }) => {
  const { scale, verticalScale, moderateScale } = useScale();

  const handlePress = () => {
    if (active && onPress) {
      onPress();
    } else {
      Keyboard.dismiss();
    }
  };

  return (
    <View style={[defaultstyles.searchBox, { width: scale(370), height: verticalScale(40), }, styles?.searchBox]}>
      <TextInput
        placeholder="검색어를 입력해 주세요."
        placeholderTextColor={GRAY.DEFAULT}
        style={[defaultstyles.searchInput, {fontSize : moderateScale(16)}]}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
      />
      <Pressable 
      onPress={handlePress}
      >
        <SearchIcon />
      </Pressable>
    </View>
  );
};

SearchField.propTypes = {

};


const defaultstyles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    backgroundColor: GRAY.BRIGHT,
    borderRadius : 4
    
  },
  icon: {
    padding: 4,
  },
  searchInput: {
    flex: 1,
    color: 'black',
    paddingVertical: 0,
  },

});



export default SearchField;