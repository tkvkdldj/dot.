//댓글 다는 바텀 시트 -> 바텀 시트 제어권은 부모 컴포넌트에게 있음
import { TextInput, View, Pressable, Text, Keyboard } from "react-native";
import { useState, forwardRef, useImperativeHandle, useRef } from "react";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { GRAY, PRIMARY, BLACK } from "../../colors";
import { useScale } from "../../hooks/useScale";
import Feather from '@expo/vector-icons/Feather';


const CommentInputSheet = forwardRef(({ onSubmit, onReset }, ref) => {
  const { moderateScale } = useScale();

  const [mode, setMode] = useState("normal"); // normal | reply
  const [target, setTarget] = useState(null);
  const [text, setText] = useState("");
  const inputRef = useRef(null); // 포커스용

  useImperativeHandle(ref, () => ({
    /* reply 모드로 전환 */
    setReplyMode: (comment) => {
      setMode("reply");
      setTarget(comment);
      //포커스를 자연스럽게 주기 위해 약간의 delay
      setTimeout(() => inputRef.current?.focus(), 100);
    },
    /* 모드 리셋 */
    resetMode: () => {
      setMode("normal");
      setTarget(null);
      setText("");
    },
    focusInput: () => {
      inputRef.current?.focus(); // 필요 시 외부에서 직접 포커스 가능
    },
  }));

  const handleSubmit = () => {
    if (!text.trim()) return;
    onSubmit(text, mode === "reply" ? target?.id : null);
    setText("");
    setMode("normal");
    setTarget(null);
  };

  return (
    <BottomSheet
      index={1}
      snapPoints={["10%"]}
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
        {mode === "reply" && target && (
          <View style={{
            paddingHorizontal: 7,
            borderRadius: 3,
            paddingVertical: 12,
            backgroundColor: GRAY.LIGHT,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{
                fontSize: moderateScale(14),
                color: GRAY.DEEP,
                fontWeight: "500"
              }}>
                @{target.userId}
              </Text>
              <Text style={{
                fontSize: moderateScale(14),
                marginLeft: 5,
                color: GRAY.DEEP,
                fontWeight: "300"
              }}>
                님에게 답글 작성하기
              </Text>
            </View>
            <Pressable onPress={onReset}>
              <Feather name="x" size={17} color={GRAY.DEEP} />
            </Pressable>
          </View>
        )}

        {/* 대댓글과 원댓글 입력창 분리 */}
        {mode === "reply" ?
          <View style={{
            paddingHorizontal: 7,
            backgroundColor: GRAY.BRIGHT,
            borderRadius: 3,
            flexDirection: 'row',
            alignItems: 'center'
          }}>
            <Text style={{
              fontSize: moderateScale(14),
              color: PRIMARY.DEFAULT,
              fontWeight: "400",
            }}>
              @{target.userId}
            </Text>
            <TextInput
              ref={inputRef} // ref 연결
              placeholder={"내용을 입력해 주세요."}
              placeholderTextColor={GRAY.DEEP}
              value={text}
              onChangeText={setText}
              style={{
                borderRadius: 3,
                paddingHorizontal: 8,
                paddingVertical: 10,
                fontSize: moderateScale(14),
              }}
              onSubmitEditing={() => {
                Keyboard.dismiss(); // 키보드 먼저 닫고
                setTimeout(() => handleSubmit(), 100); // 약간의 지연
              }}
              returnKeyType="done"
            />
          </View>
          :

          <TextInput
            ref={inputRef} //일반 댓글 입력창에도 ref 연결
            placeholder={"댓글을 작성해 주세요."}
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
            //multiline
            onSubmitEditing={() => {
              Keyboard.dismiss();
              setTimeout(() => handleSubmit(), 100);
            }}
            returnKeyType="done"
          />

        }

      </BottomSheetView>
    </BottomSheet>
  );
});

export default CommentInputSheet;