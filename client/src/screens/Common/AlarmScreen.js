//알림 스크린
//리스트형 
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import { GRAY, PRIMARY, BLACK } from "../../colors";

const AlarmScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
            </View>

             {/* ------- 리스트 -------- */}
            <View style={{
                marginTop: verticalScale(30),
                flexDirection: 'row'
            }}>
                <View
                    style={{
                        width: scale(40),
                        height: scale(40),
                        borderRadius: scale(40) * 0.5,
                        backgroundColor: GRAY.LIGHT,
                        marginRight: scale(16),
                    }}
                />

                <View style={{
                    flexDirection: 'column',
                    gap: verticalScale(8),
                     width : scale(314),
                    paddingBottom : verticalScale(16),
                    borderBottomColor: GRAY.LIGHT,
                    borderBottomWidth: 1,
                }}>
                    {/* 알림 텍스트 */}
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                    }}>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: PRIMARY.DEFAULT,
                        }}>은하수</Text>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: BLACK,
                            marginLeft: scale(4),
                        }}>
                            님이 회원님을 팔로우합니다.
                        </Text>
                    </View>

                    {/* 시간 텍스트 */}
                    <Text style={{
                        fontSize: moderateScale(12),
                        fontWeight: '400',
                        color: GRAY.DEFAULT,
                    }}>3시간 전</Text>
                </View>

            </View>

            {/* ------- 리스트 -------- */}
            <View style={{
                marginTop : verticalScale(16),
                flexDirection: 'row'
            }}>
                <View
                    style={{
                        width: scale(40),
                        height: scale(40),
                        borderRadius: scale(40) * 0.5,
                        backgroundColor: GRAY.LIGHT,
                        marginRight: scale(16),
                    }}
                />

                <View style={{
                    flexDirection: 'column',
                    gap: verticalScale(8),
                     width : scale(314),
                    paddingBottom : verticalScale(16),
                    borderBottomColor: GRAY.LIGHT,
                    borderBottomWidth: 1,
                }}>
                    {/* 알림 텍스트 */}
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: PRIMARY.DEFAULT,
                        }}>냥</Text>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: BLACK,
                            marginLeft: scale(4),
                        }}>
                            님이
                        </Text>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: PRIMARY.DEFAULT,
                            marginLeft: scale(4),
                        }}>대온실 수리 보고서 읽기 모임</Text>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: BLACK,
                        }}>
                            에 가입했습니다.
                        </Text>
                    </View>

                    {/* 시간 텍스트 */}
                    <Text style={{
                        fontSize: moderateScale(12),
                        fontWeight: '400',
                        color: GRAY.DEFAULT,
                    }}>3시간 전</Text>
                </View>

            </View>

             {/* ------- 리스트 -------- */}
            <View style={{
                marginTop : verticalScale(16),
                flexDirection: 'row'
            }}>
                <View
                    style={{
                        width: scale(40),
                        height: scale(40),
                        borderRadius: scale(40) * 0.5,
                        backgroundColor: GRAY.LIGHT,
                        marginRight: scale(16),
                    }}
                />

                <View style={{
                    flexDirection: 'column',
                    gap: verticalScale(8),
                    width : scale(314),
                    paddingBottom : verticalScale(16),
                    borderBottomColor: GRAY.LIGHT,
                    borderBottomWidth: 1,
                }}>
                    {/* 알림 텍스트 */}
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: PRIMARY.DEFAULT,
                        }}>cori</Text>
                        <Text style={{
                            fontSize: moderateScale(14),
                            fontWeight: '600',
                            color: BLACK,
                            marginLeft: scale(4),
                        }}>
                            님이 회원님의 릴레이에 참여했습니다.
                        </Text>
                    </View>

                    {/* 시간 텍스트 */}
                    <Text style={{
                        fontSize: moderateScale(12),
                        fontWeight: '400',
                        color: GRAY.DEFAULT,
                    }}>3시간 전</Text>
                </View>

            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
});

export default AlarmScreen;
