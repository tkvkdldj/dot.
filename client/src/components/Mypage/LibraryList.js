//내 서재 리스트
import { View, StyleSheet, Text, Pressable, Image } from "react-native";
import { GRAY, BLACK, WHITE } from "../../colors";
import { useScale } from "../../hooks/useScale";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const LibraryList = ({
    coverUri,
    bookTitle,
    bookAuthor,
    bookPublisher,
    isEditMode = false,
    isSelected = false,
    onToggleSelect,
}) => {

    const { scale, moderateScale } = useScale();

    return (
        <View>
            <Pressable
                onPress={isEditMode ? onToggleSelect : null}
                style={{ flexDirection: 'row', alignItems: 'center' }}
            >
                {/* 편집 모드일 때만 체크박스 표시 */}
                {isEditMode && (
                    <Pressable onPress={onToggleSelect} style={{ marginRight: scale(12) }}>
                        <MaterialCommunityIcons
                            name={isSelected ? "checkbox-marked" : "checkbox-blank-outline"}
                            size={scale(30)}
                            color={isSelected ? GRAY.LIGHT : GRAY.LIGHT} />
                    </Pressable>
                )}

                <Image
                    source={{ uri: coverUri }}
                    style={{
                        width: scale(60),
                        height: scale(60),
                        backgroundColor: GRAY.LIGHT,
                        marginRight: scale(16)
                    }}
                />
                {/* 텍스트 */}
                <View style={{ flexDirection: 'column', gap: 5, justifyContent: 'center' }}>
                    <Text style={{
                        fontSize: moderateScale(16),
                        fontWeight: '600',
                        color: BLACK,
                    }}>{bookTitle}</Text>
                    <Text style={{
                        fontSize: moderateScale(14),
                        fontWeight: '400',
                        color: BLACK,
                    }}>{bookAuthor} | {bookPublisher}</Text>
                </View>
            </Pressable>

            {/** 구분선 */}
            <View
                style={{
                    marginVertical: scale(16),
                    width: '100%',
                    height: 1,
                    backgroundColor: GRAY.LIGHT,
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({

});

export default LibraryList;