//단어 활용하기 모달
import { useState, useRef, useMemo, useCallback, forwardRef, useEffect } from "react";
import { View, Text, TextInput, FlatList, ActivityIndicator, Pressable, StyleSheet, Keyboard, } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { BLACK, WHITE, GRAY } from "../../colors";
import { fontScale } from "../../fontScale";
import SearchIcon from "../../../assets/icons/magnifyingglass.svg";
import axios from "axios";
import Octicons from '@expo/vector-icons/Octicons';
import Feather from '@expo/vector-icons/Feather';
import CheckIcon from "../../../assets/icons/checkmark.svg";
import AttachBook from "../../components/Feed/AttachBook";
import EditorToolbar from "../../components/Common/EditorToolbar";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../navigations/routes";
import { useScale } from "../../hooks/useScale";

const UseWordBottomSheet = forwardRef((
    { bookTitle, bookAuthor, bookCover, visible, onClose, word, definition, idx }, ref) => {

    const navigation = useNavigation();
    const { scale, verticalScale, moderateScale } = useScale();

    const snapPoints = useMemo(() => ["85%"], []);

    const [useText, setUseText] = useState(""); // 실제 저장되는 값
    const [tempUseText, setTempUseText] = useState(""); // 입력 중 임시값

    const textInputRef = useRef(null);

    /* 바텀시트 열릴 때 TextInput 자동 포커스 */
    useEffect(() => {
        if (visible) {
            const timer = setTimeout(() => {
                textInputRef.current?.focus();
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [visible]);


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

    /* X 버튼: 입력 초기화 후 닫기 */
    const handleClose = () => {
        Keyboard.dismiss();
        setTempUseText(""); // 임시값 초기화
        setTimeout(() => {
            ref.current?.close();
            onClose?.();
        }, 80); 
    };

    /* 체크 버튼: 저장 후 닫기 */
    const handleSave = () => {
        Keyboard.dismiss();
        setUseText(tempUseText); // 실제값으로 확정
        setTempUseText(""); // 임시값 초기화
        setTimeout(() => {
            ref.current?.close();
            onClose?.();
        }, 80);
        navigation.navigate(MainRoutes.TIMER, { idx: idx }); //강제
    };

    return (
        <BottomSheet
            ref={ref}
            index={-1}
            snapPoints={snapPoints}
            enablePanDownToClose 
            onClose={onClose}
            backgroundStyle={styles.sheetBackground}
            handleIndicatorStyle={[styles.handleIndicator, {width : scale(36)}]}
            backdropComponent={renderBackdrop}
            onChange={(index) => {
                if (index === -1) Keyboard.dismiss();
            }}
            containerStyle={{ zIndex: 100, elevation: 100 }}
            stackBehavior="above" 
        >
            <BottomSheetView style={[styles.container, { paddingHorizontal: scale(16) }]}>
                {/* 상단 버튼 */}
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: scale(8)

                }}>
                    <Pressable onPress={handleClose}>
                        <Feather name="x" size={27} color={BLACK} style={{ marginLeft: 0 }} />
                    </Pressable>
                    <Pressable onPress={handleSave}>
                        <CheckIcon />
                    </Pressable>
                </View>

                {/* 단어 정보 영역 */}
                <View style={[styles.wordContainer,
                {
                    width: scale(370),
                    padding: scale(16),
                    marginTop: verticalScale(20)
                }
                ]}>
                    <View style={[styles.wordAndDefinition, {gap: verticalScale(8),}]}>
                        <Text style={[styles.wordText, {fontSize: moderateScale(20)}]}>{word}</Text>
                        <Text style={[styles.definitionText, {fontSize: moderateScale(16)}]}>{definition}</Text>
                    </View>

                    <AttachBook
                        coverUri={bookCover}
                        title={bookTitle}
                        contents={bookAuthor}
                    />

                </View>

                {/* 텍스트 영역 */}
                <TextInput
                    ref={textInputRef}
                    placeholder="단어를 활용하여 글을 작성해 볼까요?"
                    placeholderTextColor={GRAY.DEFAULT}
                    style={[styles.textArea, {
                        minHeight : verticalScale(80),
                        fontSize: moderateScale(16),
                        marginTop: verticalScale(16),
                        width: scale(370),
                        lineHeight : moderateScale(16) * 1.5,
                        letterSpacing : moderateScale(16) * (-0.02),
                    }]}
                    multiline
                    textAlignVertical="top"
                    value={tempUseText}
                    onChangeText={setTempUseText}
                    borderWidth={0}
                    scrollEnabled={false}
                />

            </BottomSheetView>
        </BottomSheet>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WHITE,
    },
    sheetBackground: {
        backgroundColor: WHITE,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        shadowColor: BLACK,
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    handleIndicator: {
        backgroundColor: GRAY.LIGHT,
        marginTop: 5,
    },
    wordContainer: {
        backgroundColor: GRAY.BRIGHT,
        borderRadius : 4,
    },
    wordAndDefinition: {
        flexDirection: 'column',
    },
    wordText: {
        fontWeight: '600',
        color: BLACK
    },
    definitionText: {
        fontWeight: '400',
        color: BLACK
    },
    textArea: {
        fontWeight: '400',
    },
});

export default UseWordBottomSheet;