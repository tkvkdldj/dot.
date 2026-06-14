//게시글에서 도서 상세페이지로 이동되는 컴포넌트
import { StyleSheet, Text, View, Image, Pressable } from "react-native";
import { BLACK, WHITE, GRAY } from "../../colors";
import { fontScale } from "../../fontScale";
import PropTypes from "prop-types";
import { useScale } from "../../hooks/useScale";

const BookInfoBox = ({ title, author, publisher, coverUri }) => {
    const { scale, verticalScale } = useScale();

    return (
        <View style={{ marginBottom: 10, alignSelf: 'center' }}>
            <View style={{
                backgroundColor: GRAY.BRIGHT,
                width: scale(370),
                height: verticalScale(80),
                flexDirection: 'row',
                borderRadius: 4
            }}>
                {coverUri ? (
                    <Image
                        source={{ uri: coverUri }}
                        style={{
                            width: scale(80),
                            height: scale(80),
                            resizeMode: 'cover',
                            borderRadius: 4
                        }}
                    />
                ) : <View style={{
                    width: scale(80),
                    height: scale(80),
                    backgroundColor: GRAY.LIGHT,
                }} />}

                {/*. 글자와 아이콘 */}
                <View style={{
                    flexDirection: 'column',
                    marginTop : verticalScale(5),
                    width: scale(258), 
                }}>
                    <Text
                        style={styles.titleText}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >{title}</Text>
                    <Text
                        style={styles.contentstText}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >{author}</Text>
                </View>

            </View>
        </View >

    );
};

BookInfoBox.propTypes = {
    coverUri: PropTypes.string,
    title: PropTypes.string.isRequired,
    author: PropTypes.string,
    publisher: PropTypes.string,
};

const styles = StyleSheet.create({
    titleContainer: {
        flex: 1,
        justifyContent: 'flex-start',
    },
    titleText: {
        marginTop: 14,
        marginBottom: 2,
        paddingHorizontal: 15,
        fontSize: fontScale(16),
        fontWeight: '500',
        color: BLACK,


    },
    contentstText: {
        marginTop: 5,
        paddingHorizontal: 15,
        fontSize: fontScale(14),
        fontWeight: '300',
        color: BLACK,
    },



});

export default BookInfoBox;