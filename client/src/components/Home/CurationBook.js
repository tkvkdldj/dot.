//큐레이션
import { StyleSheet, Text, View, Image, Pressable, Dimensions } from "react-native";
import { GRAY, BLACK } from "../../colors";
import { fontScale } from '../../fontScale';
import PropTypes from "prop-types";
import { scale, moderateScale, verticalScale } from "../../scale";

const imageMap = {
    transcription1: require("../../../assets/images/transcription1.jpg"), //저녁에 서랍을 넣어두었다
    transcription2: require("../../../assets/images/transcription2.jpg"), //당근밭 걷기
    transcription3: require("../../../assets/images/transcription3.jpg"), //도넛을 나누는 기분
    transcription4: require("../../../assets/images/transcription4.jpg"), //마중도 배웅도 없이
    transcription5: require("../../../assets/images/recommend1.jpg"), //저는 많이 보고 있어요
    transcription6: require("../../../assets/images/recommend2.jpg"), //내가 아직 쓰지 않은 것
    transcription7: require("../../../assets/images/recommend3.jpg"), //여름 상설 공연
    transcription8: require("../../../assets/images/recommend4.jpg"), //크림의 무게를 재는 방법
    transcription9: require("../../../assets/images/recommend5.jpg"), //다정한 호칭
    transcription10: require("../../../assets/images/recommend6.jpg"), //첫 여름, 완주
    transcription11: require("../../../assets/images/recommend7.jpg"), //두 사람의 인터내셔널
    transcription12: require("../../../assets/images/recommend8.jpg"), //두 사람의 인터내셔널
    transcription13: require("../../../assets/images/recommend9.jpg"), //두 사람의 인터내셔널
};

/*
 - imageKey: 로컬 이미지 키 (선택)
 - coverUri: 원격 이미지 URL (선택)
 - bookTitle: 제목
 - bookAuthor: 저자
 - onPress: 카드 탭 핸들러
 */

const CurationBook = ({ imageKey, coverUri, bookAuthor, bookTitle, onPress }) => {

    const source = coverUri
        ? { uri: coverUri }
        : imageKey
            ? imageMap[imageKey]
            : null;

    return (
        <Pressable onPress={onPress} style={{ marginTop : verticalScale(10) }}>
            <View
                style={[
                    styles.coverFrame,
                ]}
            >
                {source ? (
                    <Image
                        source={source}
                        style={{ width: "100%", height: "100%" }}
                        resizeMode="cover"
                        onError={() => {
                            // 실패 시 회색 박스 유지
                        }}
                    />
                ) : null}
            </View>
            {!!bookTitle && <Text style={[styles.bookTitleText]} numberOfLines={1} ellipsizeMode="tail">{bookTitle}</Text>}
            {!!bookAuthor && <Text style={[styles.bookAuthorText]} numberOfLines={1} ellipsizeMode="tail">{bookAuthor}</Text>}
        </Pressable>
    );
};

CurationBook.propTypes = {
    imageKey: PropTypes.string,
    coverUri: PropTypes.string,
    bookAuthor: PropTypes.string,
    bookTitle: PropTypes.string.isRequired,
    onPress: PropTypes.func,
};

const styles = StyleSheet.create({
    coverFrame: {
        overflow: "hidden",
        marginBottom: 5,
        width : scale(110),
        height : scale(110),
        backgroundColor : GRAY.LIGHT,
        borderRadius : 2,
    },
    bookTitleText: {
        fontSize: fontScale(14),
        fontWeight: '600',
        color: BLACK,
        paddingVertical: 5,
        width : scale(110),
    },
    bookAuthorText: {
        addingVertical: 5,
        fontSize: fontScale(13),
        fontWeight: '400',
        color: BLACK,
        width : scale(120),
    }

});

export default CurationBook;