// 대댓글 한 개
import { View, Text, Pressable, StyleSheet, Alert, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GRAY } from "../../colors";
import { fontScale } from "../../fontScale";
import { Swipeable } from "react-native-gesture-handler";
import { useRef, useState } from "react";
import Comment from "../Common/Comment";
import { useUserState } from "../../contexts/UserContext";
import AlertModal from "../Common/AlertModal";

const ReplyItem = ({ reply, onReplyPress, onDelete, onToggleLike }) => {
  const swipeableRef = useRef(null);
  const IMAGE_SIZE = Dimensions.get('window').width * 0.1;
  const CONTENT_WIDTH = IMAGE_SIZE * 6.8;

  const [user] = useUserState(); //사용자 정보 불러오기
  const isMyComment = reply.userIdx === user.u_idx;

  //삭제 스와이프 시 뜨는 모달
  const [modalVisible, setModalVisible] = useState(false);

  const renderRightActions = () => (
    <View style={styles.deleteBox}>
      <Text style={styles.deleteText}>삭제</Text>
    </View>
  );

  const handleDelete = () => {
    setModalVisible(true);
  };

  const commentContent = (
    <View style={styles.replyContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Comment
          profileUri={reply.profileUri}
          nickname={reply.author}
          userId={reply.userId}
          time={reply.time}
          content={reply.content}
          contentWidth={CONTENT_WIDTH}
          isDiscussion={false}
          replyId={reply.mentionTarget}
        />
        <Pressable
          onPress={() => onToggleLike(reply.id, reply.liked)}
          style={{ marginLeft: -IMAGE_SIZE, marginTop: IMAGE_SIZE * 0.7 }}>
          <Ionicons
            name={reply.liked ? "heart" : "heart-outline"}  // 상태 반영
            size={24}
            color={reply.liked ? "red" : GRAY.DARK}
          />
        </Pressable>
      </View>


      <Pressable
        style={{ marginLeft: IMAGE_SIZE * 1.6 }}
        onPress={() => onReplyPress(reply)}>
        <Text style={styles.replyBtn}>답글 달기</Text>
      </Pressable>

      <AlertModal
        visible={modalVisible} // handleDelete 발생 시
        title={"댓글 삭제"}
        message={"이 댓글을 삭제하시겠습니까?"}
        showCancelButton={true}
        onConfirm={() => {
          onDelete?.(reply.id);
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
      key={reply.id} // id 기반 key 명시 (리렌더링 확실)
      friction={2}
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      onSwipeableWillOpen={(direction) => {
        if (direction === "right") handleDelete();
      }}
      overshootRight={false}
    >
      {commentContent}
    </Swipeable>
  ) : (
    commentContent
  );
};

const styles = StyleSheet.create({
  replyContainer: {
    paddingHorizontal: 25,
    paddingBottom: 8,
    backgroundColor: GRAY.BRIGHT,
  },
  nickname: { fontWeight: "600", fontSize: fontScale(13) },
  time: { color: GRAY.DARK, fontSize: fontScale(11) },
  content: { fontSize: fontScale(13), marginTop: 6, lineHeight: fontScale(20) },

  replyBtn: {
    marginTop: 10,
    color: GRAY.DEEP,
    fontSize: fontScale(14),
    fontWeight: "400",
  },

  deleteBox: {
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "flex-end",
    width: 70,
    height: "100%",
  },
  deleteText: {
    color: "white",
    fontWeight: "600",
    fontSize: fontScale(14),
    paddingRight: 20,
  },
});

export default ReplyItem;
