//독서토론 제목
import { ScrollView, StyleSheet, Text, View, TextInput } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useRef, useState } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useDiscussion } from "../../../contexts/DiscussionContext"; //데이터 전역저장
import Input, { ReturnKeyTypes, InputTypes } from "../../../components/Common/Input";
import { useScale } from "../../../hooks/useScale";

const SetTitleScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const { form, updateForm, resetFields } = useDiscussion();

    const mentRef = useRef();

    const currentStep = 1;

    return (

        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            <ScrollView
                contentContainerStyle={[styles.content, {paddingBottom : verticalScale(80) + bottom}]}
                bounces={false}
                keyboardShouldPersistTaps="handled">

                {/* 단계바 UI */}
                <View style={styles.stepBarContainer}>
                    {Array.from({ length: 4 }).map((_, idx) => {
                        const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
                        return (
                            <View
                                key={idx}
                                style={[
                                    styles.stepDot,
                                    { width: scale(85) },
                                    isActive && styles.stepDotActive
                                ]}
                            />
                        );
                    })}
                </View>

                {/* 인트로 멘트 */}
                <View style={[styles.introBox]}>
                    <Text style={[styles.introMent, { fontSize: moderateScale(20), lineHeight : verticalScale(30) }]}>{'토론의 제목과\n내용을 작성해 주세요'}</Text>
                    <Text style={[styles.step, { fontSize: moderateScale(20) }]}>Step {currentStep + 1}</Text>
                </View>

                {/* 토론 제목 설정  */}
                <View style={{ marginTop: verticalScale(10) }}>
                    <Text style={[styles.discussTitle, { fontSize: moderateScale(14) }]}>토론 제목</Text>
                    <Input
                        value={form.title}
                        inputType={InputTypes.DEFAULT}
                        showTitle={false}
                        placeholder="토론의 제목을 작성해주세요."
                        returnKeyType={ReturnKeyTypes.NEXT}
                        onChangeText={(text) => updateForm({ title: text })}
                        onSubmitEditing={() => mentRef.current.focus()}
                        styles={{
                            input: {
                                fontSize: moderateScale(14)
                            },
                        }}
                    />
                </View>

                {/* 토론 내용 설정 */}
                <View style={{ marginTop: verticalScale(20) }}>
                    <Text style={[styles.discussTitle, { fontSize: moderateScale(14) }]}>토론 내용</Text>
                    <TextInput
                        ref={mentRef}
                        style={[styles.textarea, {
                            minHeight: verticalScale(120),
                            fontSize: moderateScale(14),
                        }]}
                        placeholder="토론의 내용을 작성해주세요."
                        keyboardType='default'
                        placeholderTextColor={GRAY.LIGHT}
                        value={form.content}
                        onChangeText={(text) => updateForm({ content: text })}
                        multiline={true}
                        scrollEnabled={true}
                    />
                    <Text style={[styles.discussLimit, { fontSize: moderateScale(12) }]}>*15자 이상으로 작성해주세요</Text>
                </View>

            </ScrollView>
            {/* 다음 버튼 */}
            {/* 하단 고정 버튼 (절대배치) */}
            <View
                style={[
                    styles.stickyButtonWrap,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
                pointerEvents="box-none"
            >
                <View style={styles.buttonContainer}>
                    <SetUpBackButton />
                    <Button
                        title="다음"
                        onPress={() => {
                            console.log("제목:", form.title);
                            console.log("내용:", form.content);
                            resetFields(['options']);
                            navigation.navigate(
                                MainRoutes.DISCUSSION_STACK, { screen: 'DiscussOption' }
                            );

                        }}
                        styles={{
                            container: { width: '80%' }
                        }}
                        disabled={!form.title || !form.content}
                    />
                </View>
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
    },
    stepBarContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginVertical: 20,
        gap: 5,
    },
    stepDot: {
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
        marginBottom: 7,
    },
    introMent: {
        fontWeight: '300',
    },
    step: {
        color: PRIMARY.LIGHT,
        fontWeight: '600',
        marginBottom: 30,
    },

    //다음 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 20, 
        paddingTop: 20,
        // 상단 그림자 효과
        shadowColor: BLACK,
        shadowOffset: {
            width: 0,
            height: -1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },

    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    //제목 입력칸
    titleInput: {
        borderWidth: 1,
        borderColor: BLACK,
        width: '100%',
        height: 60,
        fontSize: 17,
        paddingLeft: 10,
        fontWeight: '600',
    },
    discussLimit: {
        marginVertical: 10,
        fontWeight: '500',
        color: PRIMARY.DEFAULT,
    },
    discussTitle: {
        fontWeight: '600',
        color: BLACK
    },
    textarea: {
        width: '100%',
        marginTop: 10,
        color: BLACK,
        borderBottomWidth: 1,
        borderColor: GRAY.LIGHT,
    },

});

export default SetTitleScreen;