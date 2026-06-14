//큐레이션 상세화면 카드
import { View, StyleSheet, Text, Image, Pressable, ScrollView } from "react-native";
import { scale, verticalScale, moderateScale } from "../../scale";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";

const imageMap = {
  curation1: require("../../../assets/images/recommend5.jpg"),
  curation2: require("../../../assets/images/recommend6.jpg"),
  curation3: require("../../../assets/images/recommend7.jpg"),
  curation4: require("../../../assets/images/recommend8.jpg"),
  curation5: require("../../../assets/images/recommend9.jpg"),
};

const CurationDetailCard = ({rank, imageKey, title, explain}) => {
    return (
        <View style={{
            flexDirection : 'column',
            gap : verticalScale(8),
            marginTop : verticalScale(35), 
            marginHorizontal : scale(16) }}>
            {/* 순위 표시 */}
            <View style={styles.rankingCircle}>
                <Text style={styles.rainkingText}>TOP {rank}</Text> 
            </View>

            {/* 텍스트 */}
            <View>
                <Text style={styles.titleText}>{title}</Text>
                <Text style={styles.explainText}>{explain}</Text>
            </View>

            <Image
                source={imageMap[imageKey]}
                style={{
                    width: scale(370),
                    height : scale(500),
                    backgroundColor: GRAY.LIGHT,
                    alignSelf : 'center'
                }}
                resizeMode="stretch"
            />
           
        </View>
    );
};

const styles = StyleSheet.create({
    rankingCircle : {
        width : scale(44),
        height : scale(44),
        borderRadius : scale(44) * 0.5,
        backgroundColor : PRIMARY.DEFAULT,
        alignItems : 'center',
        justifyContent : 'center'
    },  
    rainkingText : {
        fontSize : moderateScale(12),
        fontWeight : '600',
        color : WHITE,
    },
    titleText : {
        fontSize : moderateScale(20),
        fontWeight : '600',
        color : BLACK,
        lineHeight : moderateScale(20) * 1.6
    },
    explainText : {
        marginTop : verticalScale(8),
        lineHeight : verticalScale(22),
        fontSize : moderateScale(14),
        fontWeight : '400',
        color : BLACK,
    },
});

export default CurationDetailCard;