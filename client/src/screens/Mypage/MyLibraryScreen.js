//내 서재
import { View, StyleSheet, Text, FlatList, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import Ionicons from '@expo/vector-icons/Ionicons';
import { BLACK, GRAY, WHITE } from "../../colors";
import LibraryList from "../../components/Mypage/LibraryList";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { useRef, useState, useMemo, useEffect } from "react";
import Button from "../../components/Common/Button";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AlertModal from "../../components/Common/AlertModal";
import { useUserState } from "../../contexts/UserContext";
import axios from "axios";

const MyLibraryScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();
    const [user] = useUserState();

    const [bookList, setBookList] = useState([]);

    //모달
    const [modalVisible, setModalVisible] = useState(false);

    //편집 모달
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['12%'], []);

    // 편집 모드 상태 추가
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedBooks, setSelectedBooks] = useState([]); // 선택된 책 ID 배열

    // 전체 선택 여부 확인
    const isAllSelected = selectedBooks.length === bookList.length;

    useEffect(() => {
        const fetchLibrary = async () => {
            try {
                const res = await axios.get(
                    `주소/profile/library/${user.u_idx}`
                );
                setBookList(res.data);
            } catch (err) {
                console.error("내 서재 조회 실패:", err.response?.data || err);
            }
        };

        if (user?.u_idx) {
            fetchLibrary();
        }
    }, [user?.u_idx]);


    // 편집 모드 토글
    const toggleEditMode = () => {
        if (isEditMode) {
            // 편집 모드 종료
            setIsEditMode(false);
            setSelectedBooks([]);
            sheetRef.current?.close();
        } else {
            // 편집 모드 시작
            setIsEditMode(true);
            sheetRef.current?.expand();
        }
    };

    // 전체 선택/해제 토글
    const toggleSelectAll = () => {
        if (isAllSelected) {
            // 전체 해제
            setSelectedBooks([]);
        } else {
            // 전체 선택
            setSelectedBooks(bookList.map(book => book.id));
        }
    };

    // 책 선택/해제 토글
    const toggleBookSelection = (bookId) => {
        setSelectedBooks(prev => {
            if (prev.includes(bookId)) {
                return prev.filter(id => id !== bookId);
            } else {
                return [...prev, bookId];
            }
        });
    };

    // 전체 공개 처리
    const handlePublicAll = () => {
        // 작업 완료 후 편집 모드 종료
        setIsEditMode(false);
        setSelectedBooks([]);
        sheetRef.current?.close();
    };

    // 삭제 처리
    const handleDelete = () => {
        // 작업 완료 후 편집 모드 종료
        setIsEditMode(false);
        setSelectedBooks([]);
        sheetRef.current?.close();
    };


    return (
        <View style={[styles.container, {
            paddingHorizontal: scale(15),
            paddingTop: top,
            paddingBottom: bottom
        }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <Pressable
                    onPress={() => {
                        setModalVisible(true);
                    }}                >
                    <Ionicons
                        name={isEditMode ? "checkmark" : "pencil-outline"}
                        size={24}
                        color={BLACK}
                    />
                </Pressable>
            </View>
            {/* 텍스트 */}
            <View style={{ marginTop: verticalScale(30) }}>
                <Text style={{
                    fontSize: moderateScale(20),
                    fontWeight: '600',
                    marginBottom: verticalScale(15)
                }}>내 서재</Text>

                {/* 편집 모드일 때만 전체 선택 표시 */}
                {isEditMode === true ? (
                    <Pressable
                        onPress={toggleSelectAll}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                    >
                        <MaterialCommunityIcons
                            name={isAllSelected ? "checkbox-marked" : "checkbox-blank-outline"}
                            size={scale(20)}
                            color={isAllSelected ? GRAY.DEFAULT : GRAY.DEFAULT}
                        />
                        <Text style={{
                            fontSize: moderateScale(15),
                            fontWeight: '500',
                            color: GRAY.DEFAULT,
                            marginLeft: scale(5)
                        }}>전체 선택</Text>
                    </Pressable>
                ) :
                    (
                        <View
                            style={{
                                height: scale(10)
                            }}
                        />
                    )
                }
            </View>

            {/* 리스트 */}
            <View style={{ marginTop: verticalScale(10) }}>
                <FlatList
                    data={bookList}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <LibraryList
                            bookTitle={item.title}
                            bookAuthor={item.author}
                            bookPublisher={item.publisher}
                            coverUri={item.coverUri}
                            isEditMode={isEditMode}
                            isSelected={selectedBooks.includes(item.id)}
                            onToggleSelect={() => toggleBookSelection(item.id)}
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingBottom : bottom + scale(50),
                    }}
                    bounces={false}
                />
            </View>

            {/* 모달 */}
            <BottomSheet
                ref={sheetRef}
                index={-1}
                snapPoints={snapPoints}
                handleComponent={null}
                enablePanDownToClose={false}
                backgroundStyle={styles.bottomSheetBackground}
            >
                <BottomSheetView style={{ paddingVertical: scale(16), alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', gap: scale(16) }}>
                        <Button
                            title={"전체 공개"}
                            onPress={handlePublicAll}
                            disabled={selectedBooks.length === 0}
                            styles={{
                                container: {
                                    width: scale(181),
                                }
                            }}
                        />
                        <Button
                            title={"삭제"}
                            onPress={handleDelete}
                            disabled={selectedBooks.length === 0}
                            styles={{
                                container: {
                                    width: scale(181),
                                }
                            }}
                        />
                    </View>
                </BottomSheetView>
            </BottomSheet>

            {/* 모달 */}
            <AlertModal
                visible={modalVisible}
                title={"알림"}
                message={"해당 기능은 본 전시에서\n지원되지 않습니다."}
                autoClose={true}
                autoCloseDuration={1500}
                onConfirm={() => {
                    setModalVisible(false);
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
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
});

export default MyLibraryScreen;