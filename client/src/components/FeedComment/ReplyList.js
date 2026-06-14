//대댓글 리스트(펼치고 접을 수 있게)
import { View, FlatList } from "react-native";
import ReplyItem from "./ReplyItem";

const ReplyList = ({ replies, onReplyPress, onToggleLike, onDelete }) => {
  const renderItem = ({ item }) => (
    <ReplyItem
      reply={item}
      onReplyPress={onReplyPress}
      onToggleLike={onToggleLike}
      onDelete={onDelete}
    />
  );

  return (
    <View style={{ marginLeft: 20, marginTop: 15 }}>
      <FlatList
        data={replies}
        keyExtractor={(item, index) => item.id?.toString() ?? `comment-${index}`}
        renderItem={renderItem}
        scrollEnabled={false}
      />
    </View>
  );
};

export default ReplyList;