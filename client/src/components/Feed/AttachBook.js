//토론에 도서 첨부
import { StyleSheet, Text, View, Image } from "react-native";
import { BLACK, WHITE, GRAY } from "../../colors";
import PropTypes from "prop-types";
import { useScale } from "../../hooks/useScale";

const imageMap = {
  feed1: require("../../../assets/images/feed1.jpg"),
  feed2: require("../../../assets/images/feed2.jpg"),

};

const AttachBook = ({ imageKey, title, contents, coverUri }) => {
  //크기
  const { scale, verticalScale, moderateScale } = useScale();

  const source = coverUri
    ? { uri: coverUri }
    : imageKey
      ? imageMap[imageKey]
      : null;


  return (
    <View style={{ marginTop: 20, marginBottom : verticalScale(16) }}>
      <View style={{
        backgroundColor: WHITE,
        width: scale(338),
        height: scale(80),
        borderColor: GRAY.LIGHT,
        borderWidth: 1,
        flexDirection: 'row',
        alignSelf: 'center',
        borderRadius: 4
      }}>
        {source ? (
          <Image
            source={source}
            style={{
              width: scale(80),
              height: '100%',
              resizeMode: 'cover',
              borderTopLeftRadius : 4,
              borderBottomLeftRadius : 4
            }}
            onError={() => {
              // 실패 시 회색 박스 유지
            }}
          />
        ) : null}

        <View style={{ flexDirection: 'column', marginTop: scale(80) * 0.05 }}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.titleText, {width: scale(250), fontSize: moderateScale(16),}]}>{title}</Text>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.contentstText,{width: scale(250), fontSize: moderateScale(14),}]}>{contents}</Text>
        </View>

      </View>
    </View>

  );
};

AttachBook.propTypes = {
  imageKey: PropTypes.string,
  coverUri: PropTypes.string,
  title: PropTypes.string.isRequired,
  contents: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  titleContainer: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  titleText: {
    marginTop: 14,
    marginBottom: 2,
    paddingHorizontal: 15,
    fontWeight: '600',
    color: BLACK,
  },
  contentstText: {
    marginTop: 5,
    paddingHorizontal: 15,
    fontWeight: '400',
    color: BLACK,
  },
});

export default AttachBook;