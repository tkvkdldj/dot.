//댓글
import { View, StyleSheet, Text, Dimensions } from "react-native";
import PropTypes from "prop-types";
import PostHeader from "../Feed/PostHeader";
import PostTime from "../Feed/PostTime";
import { GRAY, PRIMARY } from "../../colors";
import Chips from "../Common/Chips";
import { useScale } from "../../hooks/useScale";

const Comment = ({
    profileUri,
    nickname,
    userId,
    time,
    content,
    contentWidth,
    isDiscussion,
    options,
    replyId,
}) => {
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <View style={{ paddingHorizontal: 15 }}>
            {/* 프로필 영역 */}
            <View style={{ 
                flexDirection: 'row', 
                alignItems: 'flex-end',
                marginTop: verticalScale(15), }}>
                <PostHeader
                    profileUri={profileUri}
                    nickname={nickname}
                    userId={userId}
                />
                <PostTime
                    isComment={true}
                    time={" • " + time}
                />
            </View>
            {/* 토론 - 선택지 */}
            {isDiscussion === true && (<View style={{ marginLeft: 50, marginTop: 10 }}>
                <Chips
                    keyword={options}
                />
            </View>)}

            {/* 댓글 내용 */}
            <View style={{ marginLeft: scale(50), width: contentWidth }}>
                {
                    replyId !== undefined ?
                        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                            <Text style={{
                                fontSize : moderateScale(14), fontWeight : '400', color : PRIMARY.DEFAULT, marginRight : 7
                            }}
                            >@{replyId}</Text>
                            <Text style={{
                                fontSize: moderateScale(14), marginTop: 10, lineHeight: moderateScale(20),
                                fontWeight: '400'
                            }}>
                                {content}
                            </Text>
                        </View> :
                        <Text style={{
                            fontSize: moderateScale(14), marginTop: 10, lineHeight: moderateScale(20),
                            fontWeight: '400'
                        }}>
                            {content}
                        </Text>
                }
            </View>

        </View>

    );

};

Comment.propTypes = {
    profileUri: PropTypes.string,
    nickname: PropTypes.string,
    userId: PropTypes.string,
    time: PropTypes.string,
    isDiscussion: PropTypes.bool,
    options: PropTypes.string, //토론의 경우만
    replyId : PropTypes.string, //대댓글의 경우만
};

export default Comment;