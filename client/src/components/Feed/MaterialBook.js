//글감 책
import { StyleSheet, Text, View, Image } from "react-native";
import { BLACK, WHITE, GRAY } from "../../colors";
import { Dimensions } from 'react-native'; //반응형 대비 화면 크기
import { fontScale } from "../../fontScale";
import PropTypes from "prop-types";

const MaterialBook = ({ title, author, publisher, coverUri }) => {
    const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
    const BOX_WIDTH = screenWidth * 0.8;
    const BOX_HEIGHT = screenHeight * 0.09;

    return (
        <View style={{ marginVertical: 20, alignSelf:'center' }}>
            <View style={{
                backgroundColor: WHITE,
                width: BOX_WIDTH,
                height: BOX_HEIGHT,
                borderColor: GRAY.LIGHT,
                borderWidth: 1,
                flexDirection: 'row',
            }}>
                {coverUri ? (
                    <Image
                        source={{ uri: coverUri }}
                        style={{
                            width: BOX_WIDTH * 0.25,
                            height: BOX_HEIGHT,
                            resizeMode: 'cover'
                        }}
                        onError={() => {
                            // 실패 시 회색 박스 유지
                        }}
                    />
                ) : <View style={{
                    width: BOX_WIDTH * 0.25,
                    height: BOX_HEIGHT,
                    backgroundColor : GRAY.LIGHT,
                }} />}

                <View style={{ flexDirection: 'column', marginTop: BOX_HEIGHT * 0.05 }}>
                    <Text style={styles.titleText}>{title}</Text>
                    <Text style={styles.contentstText}>{author} | {publisher}</Text>
                </View>

            </View>
        </View>

    );
};

MaterialBook.propTypes = {
    coverUri: PropTypes.string,
    title: PropTypes.string.isRequired,
    author: PropTypes.string.isRequired,
    publisher: PropTypes.string.isRequired,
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
        fontWeight: '600',
        color: BLACK,
    },
    contentstText: {
        marginTop: 5,
        paddingHorizontal: 15,
        fontSize: fontScale(14),
        fontWeight: '400',
        color: BLACK,
    },



});

export default MaterialBook;