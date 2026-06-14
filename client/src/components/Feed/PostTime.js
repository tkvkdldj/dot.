//작성된 시간
import { View, Text, Image, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';
import { GRAY, BLACK } from '../../colors';
import { useScale } from '../../hooks/useScale';

const PostTime = ({ time, isComment=false }) => {
  const { moderateScale } = useScale();

  const textColor = isComment === true ? GRAY.DEFAULT : GRAY.DEEP;

  return (
    <View style={styles.container}>
        <Text style={[styles.numberStyle, {fontSize : moderateScale(14), color : textColor}]}>{time}</Text>
    </View>
  );
};

PostTime.propTypes = {
  time: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.number,
  ]),
  isComment : PropTypes.bool,
};

const styles = StyleSheet.create({
  container: {
  },
  numberStyle : {
    fontWeight : '400',
  },
  
});

export default PostTime;