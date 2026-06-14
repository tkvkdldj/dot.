//독서토론 개설 완료
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ContentRoutes, MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'

const DiscussCompleteScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom}]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            <View style={styles.content}>

                {/* 인트로 멘트 */}
                <View style={styles.introBox}>
                    <Text style={styles.introMent}>{'토론 개설 완료!\n활발한 독서 생활을 응원해요'}</Text>
                </View>
            </View>

            {/* 다음 버튼 */}
            {/* 하단 고정 버튼 (절대배치) */}
            <View
                style={[
                    styles.stickyButtonWrap,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
                pointerEvents="box-none">
                <View style={styles.buttonContainer}>
                    <Button
                        title="개설 토론 보러가기"
                        onPress={() => {
                            navigation.navigate(
                                MainRoutes.DISCUSSION_STACK, { screen: 'DiscussList' }
                            );
                        }}
                        styles={{
                            container: { width: '100%' }
                        }}
                    />
                </View>
                <Button
                    title="홈으로"
                    onPress={() => {
                        navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.MAIN_HOME,
                        });
                    }}
                    styles={{
                        container: { width: '100%', borderWidth: 1, borderColor : GRAY.LIGHT },
                    }}
                    bgColor={WHITE}
                    textColor={BLACK}
                    pressedBgColor={WHITE}
                />
            </View>

        </View>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    stepBarContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginVertical: 20,
        gap: 5,
    },
    stepDot: {
        width: 40,      
        height: 2,     
        borderRadius: 2,
        backgroundColor: GRAY.LIGHT,
    },
    stepDotActive: {
        backgroundColor: BLACK,
    },
    introBox: {
        flexDirection: 'row',       
        alignItems: 'center',       
        justifyContent: 'space-between',
        marginBottom: 20,
        marginTop: 20
    },
    introMent: {
        fontWeight: '300',
        fontSize: 22,
        lineHeight: 35,
    },
    step: {
        color: PRIMARY.LIGHT,
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 30,
    },

    //다음 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 20,      
        right: 20,
        bottom: 0, 
    },

    buttonContainer: {
        marginBottom: 10,
    },
});

export default DiscussCompleteScreen;