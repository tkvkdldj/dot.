//독서모임, 독서토론 개설 뒤로가기 버튼
import { Pressable, StyleSheet, View, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TurnBackIcon from '../../../assets/icons/turn_back.svg';
import { GRAY } from '../../colors';

const SetUpBackButton = () => {
  const navigation = useNavigation();
  const BUTTON_HEIGHT = Dimensions.get('window').height * 0.065;

  return (

    <Pressable
      onPress={navigation.goBack}
      style={({ pressed }) => ({ opacity: 1 })} // 눌러도 시각적 변화 없음
    >
      <View style={[styles.buttonBox, {height : BUTTON_HEIGHT}]}>
        <TurnBackIcon />
      </View>
    </Pressable>

  );
};

const styles = StyleSheet.create({
  buttonBox: {
    borderWidth: 1,
    borderColor: GRAY.DARK,
    borderRadius: 3,
    padding: 22
  }

});

export default SetUpBackButton;