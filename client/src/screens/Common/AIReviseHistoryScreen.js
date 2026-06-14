// 교정 /교열 내역
import { View, StyleSheet, Text, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { scale, verticalScale, moderateScale } from "../../scale";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";
import Feather from '@expo/vector-icons/Feather';
import { useState } from "react";

const AIReviseHistoryScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const route = useRoute();

    const { title, text, aiText } = route.params || {};

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <Text style={styles.headerTitle}>교정 / 교열 내역</Text>
                <View style={{ width: scale(25) }} />
            </View>

            {aiText !== null ?
                (<>
                    {/* 제목 */}
                    {title && (
                        <View style={{ marginTop: verticalScale(40) }}>
                            <Text style={styles.titleText}>{title}</Text>
                        </View>
                    )}

                    {/* 두 박스를 감싸는 컨테이너 */}
                    <View style={{ marginTop: verticalScale(26), position: 'relative' }}>
                        {/* 내가 쓴 글  */}
                        <View style={styles.textBox}>
                            <Text style={styles.beforeTitle}>내가 쓴 글</Text>
                            <Text style={styles.bodyText}>{text}</Text>
                        </View>

                        {/* 교정 / 교열 후 */}
                        <View style={[styles.textBox, { marginTop: verticalScale(8) }]}>
                            {/* 화살표 - 두 번째 박스 상단에 배치 */}
                            <View style={styles.circleContainer}>
                                <Feather name="chevron-down" size={scale(33)} color={BLACK} />
                            </View>
                            <Text style={styles.afterTitle}>교정 / 교열 후</Text>
                            <Text style={styles.bodyText}>{aiText}</Text>
                        </View>
                    </View>
                </>
                ) :
                (<>
                    <View style={{
                        flex: 1,
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Text style={styles.infoFirstText}>{"해당 글에 교정 / 교열 내역이 없어요."}</Text>
                        <Text style={styles.infoSecondText}>{"글 작성 시에 AI 교정 / 교열을 사용한 경우에"}</Text>
                        <Text style={styles.infoSecondText}>{"내역을 확인할 수 있어요"}</Text>
                    </View>
                </>
                )
            }

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    headerTitle: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: BLACK
    },
    titleText: {
        fontSize: moderateScale(32),
        color: BLACK,
        fontWeight: '400',
    },
    beforeTitle: {
        fontSize: moderateScale(14),
        color: GRAY.DEFAULT,
        fontWeight: '600',
        marginBottom: verticalScale(7),
    },
    afterTitle: {
        fontSize: moderateScale(14),
        color: PRIMARY.DEFAULT,
        fontWeight: '600',
        marginBottom: verticalScale(7),
    },
    bodyText: {
        fontSize: moderateScale(14),
        color: BLACK,
        fontWeight: '400',
        lineHeight: verticalScale(22),
        width: scale(328),
    },
    textBox: {
        width: scale(370),
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(24),
        flexDirection: 'column',
        backgroundColor: GRAY.BRIGHT
    },
    circleContainer: {
        position: 'absolute',
        top: -scale(20),
        left: '50%',
        transform: [
            { translateX: -scale(10) }, 
        ],
        backgroundColor: PRIMARY.DEFAULT,
        width: scale(40),
        height: scale(40),
        borderRadius: scale(20),
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },

    //교정/교열이 없을 때
    infoFirstText: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: GRAY.DEEP,
        marginBottom: verticalScale(20)
    },
    infoSecondText: {
        fontSize: moderateScale(14),
        fontWeight: '400',
        color: GRAY.DEFAULT,
        marginTop: verticalScale(7),
    }
});

export default AIReviseHistoryScreen;