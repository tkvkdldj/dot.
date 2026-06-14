//독서모임 이름과 소개글
import { ScrollView, StyleSheet, Text, View, TextInput } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState, useRef } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import Input, { ReturnKeyTypes, InputTypes } from "../../../components/Common/Input";
import { useGathering } from '../../../contexts/GatheringContext'; //데이터 저장
import { useScale } from "../../../hooks/useScale";

const SetNameScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const currentStep = 2;
    const mentRef = useRef();

    const { form, updateForm, resetFields } = useGathering();

    // 이미지 단계 스킵 여부
    const shouldSkipImage = (f) => {
        const hasBook = !!f.bookIsbn;

        return hasBook;
    };

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

                {/* 단계바 UI */}
                <View style={styles.stepBarContainer}>
                    {Array.from({ length: shouldSkipImage(form) ? 5 : 6 }).map((_, idx) => {
                        const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
                        return (
                            <View
                                key={idx}
                                style={[
                                    styles.stepDot,
                                    { width: shouldSkipImage(form) ? scale(69) : scale(55) },
                                    isActive && styles.stepDotActive
                                ]}
                            />
                        );
                    })}
                </View>

                {/* 인트로 멘트 */}
                <View style={[styles.introBox]}>
                    <Text style={[styles.introMent, {
                        fontSize: moderateScale(20),
                        lineHeight : verticalScale(30)
                    }]}>{'우리 독서 모임의 이름과\n소개글을 작성해 주세요.'}</Text>
                    <Text style={[styles.step, {fontSize: moderateScale(20)}]}>Step {currentStep + 1}</Text>
                </View>

                {/* 모임 이름 설정 */}
                <View style={{ marginTop: verticalScale(15) }}>
                    <Text style={styles.discussTitle}>모임 이름을 작성해 주세요.</Text>
                    <Input
                        value={form.name}
                        inputType={InputTypes.DEFAULT}
                        showTitle={false}
                        placeholder="<바깥은 여름> 읽기"
                        returnKeyType={ReturnKeyTypes.NEXT}
                        onChangeText={(text) => updateForm({ name: text })}
                        onSubmitEditing={() => mentRef.current.focus()}
                        styles={{
                            input: {
                                fontSize: moderateScale(14)
                            },
                        }}
                    />
                </View>

                {/* 모임 소개글 설정 */}
                <View style={{ marginTop: verticalScale(20) }}>
                    <Text style={styles.discussTitle}>모임 소개를 작성해 주세요.</Text>
                    <TextInput
                        ref={mentRef}
                        style={[styles.textarea, {
                            height: verticalScale(110),
                            fontSize: moderateScale(14),
                        }]}
                        placeholder="우리 모임에 대한 이야기를 자유롭게 적어 주세요. 모임 소개라면 어떤 것이든 좋아요"
                        keyboardType='default'
                        placeholderTextColor={GRAY.LIGHT}
                        value={form.ment}
                        onChangeText={(text) => updateForm({ ment: text })}
                        multiline={true}
                        scrollEnabled={true}
                    />
                    <Text style={[styles.gatheringLimit, {
                        marginVertical: scale(10),
                        fontSize: moderateScale(12),
                    }]}>*15자 이상으로 작성해주세요</Text>
                </View>
            </ScrollView>

            {/* 다음 버튼 */}
            {/* 하단 고정 버튼 */}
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
                            console.log("제목 : ", form.name);
                            console.log("소개 : ", form.ment);
                            resetFields(['people']);
                            navigation.navigate(
                                MainRoutes.GATHERING_STACK, { screen: 'GatheringSetPeople' }
                            );
                        }}
                        styles={{
                            container: { width: '80%' }
                        }}
                        disabled={!form.name || !form.ment}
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
    },
    introMent: {
        fontWeight: '300',
    },
    step: {
        color: PRIMARY.LIGHT,
        fontWeight: '600',
        marginBottom: 30,
    },

    //다음버튼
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

    //입력조건
    gatheringLimit: {
        fontWeight: '500',
        color: PRIMARY.DEFAULT,
    },
    textarea: {
        width: '100%',
        marginTop: 10,
        color: BLACK,
        borderBottomWidth: 1,
        borderColor: GRAY.LIGHT,  
    },
});

export default SetNameScreen;