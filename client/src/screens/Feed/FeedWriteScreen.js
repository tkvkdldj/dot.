//자유 피드 작성 화면
import { View, Text, StyleSheet, TextInput, Pressable, Keyboard, Dimensions, KeyboardAvoidingView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState, useMemo, useEffect, useRef } from "react";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import CheckIcon from "../../../assets/icons/checkmark.svg";
import DownIcon from "../../../assets/icons/option_down.svg";
import Feather from '@expo/vector-icons/Feather';
import Entypo from '@expo/vector-icons/Entypo';
import { BLACK, WHITE, GRAY } from "../../colors";
import { useScale } from "../../hooks/useScale";
import TextButton from "../../components/Common/TextButton";
import EditorToolbar from "../../components/Common/EditorToolbar";
import { useUserState } from "../../contexts/UserContext";
import BookSearchBottomSheet from "./BookSearchBottomSheet"; //책 첨부하는 바텀시트
import NavigateBook from "../../components/Feed/NavigateBook";
import axios from "axios";
import SpellBottomSheet from "../Common/SpellBottomSheet";
import Toast from "react-native-toast-message";

const API_BASE = '';

const FeedWriteScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const insets = useSafeAreaInsets();
    const navigation = useNavigation();

    const [user] = useUserState(); //사용자 정보 불러오기

    //맞춤법 검사
    const spellSheetRef = useRef(null);
    const [spellBody, setSpellBody] = useState("");
    const [isSpellOpen, setSpellOpen] = useState(false);
    const [spellTargetIndex, setSpellTargetIndex] = useState(null);


    //책 삽입 중일 때는 onBlur 무시하는 플래그
    const [isBookSelecting, setBookSelecting] = useState(false);
    //키보드 종류 파악
    const [activeInputType, setActiveInputType] = useState(null);

    // 제목(Title) 상태 
    const [title, setTitle] = useState('');
    // 본문 내용(Body Content) 상태 
    const [bodyContent, setBodyContent] = useState('');

    // 말머리 BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['25%'], []);

    //말머리
    const SUBJECT = ['책 추천', '질문', '잡담', '서점 / 도서관', '기타'];

    // 각 필터의 선택된 값 관리하는 상태 추가(실제 적용)
    const [selectedSubject, setSelectedSubject] = useState('');

    // 임시 선택값 (모달 안에서만 사용)
    const [tempSelectedSubject, setTempSelectedSubject] = useState('');

    //BottomSheet 관련 상태
    const bookSheetRef = useRef(null);
    const [isBookSheetOpen, setBookSheetOpen] = useState(false);

    // 본문 블록 구조
    const [blocks, setBlocks] = useState([{ type: "text", value: "" }]);
    const [focusedIndex, setFocusedIndex] = useState(null);
    const MAX_LENGTH = 100; //본문 최대 글자수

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
        console.log(book);
        setBookSelecting(false);
        setActiveInputType('body');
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

                newBlocks.splice(insertIndex, 0, { type: "book", data: { ...book } });
            } else {
                // 케이스 2: 현재 TextInput에 값이 있음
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

    // 필터 모달 열기
    const openFilterModal = () => {
        Keyboard.dismiss();
        
        setTimeout(() => {
            // 현재 실제값을 임시값에 복사
            setTempSelectedSubject(selectedSubject);

            sheetRef.current?.expand();
        }, 200);
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSubject(selectedSubject);

        sheetRef.current?.close();
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSubject(tempSelectedSubject);
        sheetRef.current?.close();
    };

    //말머리, 공개여부 선택
    const renderTabContents = () => {
        return (
            <View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
                    <Pressable onPress={handleCancel}>
                        <Feather name="x" size={24} color={BLACK} />
                    </Pressable>
                    <Text style={{ fontSize: moderateScale(15), fontWeight: '600' }}>글 옵션</Text>
                    <Pressable onPress={handleConfirm}>
                        <CheckIcon />
                    </Pressable>
                </View>


                {/* 모달 내부 컨텐츠영역 */}
                {/* 말머리 선택 */}
                <View style={{ margin: 15 }}>
                    <Text style={{ fontSize: moderateScale(15), fontWeight: '500' }}>말머리 선택</Text>
                </View>

                <View style={[styles.form]}>
                    {SUBJECT.map((subject) => (
                        <TextButton
                            key={subject}
                            title={subject}
                            onPress={() => {
                                if (tempSelectedSubject === subject) {
                                    setTempSelectedSubject('');
                                } else {
                                    setTempSelectedSubject(subject);
                                }
                            }}
                            
                            selected={tempSelectedSubject === subject} // 선택 여부 전달
                            keywordStyle={true}
                        />
                    ))}
                </View>

            </View>

        );
    };

    // Backdrop 렌더링 함수 추가
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0}
            disappearsOnIndex={-1}
        />
    );


    // 저장 버튼 클릭 시
    const handlePost = async () => {
        try {
            if (!selectedSubject.trim()) {
                Toast.show({
                    type: "customWarning",
                    text1: "말머리를 선택해야 게시할 수 있어요.",
                    position: "bottom",
                    visibilityTime: 2000,
                    bottomOffset: 65,
                });
                return;
            }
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

            // 2. 말머리 한글 -> enum 변환 (DB용)
            const categoryMap = {
                "책 추천": "recommend",
                "질문": "question",
                "잡담": "talk",
                "서점 / 도서관": "environment",
                "기타": "etc",
            };
            const category = categoryMap[selectedSubject] || "etc";

            // 3. 안전한 blocks 필터링
            const validBlocks = blocks.filter(
                b =>
                    b &&
                    typeof b === "object" &&
                    (b.type === "text" || b.type === "book")
            );

            // 4. payload 구성
            const payload = {
                fp_u_id: user.u_idx,
                fp_category: category,
                fp_title: title.trim(),
                fp_blocks: validBlocks,
                fp_plaintext: plainText,
            };

            console.log("보낼 데이터:", payload);

            // 5. axios POST
            const res = await axios.post(`${API_BASE}/free`, payload, {
                headers: { "Content-Type": "application/json" },
            });

            if (res.status === 200) {
                navigation.goBack();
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
                        onPress={() => navigation.goBack()}
                    >
                        <Feather name="x" size={27} color={BLACK} />
                    </Pressable>
                    <Pressable
                        onPress={() => {
                            openFilterModal()
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: moderateScale(20), paddingRight: scale(13) }}>{selectedSubject || '자유 ・ 말머리'}</Text>
                            <DownIcon />
                        </View>
                    </Pressable>
                    <Pressable
                        onPress={() => { handlePost() }}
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
                        style={{ fontSize: moderateScale(20), fontWeight: '400', paddingVertical: 15 }}
                        value={title} // 상태 연결
                        onChangeText={setTitle} // 값 변경 핸들러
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
                                    style={{ marginHorizontal: 25, marginBottom: 10, fontSize: moderateScale(14) }}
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

                {/* BottomSheet */}
                <BottomSheet
                    ref={sheetRef}
                    index={-1}
                    snapPoints={snapPoints}
                    enablePanDownToClose={true}
                    backgroundStyle={styles.bottomSheetBackground}
                    handleIndicatorStyle={styles.handleIndicator}
                    backdropComponent={renderBackdrop}
                    stackBehavior="above"          
                    containerStyle={{ zIndex: 100 }}

                >
                    <BottomSheetView style={styles.bottomSheetContent}>
                        {renderTabContents()}
                    </BottomSheetView>
                </BottomSheet>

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
    //말머리
    form: {
        flexDirection: 'row',
        gap: 7,
        alignItems: 'center',
        marginLeft: 15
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

export default FeedWriteScreen;