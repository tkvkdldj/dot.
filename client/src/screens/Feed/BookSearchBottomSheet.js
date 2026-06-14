// 책 첨부용 BottomSheet
import { useState, useRef, useMemo, useCallback, forwardRef } from "react";
import { View, Text, TextInput, FlatList, ActivityIndicator, Pressable, StyleSheet, Keyboard, } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { BLACK, WHITE, GRAY } from "../../colors";
import { useScale } from "../../hooks/useScale";
import SearchIcon from "../../../assets/icons/magnifyingglass.svg";
import axios from "axios";
import Octicons from '@expo/vector-icons/Octicons';
import Feather from '@expo/vector-icons/Feather';
import TranscriptBook from "../../components/Home/TranscriptBook";


const API_BASE = ""; //주소

const BookSearchBottomSheet = forwardRef(({ visible, onClose, onSelectBook, setActiveInputType }, ref) => {
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [query, setQuery] = useState("");
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);

    const snapPoints = useMemo(() => ["92%"], []);

    const renderBackdrop = useCallback(
        (props) => (
            <BottomSheetBackdrop
                {...props}
                pressBehavior="close"
                appearsOnIndex={0}
                disappearsOnIndex={-1}
            />
        ),
        []
    );

    const handleSearch = async () => {
        if (!query.trim()) return;
        Keyboard.dismiss();
        setLoading(true);
        setError(null);
        setSearched(true);
        try {
            const res = await axios.get(`${API_BASE}/books/search`, { params: { q: query } });
            if (res.data?.ok) setBooks(res.data.data || []);
            else setBooks([]);
        } catch (e) {
            setError("검색 중 오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (book) => {
        const selectedBook = {
            isbn13: book.isbn13,
            title: book.title,
            author: book.author,
            publisher: book.publisher,
            cover: book.cover,
        };
        onSelectBook?.(selectedBook); // 부모 콜백 호출
        ref?.current?.close();        // 시트 닫기
        setBooks([]);                 // 내부 데이터 초기화
        setQuery("");
        setSearched(false);
    };

    return (

        <BottomSheet
            ref={ref}
            index={-1}
            snapPoints={snapPoints}
            enablePanDownToClose
            onClose={onClose}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={styles.handleIndicator}
            backdropComponent={renderBackdrop}
            onChange={(index) => {
                if (index === -1) Keyboard.dismiss();
            }}
            containerStyle={{ zIndex: 100, elevation: 100 }}
            stackBehavior="above"
        >
            <BottomSheetView style={styles.container}>
                {/* 검색 입력창 */}
                <View style={{flexDirection : 'row', alignItems : 'center', justifyContent : 'center'}}>
                    <Pressable
                        onPress={() => {
                            setQuery("");
                            setBooks([]);        // 결과 초기화
                            setError(null);      // 에러도 초기화
                            setSearched(false);  // 검색 상태 리셋
                        }}
                    >
                        <Feather name="x" size={27} color={BLACK} style={{ marginLeft: 0 }} />
                    </Pressable>
                    <View style={[styles.searchBar]}>
                        <TextInput
                            style={[styles.input, {fontSize: moderateScale(16)}]}
                            placeholder="검색어를 입력해 주세요"
                            value={query}
                            onChangeText={setQuery}
                            onSubmitEditing={handleSearch}
                            placeholderTextColor={GRAY.DARK}
                            returnKeyType="search"
                            onFocus={() => setActiveInputType('book')}   // 부모 상태 갱신
                            onBlur={() => setActiveInputType(null)}       // 복귀
                        />

                        <SearchIcon width={20} height={20} fill={GRAY.DARK} />
                    </View>
                </View>
                {/* 결과 영역 */}
                {error && <Text style={styles.errorText}>{error}</Text>}

                <FlatList
                    data={books}
                    keyExtractor={(item) => String(item.isbn13)}
                    renderItem={({ item }) => (
                        <TranscriptBook
                            coverUri={item.cover}
                            bookTitle={item.title}
                            bookAuthor={item.author}
                            onPress={() => {
                                handleSelect(item);
                            }}
                        />
                    )}
                    numColumns={3}
                    columnWrapperStyle={{ justifyContent: "flex-start", gap: 5, marginBottom: 15 }}
                    contentContainerStyle={{
                        marginTop: 20,
                        paddingHorizontal: 20, //강제
                        paddingBottom: bottom
                    }}
                    showsVerticalScrollIndicator={false}
                    // 페이징 없음: onEndReached 제거
                    ListEmptyComponent={
                        !searched
                            ? null // 아직 검색 안 했으면 아무것도 안 보여줌
                            : loading
                                ? <ActivityIndicator style={{ marginTop: 32 }} />
                                : <Text style={{ textAlign: "center", marginTop: 32, color: GRAY.DARK }}>
                                    검색 결과가 없습니다.
                                </Text>
                    }
                    bounces={false}
                />

            </BottomSheetView>
        </BottomSheet>

    );
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: WHITE },
    sheetBackground: {
        backgroundColor: WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        shadowColor: BLACK,
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    handleIndicator: { backgroundColor: GRAY.LIGHT, marginTop: 5 },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: GRAY.BRIGHT,
        borderRadius: 8,
        marginLeft: 5,
        paddingHorizontal: 10,
        width: '85%'
    },
    input: {
        flex: 1,
        marginLeft: 6,
        paddingVertical: 12,
    },
    bookItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderColor: "#eee",
    },
    errorText: { textAlign: "center", color: "red", marginTop: 20 },
    emptyText: { textAlign: "center", color: GRAY.DARK, marginTop: 20 },
});

export default BookSearchBottomSheet;