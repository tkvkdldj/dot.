//토론 블럭
import { StyleSheet, Text, View, Image } from "react-native";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";
import PropTypes from "prop-types";
import { scale, verticalScale, moderateScale } from "../../scale";
import PeopleIcon from "../../../assets/icons/people.svg";
import BubbleIcon from "../../../assets/icons/bubble.svg";

const imageMap = {
  discussion1: require("../../../assets/images/discussion5.jpg"),
  discussion2: require("../../../assets/images/discussion_harry.jpg"),
  discussion3: require("../../../assets/images/discussion1.jpg"),
};

const DiscussionBlock = ({ coverUri, discussName, title, author, people, ripple }) => {
    return (
        <View style={styles.blockContainer}>
            <Image
                source={{ uri : coverUri}}
                style={styles.imageContainer}
            />
            <View style={styles.textContainer}>
                <Text
                    style={styles.nameText}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {discussName}
                </Text>
                <Text
                    style={styles.titleText}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {title} | {author}
                </Text>
                <View style={styles.rippleContainer}>
                    <PeopleIcon/>
                    <Text style={styles.rippleText}>{people}명</Text>
                    <BubbleIcon/>
                    <Text style={styles.rippleText}>{ripple}명</Text>
                </View>
            </View>

        </View>
    );
};

DiscussionBlock.propTypes = {
    imageKey: PropTypes.string,
    discussName: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    author: PropTypes.string.isRequired,
    people: PropTypes.number,
    ripple: PropTypes.number,
};

const styles = StyleSheet.create({
    blockContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: scale(370),
        height: verticalScale(85),
        backgroundColor: WHITE,
    },
    imageContainer: {
        width: scale(150),
        height: '100%',
        backgroundColor: GRAY.DEFAULT,
        borderRadius : 2,
    },
    textContainer: {
        flexDirection: 'column',
        gap: verticalScale(7),
        padding: scale(10),
    },
    nameText: {
        width: scale(200),
        fontSize: moderateScale(16),
        fontWeight: '500',
        color: BLACK,
    },
    titleText: {
        width: scale(200),
        fontSize: moderateScale(12),
        fontWeight: '400',
        color: GRAY.DARK,
    },
    rippleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap : scale(5)
    },
    rippleText: {
        fontSize: moderateScale(12),
        fontWeight: '400',
        color: PRIMARY.DEFAULT,
    },
});

export default DiscussionBlock;