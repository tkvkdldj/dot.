//토론 댓글 바텀시트
//댓글 다는 바텀 시트 -> 바텀 시트 제어권은 부모 컴포넌트에게 있음
import { TextInput, View, Pressable, Text, Keyboard } from "react-native";
import { useState, forwardRef, useImperativeHandle, useRef } from "react";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { GRAY, PRIMARY, BLACK } from "../../colors";
import { useScale } from "../../hooks/useScale";


const CommentInputSheetDiscussion = forwardRef(({ onSubmit }, ref) => {
  const { moderateScale } = useScale();

  const [text, setText] = useState("");

  //외부에서 ref로 사용하기 위함
  useImperativeHandle(ref, () => ({
    reset: () => setText(""),
    focus: () => inputRef.current?.focus() 
  }));

  const handleSubmit = () => {
    if (!text.trim()) return;
    onSubmit(text);
    setText("");
  };

  return (
    <BottomSheet
      index={1}
      snapPoints={["15%"]}
      handleComponent={null}
      enablePanDownToClose={false}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backgroundStyle={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      }}
    >
      <BottomSheetView style={{ flex : 1, padding: 16 }}>
          <TextInput
            placeholder={"토론에 참여해보세요!"}
            placeholderTextColor={GRAY.DEEP}
            value={text}
            onChangeText={setText}
            style={{
              borderRadius: 3,
              paddingHorizontal: 8,
              paddingVertical: 10,
              backgroundColor: GRAY.BRIGHT,
              fontSize: moderateScale(14),
            }}
            onSubmitEditing={() => {
              Keyboard.dismiss(); // 키보드 먼저 닫고
              setTimeout(() => handleSubmit(), 100); // 약간의 지연
            }}
            returnKeyType="done"
          />

      </BottomSheetView>
    </BottomSheet>
  );
});

export default CommentInputSheetDiscussion;