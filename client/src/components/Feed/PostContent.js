//게시글 본문
import { View, Text, Image, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';
import { GRAY, BLACK } from '../../colors';
import { useScale } from '../../hooks/useScale';

const PostContent = ({ title, text, isRelay, styles, isFirst = true }) => {
  const { scale, verticalScale, moderateScale } = useScale();

  return (
    <View style={[defaultStyles.container, styles?.container]}>
      {isFirst && <Text style={
        isRelay ?
          [defaultStyles.titleStyle, {
            color: GRAY.DARK,
            fontSize: moderateScale(19),
            marginBottom: verticalScale(8),
          }] :
          [defaultStyles.titleStyle, {
            color: BLACK,
            fontSize: moderateScale(19),
            marginBottom: verticalScale(8),
          }]
      }>{title}</Text>}
      <Text
        numberOfLines={5}
        ellipsizeMode='tail'
        style={
          isRelay ?
            [defaultStyles.textStyle, { color: GRAY.DARK }] :
            [defaultStyles.textStyle, { 
              color: BLACK,
              fontSize : moderateScale(16),
              letterSpacing : -0.5,
              lineHeight : verticalScale(23),
            }]
        }>{text}</Text>
    </View>
  );
};

PostContent.propTypes = {
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  isRelay: PropTypes.bool,
  styles: PropTypes.object,
};

const defaultStyles = StyleSheet.create({
  container: {
    marginTop: 15,
    marginLeft: 50,
  },
  titleStyle: {
    fontWeight: '600',
  },
  textStyle: {
    fontWeight: '400',
  },
});

export default PostContent;