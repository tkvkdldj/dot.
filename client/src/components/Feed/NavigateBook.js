//게시글에서 도서 상세페이지로 이동되는 컴포넌트
import { StyleSheet, Text, View, Image, Pressable } from "react-native";
import { BLACK, WHITE, GRAY } from "../../colors";
import { useScale } from "../../hooks/useScale";
import PropTypes from "prop-types";
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../navigations/routes";


const NavigateBook = ({ title, author, publisher, coverUri, onDelete, isbn13 }) => {
    const navigation = useNavigation();
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <Pressable 
        style={{ marginVertical: verticalScale(16), alignSelf: 'center' }}
        onPress={()=>{
            if(onDelete === undefined){
                navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: isbn13 });
            } 
        }}
        >
            <View style={{
                backgroundColor: GRAY.BRIGHT,
                width: scale(370),
                height: scale(80),
                borderRadius : 4,
                flexDirection: 'row',
            }}>
                {coverUri ? (
                    <Image
                        source={{ uri: coverUri }}
                        style={{
                            width: scale(80),
                            height: '100%',
                            resizeMode: 'cover',
                            borderRadius : 4,
                        }}
                    />
                ) : <View style={{
                    width: scale(80),
                    height: '100%',
                    backgroundColor: GRAY.LIGHT,
                }} />}

                {/*. 글자와 아이콘 */}
                <View style={{
                    flexDirection: 'column',
                    marginTop:  scale(80) * 0.05,
                    width: scale(370) * 0.67,

                }}>
                    <Text
                        style={[styles.titleText, {fontSize: moderateScale(16)}]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >{title}</Text>
                    <Text
                        style={[styles.contentstText, {fontSize: moderateScale(14)}]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >{author} | {publisher}</Text>
                </View>

                <View style={{ alignSelf: 'center' }}>
                    {onDelete ? (
                        <Pressable onPress={onDelete}>
                            <Feather name="x" size={22} color={BLACK} style={{ marginLeft: -5 }}/>
                        </Pressable>
                    ) : (
                        <Entypo
                            name="chevron-thin-right"
                            size={22}
                            color={BLACK}
                            style={{ marginLeft: -5 }}
                        />
                    )}
                </View>
            </View>
        </Pressable >

    );
};

NavigateBook.propTypes = {
    coverUri: PropTypes.string,
    title: PropTypes.string.isRequired,
    author: PropTypes.string,
    publisher: PropTypes.string,
    onDelete: PropTypes.func,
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
        
        fontWeight: '500',
        color: BLACK,


    },
    contentstText: {
        marginTop: 5,
        paddingHorizontal: 15,
        fontWeight: '300',
        color: BLACK,
    },



});

export default NavigateBook;