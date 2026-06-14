//프로필 수정
import { View, StyleSheet, Text, TouchableOpacity, Pressable, Image, TextInput } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import CheckIcon from "../../../assets/icons/checkmark";
import CameraIcon from "../../../assets/icons/camera";
import { GRAY, BLACK, WHITE } from "../../colors";
import Entypo from '@expo/vector-icons/Entypo';

const ProfileUpdateScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <View style={[styles.container, { paddingHorizontal: scale(16), paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <Pressable
                    onPress={() => {

                    }}
                >
                    <CheckIcon />
                </Pressable>
            </View>

            {/* 프로필 사진 */}
            <Image
                style={{
                    width: scale(120),
                    height: scale(120),
                    borderRadius: scale(120) * 0.5,
                    backgroundColor: GRAY.LIGHT,
                    alignSelf: 'center',
                    marginTop: verticalScale(20)
                }}
            />

            {/* 텍스트 input */}
            <View>
                <Text style={{
                    fontSize: moderateScale(14),
                    fontWeight: '600',
                    color: BLACK,
                    marginBottom: verticalScale(8),
                    marginTop: verticalScale(16),
                }}>닉네임</Text>
                <TextInput
                    style={{
                        width: scale(370),
                        fontSize: moderateScale(14),
                        paddingVertical: verticalScale(8),
                        borderBottomWidth: 1,
                        borderColor: GRAY.LIGHT,
                    }}
                    placeholder="닉네임을 입력하세요"
                />

                <Text style={{
                    fontSize: moderateScale(14),
                    fontWeight: '600',
                    color: BLACK,
                    marginBottom: verticalScale(8),
                    marginTop: verticalScale(16),
                }}>아이디</Text>
                <TextInput
                    style={{
                        width: scale(370),
                        fontSize: moderateScale(14),
                        paddingVertical: verticalScale(8),
                        borderBottomWidth: 1,
                        borderColor: GRAY.LIGHT,
                    }}
                    placeholder="아이디를 입력하세요"
                />

                {/* 선호 키워드 */}
                <View style={[styles.rowContainer, {marginVertical : verticalScale(16)}]}>
                    <Text style={{
                        fontSize: moderateScale(14),
                        fontWeight: '600',
                        color: BLACK,
                    }}>선호 키워드</Text>
                    <Entypo name="chevron-thin-right" size={scale(20)} color={BLACK} />
                </View>
                
                {/* 구분선 */}
                <View
                style={{
                    height : 1,
                    backgroundColor : GRAY.LIGHT,
                }}
                />

                {/* 주간 목표 독서 시간 */}
                <View style={[styles.rowContainer, {marginVertical : verticalScale(16)}]}>
                    <Text style={{
                        fontSize: moderateScale(14),
                        fontWeight: '600',
                        color: BLACK,
                    }}>주간 목표 독서 시간</Text>
                    <Entypo name="chevron-thin-right" size={scale(20)} color={BLACK} />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
  
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    rowContainer : {
        flexDirection : 'row', 
        justifyContent : 'space-between',
        alignItems : 'center'
    },
});

export default ProfileUpdateScreen;