// 피드 게시물 (PostCard.js)
import { StyleSheet, View, Pressable } from "react-native";
import PropTypes from "prop-types";
import { PRIMARY } from "../../colors";
import PostHeader from "./PostHeader";
import PostContent from "./PostContent";
import PostAction from "./PostAction";
import PostTime from "./PostTime";
import PostBook from "./PostBook";
import Chips from "../Common/Chips";
import HR from "../Common/HR";
import { useScale } from "../../hooks/useScale";

const textMap = {
    recommend: '책 추천',
    question: '질문',
    talk: '잡담',
    environment : '서점 / 도서관',
    etc : '기타'
};

const textMissionMap = {
    '랜덤어휘': '랜덤 어휘 글쓰기',
    '타임어택': '타임어택 글쓰기',
    '고전문장': '고전 문장 글쓰기',
    '100일 글쓰기': '100일 글쓰기',
};

const PostCard = ({
  profileUri,
  nickname,
  userId,
  type, //미션 포스트의 경우
  jenre, //미션 포스트
  keyword, //자유 포스트
  title,
  text,
  heart,
  comment,
  hits,
  time,
  onPress,
  books,
}) => {

  const { scale, verticalScale, moderateScale } = useScale();

  return (
    
    <Pressable onPress={onPress} style={defaultstyles.container}>
      {/* 프로필, 닉네임, 해시태그 */}
      <PostHeader profileUri={profileUri} nickname={nickname} userId={userId} />

      <View
        style={{
          marginLeft: 45,
          marginTop: 10,
          flexDirection : 'row',
          alignItems : 'baseline',
          gap : scale(4),
        }}
      >
       { type && <Chips
          keyword={textMissionMap[type]}
          styles={{
            container: {
              borderWidth: 0,
              backgroundColor: "#EBF9FF",
              height : verticalScale(25),
            },
            keyword: {
              color: PRIMARY.DEFAULT,
              paddingVertical: 5,
              paddingHorizontal: 8,
              fontSize : moderateScale(12),
              fontWeight: "500",
            },
          }}
        />
        }
        { jenre && <Chips
          keyword={jenre}
          styles={{
            container: {
              borderWidth: 0,
              backgroundColor: "#EBF9FF",
              height : verticalScale(25),
            },
            keyword: {
              color: PRIMARY.DEFAULT,
              paddingVertical: 5,
              paddingHorizontal: 8,
              fontSize : moderateScale(12),
              fontWeight: "500",
            },
          }}
        />
        }
        { keyword && <Chips
          keyword={textMap[keyword]}
          styles={{
            container: {
              borderWidth: 0,
              backgroundColor: "#EBF9FF",
              height : verticalScale(25),
            },
            keyword: {
              color: PRIMARY.DEFAULT,
              paddingVertical: 5,
              paddingHorizontal: 8,
              fontSize : moderateScale(12),
              fontWeight: "500",
            },
          }}
        />}
      </View>

      {/* 제목 + 본문 */}
      <PostContent title={title} text={text} />

      {/* 첨부된 책 미리보기 */}
      {books && books.length > 0 && <PostBook books={books} />}

      {/* 좋아요/댓글/조회수 + 작성 시간 */}
      <View style={defaultstyles.ActionAndTime}>
        <PostAction
          heart={heart}
          comment={comment}
          hits={hits}
          styles={{
            container: { marginLeft: 50 },
          }}
        />
        <PostTime time={time} />
      </View>

      <HR
        styles={{
          container: { marginVertical: 15 },
          line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 1 },
        }}
      />
    </Pressable>
  );
};

PostCard.propTypes = {
  profileUri: PropTypes.string.isRequired,
  nickname: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  keyword: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  heart: PropTypes.number.isRequired,
  comment: PropTypes.number.isRequired,
  hits: PropTypes.number.isRequired,
  time: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onPress: PropTypes.func,
  books: PropTypes.arrayOf(
    PropTypes.shape({
      cover: PropTypes.string.isRequired,
      title: PropTypes.string,
      author: PropTypes.string,
      publisher: PropTypes.string,
    })
  ),
};

const defaultstyles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  ActionAndTime: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
});

export default PostCard;