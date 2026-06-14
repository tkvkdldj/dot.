//토론 댓글
//개별 댓글 하나
import { View, Text, Pressable, StyleSheet, Alert, Dimensions } from "react-native";
import AlertModal from "../Common/AlertModal"; //현재 Alert 대신에
import { useState, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { fontScale } from "../../fontScale";
import { GRAY, WHITE, BLACK } from "../../colors";
import { Swipeable } from "react-native-gesture-handler";
import Comment from "../Common/Comment";
import { useUserState } from "../../contexts/UserContext";
import { useScale } from "../../hooks/useScale";

const CommentItemDiscussion = ({ comment, onDelete, onToggleLike }) => {
    const { moderateScale } = useScale();

    const swipeableRef = useRef(null); // Swipeable 제어용 ref
    const [user] = useUserState(); //사용자 정보
    const isMyComment = comment.userIdx === user.u_idx;

    const IMAGE_SIZE = Dimensions.get('window').width * 0.1;
    const CONTENT_WIDTH = IMAGE_SIZE * 6.8;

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
                    isDiscussion={true}
                    options={comment.pick}

                />
                <Pressable
                    onPress={() => onToggleLike(comment.id, comment.liked)}
                    style={{ marginTop: IMAGE_SIZE * 0.7, flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                    <Ionicons
                        name={comment.liked ? "heart" : "heart-outline"}  // 상태 반영
                        size={24}
                        color={comment.liked ? "red" : GRAY.DARK}
                    />
                    <Text style={{ fontSize : moderateScale(15), color : GRAY.DARK}}>{comment.likes}</Text>
                </Pressable>
            </View>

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
        backgroundColor: WHITE,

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
    nickname: { fontWeight: "600", fontSize: fontScale(14) },
    time: { color: GRAY.DARK, fontSize: fontScale(12) },
    content: {
        fontSize: fontScale(14),
        marginTop: 6,
        width: "85%",
        lineHeight: fontScale(20),
        fontWeight: '300'
    },
});

export default CommentItemDiscussion;
