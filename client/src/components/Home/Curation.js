//이 달의 큐레이션
import { StyleSheet, Text, View, Image, ScrollView } from "react-native";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";
import { Dimensions } from 'react-native'; //반응형 대비 화면 크기
import { fontScale } from '../../fontScale';
import PropTypes from "prop-types";
import { scale, moderateScale, verticalScale } from "../../scale";

const imageMap = {
  curation1: require("../../../assets/images/curation1.png"),
  curation2: require("../../../assets/images/curation2.jpg"),

};

const Curation = ({ imageKey, title, contents }) => {
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const BOX_WIDTH = screenWidth * 0.92;
  const BOX_HEIGHT = screenHeight * 0.35;

  return (
    <View style={{
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <View style={{
        backgroundColor: GRAY.BRIGHT,
        width: BOX_WIDTH,
        padding: scale(20),
        borderRadius : 4,
      }}>
        <Image
          source={imageMap[imageKey]}
          style={{
            width: BOX_WIDTH * 0.9,
            height: BOX_HEIGHT * 0.65,
            resizeMode: 'cover',
            alignSelf: 'center',
            borderRadius : 4,
          }}
        />

        <View style={styles.titleContainer}>
          <Text style={styles.titleText}>{title}</Text>
        </View>
        <Text style={styles.contentstText}>{contents}</Text>

      </View>
    </View>

  );
};

Curation.propTypes = {
  title: PropTypes.string.isRequired,
  contents: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  titleContainer: {
    marginTop : verticalScale(15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleText: {
    fontSize: moderateScale(20),
    fontWeight: '400',
    color: BLACK,
    lineHeight : verticalScale(30),
    textAlign : 'center'
  },
  contentstText: {
    marginTop : verticalScale(10),
    fontSize: fontScale(14),
    fontWeight: '300',
    color: GRAY.DARK,
    alignSelf : 'center'
  },



});

export default Curation;