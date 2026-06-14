import { Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import PropTypes from 'prop-types';
import Entypo from '@expo/vector-icons/Entypo';
import { BLACK } from '../../colors';

const BackButton = ({ size = 22, color = 'black', onPress }) => {
  const navigation = useNavigation();

  return (
    <Pressable
      onPress={onPress || navigation.goBack}
      style={{}}
    >
     <Entypo name="chevron-thin-left" size={size} color={BLACK} />
    </Pressable>
  );
};

BackButton.propTypes = {
  size: PropTypes.number,
  color: PropTypes.string,
  onPress: PropTypes.func,
};

export default BackButton;