//댓글 전체 리스트 관리 -> 댓글 상태만 관리
import { View, ScrollView, Text, FlatList } from "react-native";
import { forwardRef, useImperativeHandle, useRef } from "react";
import CommentItem from "./CommentItem";


const CommentList = forwardRef(({ comments, onReplyPress, onToggleLike, onDelete }, ref) => {
  const listRef = useRef(null);
  const prevLenRef = useRef(comments.length);

  const renderItem = ({ item }) => (
    <CommentItem
      comment={item}
      onReplyPress={onReplyPress}
      onToggleLike={onToggleLike}
      onDelete={onDelete}
    />
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={comments}
        keyExtractor={(item, index) => item.id?.toString() ?? `comment-${index}`}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        scrollEventThrottle={16}
        nestedScrollEnabled
      />
    </View>
  );
});

export default CommentList;