//개별 댓글 하나
import { View, Text, Pressable, StyleSheet, Alert, Dimensions } from "react-native";
import AlertModal from "../Common/AlertModal"; //현재 Alert 대신에
import { useState, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import ReplyList from "./ReplyList";
import { fontScale } from "../../fontScale";
import { GRAY, WHITE } from "../../colors";
import { Swipeable } from "react-native-gesture-handler";
import Comment from "../Common/Comment";
import { useUserState } from "../../contexts/UserContext";
import { useScale } from "../../hooks/useScale";

const CommentItem = ({ comment, onReplyPress, onDelete, onToggleLike }) => {
  const { moderateScale } = useScale();
  
  const [showReplies, setShowReplies] = useState(false);
  const swipeableRef = useRef(null); // Swipeable 제어용 ref
  const [user] = useUserState(); //사용자 정보 불러오기
  

  const isMyComment = comment.userIdx === user.u_idx;

  const IMAGE_SIZE = Dimensions.get('window').width * 0.1;
  const CONTENT_WIDTH = IMAGE_SIZE * 6.8;

  const replies = comment.replies || [];

  //삭제 스와이프 시 뜨는 모달
  const [modalVisible, setModalVisible] = useState(false);

  // 오른쪽으로 밀었을 때 보여줄 영역
  const renderRightActions = () => (
    <View style={styles.deleteBox}>
      <Text style={styles.deleteText}>삭제</Text>
    </View>
  );

  // 삭제 로직 + 취소 시 원복
  const handleDelete = () => {
    setModalVisible(true);
  };

  // Swipeable 안의 내용 부분 따로 추출
  const commentContent = (
    <View style={styles.commentContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Comment
          profileUri={comment.profileUri}
          nickname={comment.author}
          userId={comment.userId}
          time={comment.time}
          content={comment.content}
          contentWidth={CONTENT_WIDTH}
          isDiscussion={false}
        />
        <Pressable
          onPress={() => onToggleLike(comment.id, comment.liked)}
          style={{ marginLeft: 5, marginTop: IMAGE_SIZE * 0.7 }}>
          <Ionicons
            name={comment.liked ? "heart" : "heart-outline"}  // 상태 반영
            size={24}
            color={comment.liked ? "red" : GRAY.DARK}
          />
        </Pressable>
      </View>

      {/* 답글 버튼 */}
      <Pressable
        style={{ marginLeft: IMAGE_SIZE * 1.6 }}
        onPress={() => {
          onReplyPress(comment);
        }}>
        <Text style={[styles.replyBtn, {fontSize : moderateScale(14)}]}>답글 달기</Text>
      </Pressable>

      {/* 답글 보기 버튼 - showReplies가 false일 때만 표시 */}
      {replies.length > 0 && !showReplies && (
        <Pressable
          style={{ marginTop: 0, marginBottom: 10, flexDirection: 'row', alignItems: 'center', marginLeft: IMAGE_SIZE * 1.6 }}
          onPress={() => setShowReplies(true)}
        >
          <View
            style={{ marginBottom: 10, height: 1, width: IMAGE_SIZE, backgroundColor: GRAY.LIGHT }}
          />
          <Text style={[styles.toggleReplies, {fontSize : moderateScale(14)}]}>
            답글 보기
          </Text>
        </Pressable>
      )}

      {/* 대댓글 리스트 */}
      {showReplies &&
        <ReplyList replies={replies} onReplyPress={onReplyPress} onToggleLike={onToggleLike} onDelete={onDelete} />}

      {/* 답글 숨기기 버튼 - showReplies가 true일 때 ReplyList 아래에 표시 */}
      {showReplies && (
        <Pressable
          style={{ marginTop: 15, flexDirection: 'row', alignItems: 'center', marginLeft: IMAGE_SIZE * 1.6, marginBottom: 10 }}
          onPress={() => setShowReplies(false)}>
          <View
            style={{ marginBottom: 10, height: 1, width: IMAGE_SIZE, backgroundColor: GRAY.LIGHT }}
          />
          <Text style={styles.toggleReplies}>
            답글 숨기기
          </Text>
        </Pressable>
      )}

      <AlertModal
        visible={modalVisible} // handleDelete 발생 시
        title={"댓글 삭제"}
        message={"이 댓글을 삭제하시겠습니까?"}
        showCancelButton={true}
        onConfirm={() => {
          onDelete?.(comment.id);
          setModalVisible(false);
          swipeableRef.current?.close(); //스와이프 원복
        }} //확인을 눌렀을 때 실제 삭제 함수 실행
        onCancel={() => {
          setModalVisible(false);
          swipeableRef.current?.close();
        }}
      />
    </View>
  );

  return isMyComment ? (
    <Swipeable
      key={comment.id} // id 기반 key 명시 (리렌더링 확실)
      ref={swipeableRef}
      friction={2}
      renderRightActions={renderRightActions}
      onSwipeableWillOpen={(direction) => {
        if (direction === "right") handleDelete();
      }}
      overshootRight={false} // 너무 멀리 밀리지 않게 제한
    >
      {commentContent}
    </Swipeable>
  ) : (
    commentContent
  );
};

const styles = StyleSheet.create({
  commentContainer: {
    borderTopWidth: 1,
    borderColor: GRAY.LIGHT,
    backgroundColor: GRAY.BRIGHT,

  },
  deleteBox: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "flex-end",
    width: 80,
    height: "100%",
  },
  deleteText: {
    color: WHITE,
    fontWeight: "500",
    fontSize: fontScale(15),
    paddingRight: 20,
  },

  replyBtn: {
    marginTop: 10,
    color: GRAY.DEEP,
    fontWeight: "400",
    paddingBottom: 10,
  },

  toggleReplies: {
    paddingBottom: 10,
    marginLeft: 10,
    color: GRAY.DEEP,
    fontWeight: "400",
  },
});

export default CommentItem;
