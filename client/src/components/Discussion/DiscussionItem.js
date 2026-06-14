//독서토론 리스트 아이템
import { View, StyleSheet, Text, Image } from "react-native";
import PropTypes from "prop-types";
import { GRAY, WHITE, BLACK, PRIMARY } from "../../colors";
import Chips from "../Common/Chips";
import PeopleIcon from "../../../assets/icons/people.svg";
import BubbleIcon from "../../../assets/icons/bubble.svg";
import { useScale } from "../../hooks/useScale";

const DiscussionItem = ({
    discussionName, //토론 이름
    joinPeople, //참여 인원
    commentNumber, //댓글수
    coverUri, //커버 사진
    bookTitle, //book -> 책 제목
    author, //book -> 책 저자
    scope, //범위
}) => {

    const { scale, verticalScale, moderateScale } = useScale();

    const scopeWording = scope==="all" ? "누구나 참여" : "읽은 사람만 참여";

    return (
        <View>
            <Image
                source={{ uri: coverUri }}
                resizeMode="cover"
                style={{
                    width: scale(177),
                    height: verticalScale(235)
                }}
            />
            {/* 참여범위 */}
            <View style={{marginVertical : 7}}>
            <Chips
                keyword={scopeWording}
                styles={{
                    container : {
                        borderWidth : 0,
                        backgroundColor : "#EBF9FF",

                    },
                    keyword :  {
                        color : PRIMARY.DEFAULT,
                        paddingVertical : 5,
                        paddingHorizontal : 8,
                        fontWeight : '500'
                    },
                }}
            />
            </View>

            {/* 토론 제목 */}
            <View style={{width : scale(177), marginBottom : 7}}>
            <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
                fontSize : moderateScale(14),
                fontWeight : '600',
                width:  scale(177)
            }}
            >{discussionName}</Text>
            </View>

            <View style={{marginBottom : 7}}>
            <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
                fontSize : moderateScale(12),
                color : GRAY.DARK,
                fontWeight : '600',
                width: scale(177)
            }}
            >{bookTitle} | {author}</Text>
            </View>


            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <PeopleIcon />
                  
                    <Text style={{
                        color : PRIMARY.DEFAULT,
                        fontSize : moderateScale(12),
                        paddingLeft : 5,
                        fontWeight : '600'
                    }}>{joinPeople}명</Text>
                    
                </View>
                <View style={{ marginLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                    <BubbleIcon />
                    <Text
                    style={{
                        color : PRIMARY.DEFAULT,
                        fontSize : moderateScale(12),
                        paddingLeft : 5,
                        fontWeight : '600'
                    }}
                    >{commentNumber}개</Text>
                </View>
            </View>
        </View>
    );


};

DiscussionItem.propTypes = {
    discussionName: PropTypes.string, //토론 이름
    joinPeople: PropTypes.number, //참여 인원
    commentNumber: PropTypes.number, //댓글수
    coverUri: PropTypes.string, //커버 사진
    bookTitle: PropTypes.string, //book -> 책 제목
    author: PropTypes.string, //book -> 책 저자
    scope: PropTypes.string, //범위
};


const styles = StyleSheet.create({
    overlay: {
        flex: 1,

    },
    topContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 12,
        paddingHorizontal: 10,
    },
    peopleCount: {
        color: WHITE,
        fontSize: 20,
        fontWeight: '600'
    },
    bottomContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-start',
        paddingBottom: 15,
        paddingLeft: 10,
    },
    // book type 스타일
    gatheringNameBook: {
        color: WHITE,
        fontWeight: '700',
        fontSize: 20
    },
    bookInfo: {
        color: "#D9D8D0",
        marginTop: 5
    },
    // time type 스타일  
    timeText: {
        color: WHITE,
        fontWeight: '600',
        fontSize: 38
    },
    gatheringNameTime: {
        color: WHITE,
        fontWeight: '600',
        marginTop: 5,
        fontSize: 16
    },
    // subject type 스타일
    gatheringNameSubject: {
        color: WHITE,
        fontWeight: '700',
        fontSize: 20
    },
    subjectText: {
        color: "#D9D8D0",
        marginTop: 5
    },

    label: {
        backgroundColor: PRIMARY.DEFAULT,
        borderTopRightRadius: 15,
        borderBottomRightRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',

    },
    labelText: {
        fontSize: 13,
        fontWeight: '500',

    }


});
export default DiscussionItem;