//100일 글쓰기 미션 완료 화면(예외)
import { StyleSheet, Text, View, TextInput } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BellIcon from "../../../assets/icons/bell.svg";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../colors";
import Button from '../../components/Common/Button';
import { useNavigation, useRoute } from "@react-navigation/native";
import { ContentRoutes, MainRoutes, FeedRoutes } from "../../navigations/routes";
import { useScale } from "../../hooks/useScale";


const HundredCompleteScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const route = useRoute();

    const { dayNo } = route.params || {};


    return (
        <View style={[styles.container, { paddingTop: top + 5, paddingBottom: bottom }]}>
            {/* 상단 영역 */}
            <View>
                <View style={styles.backHeader}>
                    <BackButton />
                    <BellIcon style={{ marginRight: 5 }} />
                </View>

                {/* 코멘트 영역 */}
                <View style={styles.wordContainer}>
                    <Text style={styles.wordStyle}>{dayNo}일차 미션 달성 완료!</Text>
                    <Text style={styles.wordStyle}>꾸준함이 실력을 향상시켜 줄 거예요</Text>
                </View>
            </View>


            {/* 버튼 영역 */}
            <View style={{ width: '100%' }}>
                <Button
                    title={"100일 글쓰기 미션 피드 보러가기"}
                    onPress={() => {
                        navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.FEED_HOME,      // 탭 레벨
                            params: {
                                screen: FeedRoutes.FEED,            // 탭 내부 스택의 최상단 스크린
                                params: { type: "100일 글쓰기" },        // 최종 전달될 params
                            },
                        });
                    }}
                    styles={{
                        container: {
                            paddingHorizontal: 0,
                        },
                        button: {
                            borderRadius: 0,
                            height: verticalScale(56),
                            justifyContent: 'center',
                            alignItems: 'center',
                            backgroundColor: BLACK
                        },
                        title: {
                            color: WHITE,
                            fontWeight: '400',
                            fontSize: moderateScale(16),
                        },

                    }}
                />
                <Button
                    title={"내 글 달력 확인하기"}
                    onPress={() => navigation.navigate(
                        MainRoutes.MISSION_STACK, { screen: 'Calendar' }
                    )}
                    styles={{
                        container: {
                            marginTop: verticalScale(8),
                            paddingHorizontal: 0,
                        },
                        button: {
                            borderRadius: 0,
                            height: verticalScale(56),
                            justifyContent: 'center',
                            alignItems: 'center',
                            backgroundColor: BLACK
                        },
                        title: {
                            color: WHITE,
                            fontWeight: '400',
                            fontSize: moderateScale(16),
                        },

                    }}
                />
                <Button
                    title={"홈으로"}
                    onPress={() => {
                        navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.MISSION_HOME,
                        });
                    }}
                    styles={{
                        container: {
                            marginTop: verticalScale(8),
                            paddingHorizontal: 0,
                        },
                        button: {
                            borderRadius: 0,
                            height: verticalScale(56),
                            justifyContent: 'center',
                            alignItems: 'center',
                            backgroundColor: WHITE,
                            borderWidth: 1,
                            borderColor: GRAY.DARK,
                        },
                        title: {
                            color: GRAY.DEEP,
                            fontWeight: '400',
                            fontSize: moderateScale(16),
                        },

                    }}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    wordContainer: {
        marginLeft: 5,
        marginTop: 20,
    },
    wordStyle: {
        marginTop: 7,
        fontSize: 22,
        fontWeight: '400',
    },
});

export default HundredCompleteScreen;