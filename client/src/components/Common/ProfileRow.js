//프로필 이미지 리스트
import { View, StyleSheet, Text, Dimensions, Image, Pressable } from "react-native";
import { fontScale } from "../../fontScale";
import { GRAY, BLACK, WHITE } from "../../colors";
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { scale } from "../../scale";

//0명일 때 모습은 별도 분리
const ProfileRow = ({
    images = [],
    overlap,
    maxVisible,
    isRelayList = false // 독서모임인지, 릴레이인지
}) => {
    // 표시할 이미지 개수 제한
    const visibleImages = images.slice(0, maxVisible);
    const remainingCount = images.length - maxVisible;

    const IMAGE_SIZE = Dimensions.get('window').width * 0.085;

    return (
        <View style={[styles.container, { marginLeft : scale(7)}]}>

            {visibleImages.map((imageUrl, index) => (
                <View
                    key={index}
                    style={[
                        styles.imageWrapper,
                        {
                            width: scale(24), height: scale(24),
                            marginLeft: index === 0 ? 0 : -overlap,
                            zIndex: maxVisible - index, // 작은 값으로 변경 -> 바텀시트 때문
                        },
                    ]}
                >
                    <Image
                        source={{ uri: imageUrl }}
                        style={[styles.image, { width: scale(24), height: scale(24), }]}
                        resizeMode="cover"
                    />

                </View>
            ))}


            {isRelayList === true ? (
                <>
                    {images.length > 0 && (
                        <Text style={[
                            styles.moreText,
                            { marginLeft: 10, color: BLACK }
                        ]}>{images.length + "명 릴레이 중"}</Text>
                    )}
                    {images.length === 0 && (
                        <View style={{ flexDirection: 'row', alignItems : 'center' }}>
                            <View style={{
                                width: scale(24), height: scale(24),
                                borderRadius: scale(24) * 0.5,
                                backgroundColor: GRAY.BRIGHT,
                                alignItems : 'center',
                                justifyContent : 'center'
                            }}>
                                <FontAwesome6 name="user" size={scale(12)} color={BLACK} />
                            </View>
                            <Text style={[
                                styles.moreText,
                                { marginLeft: 10, color: BLACK }
                            ]}>{images.length + "명 릴레이 중"}</Text>
                        </View>
                    )}
                </>
            ) : (
                remainingCount > 0 && (
                    <View
                        style={[
                            styles.imageWrapper,
                            styles.moreContainer,
                            {
                                width: IMAGE_SIZE,
                                height: IMAGE_SIZE,
                                marginLeft: -overlap,
                            },
                        ]}
                    >
                        <Text style={styles.moreText}>・・・</Text>
                    </View>
                )
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 0,
    },
    imageWrapper: {
        borderRadius: 9999,
        overflow: 'hidden',
        backgroundColor: GRAY.LIGHT,
    },
    image: {
        borderRadius: 9999,
    },
    moreContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    moreText: {
        fontSize: fontScale(13),
        fontWeight: '500',
        color: BLACK,
    },
});


export default ProfileRow;