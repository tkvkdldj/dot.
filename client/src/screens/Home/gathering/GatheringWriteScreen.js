//모임 글 작성
//자유 피드 작성 화면
import { View, Text, StyleSheet, TextInput, Pressable, Keyboard, Dimensions, KeyboardAvoidingView } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MainRoutes, ContentRoutes } from "../../../navigations/routes";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState, useMemo, useEffect, useRef } from "react";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import Entypo from '@expo/vector-icons/Entypo';
import { BLACK, WHITE, GRAY } from "../../../colors";
import { fontScale } from "../../../fontScale";
import TextButton from "../../../components/Common/TextButton";
import EditorToolbar from "../../../components/Common/EditorToolbar";
import { useUserState } from "../../../contexts/UserContext";
import BookSearchBottomSheet from "../../Feed//BookSearchBottomSheet"; //책 첨부하는 바텀시트
import NavigateBook from "../../../components/Feed/NavigateBook";
import axios from "axios";
import SpellBottomSheet from "../../Common/SpellBottomSheet";
import Toast from "react-native-toast-message";

const API_BASE = '';

const GatheringWriteScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();

    const [user] = useUserState(); //사용자 정보 불러오기
    const route = useRoute();
    const { gs_id, gs_name } = route.params || {};

    //맞춤법 검사
    const spellSheetRef = useRef(null);
    const [spellBody, setSpellBody] = useState("");  // spellcheck용 bodyContent
    const [isSpellOpen, setSpellOpen] = useState(false);


    //책 삽입 중일 때는 onBlur 무시하는 플래그
    const [isBookSelecting, setBookSelecting] = useState(false);
    //키보드 종류 파악
    const [activeInputType, setActiveInputType] = useState(null);

    // 제목(Title) 상태 
    const [title, setTitle] = useState('');

    //BottomSheet 관련 상태
    const bookSheetRef = useRef(null);
    const [isBookSheetOpen, setBookSheetOpen] = useState(false);

    // 본문 블록 구조
    const [blocks, setBlocks] = useState([{ type: "text", value: "" }]);
    const [focusedIndex, setFocusedIndex] = useState(null);

    const [spellTargetIndex, setSpellTargetIndex] = useState(null);

    //SpellBottomSheet 적용
    const handleApplySpell = (corrected) => {
        if (spellTargetIndex === null) return;

        setBlocks(prev =>
            prev.map((b, i) =>
                i === spellTargetIndex ? { ...b, value: corrected } : b
            )
        );

        setSpellOpen(false);
        setSpellTargetIndex(null);
    };


    const handleToolbarPress = (name) => {
        if (name === "책") {
            setBookSelecting(true); // 책 첨부 중
            setActiveInputType('book');
            Keyboard.dismiss();
            setTimeout(() => {
                setBookSheetOpen(true);
                bookSheetRef.current?.expand();
            }, 150);
        }

        if (name === "맞춤법 검사") {
            if (focusedIndex === null || blocks[focusedIndex].type !== "text") {

                return;
            }

            Keyboard.dismiss();

            setSpellTargetIndex(focusedIndex);
            setSpellBody(blocks[focusedIndex].value);

            setSpellOpen(true);
            spellSheetRef.current?.expand();
        }

    };


    // 책 선택 시 삽입
    const handleSelectBook = (book) => {
        setBookSelecting(false);
        setActiveInputType('body'); // 다시 본문 모드로 복귀
        Keyboard.dismiss();
        setBlocks((prev) => {
            const newBlocks = [...prev];
            const insertIndex = focusedIndex ?? newBlocks.length;
            const currentBlock = newBlocks[focusedIndex];

            if (!currentBlock || currentBlock.type !== "text") return prev;

            // 케이스 1: 현재 TextInput이 비어 있음
            if (currentBlock.value.trim() === "") {
                newBlocks[focusedIndex] = {
                    ...currentBlock,
                    placeholderCleared: true,
                };

                // 책을 그 TextInput
                newBlocks.splice(insertIndex, 0, { type: "book", data: { ...book } });
            } else {
                // 케이스 2: 현재 TextInput에 값이 있음
                // 책을 아래에 삽입하고 새로운 TextInput 추가
                newBlocks.splice(insertIndex + 1, 0, { type: "book", data: { ...book } });
                newBlocks.splice(insertIndex + 2, 0, { type: "text", value: "" });
            }

            return newBlocks;
        });

        setBookSheetOpen(false);
    };

    // 텍스트 변경
    const handleTextChange = (index, text) => {
        setBlocks((prev) =>
            prev.map((block, i) => (i === index ? { ...block, value: text } : block))
        );
    };

    // 저장 버튼 클릭 시
    const handlePost = async () => {
        try {
            if (!title.trim()) {
                Toast.show({
                    type: "customWarning",
                    text1: "제목을 입력해야 게시할 수 있어요.",
                    position: "bottom",
                    visibilityTime: 2000,
                    bottomOffset: 65,
                });
                return;
            }

            // 1. text 블록만 모아서 plain text 생성
            const plainText = blocks
                .filter(block => block.type === "text" && block.value.trim() !== "")
                .map(block => block.value.trim())
                .join("\n");


            // 3. 안전한 blocks 필터링
            const validBlocks = blocks.filter(
                b =>
                    b &&
                    typeof b === "object" &&
                    (b.type === "text" || b.type === "book")
            );

            // 4. payload 구성
            const payload = {
                gp_u_id: user.u_idx,
                gp_title: title.trim(),
                gp_blocks: validBlocks,
                gp_plaintext: plainText,
                gp_gs_id: gs_id,
            };

            console.log("보낼 데이터:", payload);

            /*5. axios POST */
            const res = await axios.post(`${API_BASE}/gathering/post`, payload, {
                headers: { "Content-Type": "application/json" },
            });

            if (res.status === 200) {
                navigation.push('GatheringPostList', {
                    gs_id,
                    gs_name,
                });
            } else {
                console.warn("서버 응답 상태 코드:", res.status);
            }
        } catch (err) {
            console.error("게시글 등록 오류:", err.response?.data || err);
            alert("게시글 등록 중 오류가 발생했습니다.");
        }
    };

    return (
        <>
            <View style={[styles.container, { paddingTop: top, }]}>

                <View style={styles.header}>
                    <Pressable
                        onPress={() => {
                            navigation.goBack();
                        }}
                    >
                        <Feather name="x" size={27} color={BLACK} />
                    </Pressable>

                    <View style={{ flexDirection: 'column', gap: 5, alignItems: 'center' }}>
                        <Text style={{
                            fontSize: fontScale(16),
                            color: BLACK,
                            fontWeight: '600'
                        }}>모임 포스트</Text>
                        <Text style={{
                            fontSize: fontScale(14),
                            color: GRAY.DEFAULT
                        }}>{gs_name}</Text>
                    </View>

                    <Pressable
                        onPress={() => {
                            handlePost();
                        }}
                    >
                        <CheckIcon />
                    </Pressable>
                </View>



                {/* 제목 작성 */}
                <View style={{
                    borderBottomWidth: 4,
                    borderColor: GRAY.LIGHT,
                    paddingHorizontal: 10,
                    marginHorizontal: 20,
                    marginBottom: 12,
                }}>
                    <TextInput
                        placeholder="제목"
                        placeholderTextColor={GRAY.DEFAULT}
                        style={{ fontSize: fontScale(20), fontWeight: '400', paddingVertical: 15 }}
                        value={title} 
                        onChangeText={setTitle} 
                        maxLength={30} 
                        /* 툴바 숨김용 */
                        onFocus={() => setActiveInputType('title')}
                        onBlur={() => setActiveInputType(null)}
                    />
                </View>

                {/* 본문 작성 */}
                <View style={{ flex: 1 }}>
                    {blocks.map((block, index) => {
                        if (block.type === "text") {
                            const showPlaceholder =
                                index === 0 && !block.placeholderCleared && block.value === "";

                            return (
                                <TextInput
                                    key={`text-${index}`}
                                    placeholder={
                                        showPlaceholder ? "재밌는 이야기를 출발해 볼까요?" : undefined
                                    }
                                    placeholderTextColor={GRAY.DEFAULT}
                                    value={block.value}
                                    onChangeText={(text) => handleTextChange(index, text)}
                                    multiline
                                    lineBreakStrategyIOS="hangul-word"
                                    style={{ marginHorizontal: 25, marginBottom: 10, fontSize: fontScale(15) }}
                                    onFocus={() => {
                                        setActiveInputType('body');
                                        setTimeout(() => setFocusedIndex(index), 120);
                                    }}
                                    onBlur={() => {
                                        if (activeInputType === 'body' && !isBookSelecting) {
                                            setFocusedIndex(null);
                                            setActiveInputType(null);
                                        }
                                    }}
                                />
                            );
                        } else if (block.type === "book") {
                            return (
                                <View key={`book-${index}`} style={{ marginHorizontal: 20 }}>
                                    <Pressable>
                                        <NavigateBook
                                            title={block.data.title}
                                            author={block.data.author}
                                            publisher={block.data.publisher}
                                            coverUri={block.data.cover}
                                            onDelete={() => {
                                                setBlocks((prev) => prev.filter((_, i) => i !== index));
                                            }}
                                        />
                                    </Pressable>
                                </View>
                            );
                        }
                    })}
                </View>

                {/* 책 첨부 바텀시트 */}
                <BookSearchBottomSheet
                    ref={bookSheetRef}
                    visible={isBookSheetOpen}
                    onClose={() => setBookSheetOpen(false)}
                    onSelectBook={handleSelectBook}
                    setActiveInputType={setActiveInputType}
                />
            </View>

            {/* 하단 고정 툴바 */}
            <KeyboardAvoidingView
                behavior="padding"
                keyboardVerticalOffset={0}
                style={styles.toolbarContainer}
                pointerEvents="box-none"
            >
                {activeInputType === 'body' ? (
                    <EditorToolbar
                        enabled={["책", "맞춤법 검사"]}
                        onToolbarPress={handleToolbarPress}
                    />
                ) : activeInputType === 'title' ? (
                    <EditorToolbar
                        enabled={[]} // 제목에선 툴바 내용 비워둠
                        onToolbarPress={() => { }}
                    />
                ) : (
                    <EditorToolbar
                        enabled={["책", "맞춤법 검사"]}
                        onToolbarPress={handleToolbarPress}
                    />
                )}
            </KeyboardAvoidingView>

            <SpellBottomSheet
                ref={spellSheetRef}
                visible={isSpellOpen}
                bodyContent={spellBody}
                onClose={() => setSpellOpen(false)}
                onApply={handleApplySpell}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    // BottomSheet 관련 스타일
    bottomSheetBackground: {
        backgroundColor: WHITE,      
        borderTopLeftRadius: 15,      
        borderTopRightRadius: 15,
        shadowColor: BLACK,           
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    handleIndicator: {
        backgroundColor: GRAY.LIGHT,
        marginTop: 5,
        width: '10%',
        height: 5,
    },
    bottomSheetContent: {
        flex: 1,
        paddingVertical: 10,
    },
    //툴바
    toolbarContainer: {
        position: "absolute",
        bottom: 15,
        left: 0,
        right: 0,
        zIndex: 1,
        elevation: 1,
        backgroundColor: WHITE,
        borderTopWidth: 1,
        borderColor: GRAY.LIGHT,
    },

});

export default GatheringWriteScreen;