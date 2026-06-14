//독서토론 선택지
import { ScrollView, StyleSheet, Text, View, TextInput, 
    Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import AntDesign from '@expo/vector-icons/AntDesign';
import { useDiscussion } from "../../../contexts/DiscussionContext"; //데이터 전역저장
import { useScale } from "../../../hooks/useScale";

const SetOptionScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const { form, updateForm, resetFields } = useDiscussion();

    const currentStep = 2;

    const addOption = () => {
        if ((form.options?.length ?? 0) < 5) {
            updateForm({ options: [...(form.options ?? ["", ""]), ""] });
        }
    };

    const handleChangeText = (text, index) => {
        const next = [...(form.options ?? ["", ""])];
        next[index] = text;
        updateForm({ options: next });
    };

    const removeOption = (index) => {
        const next = [...(form.options ?? ["", ""])];
        next.splice(index, 1);
        updateForm({ options: next });
    };

    const options = form.options ?? ["", ""]; // 뷰 렌더링용 안전 가드

    //옵션 검증용
    const filledCount = options.filter(opt => opt.trim() !== "").length;
    const isValid = filledCount >= 2;

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            <ScrollView 
            contentContainerStyle={[styles.content, {paddingBottom : verticalScale(80) + bottom}]} 
            bounces={false}
            eyboardShouldPersistTaps="handled">

                {/* 단계바 UI */}
                <View style={styles.stepBarContainer}>
                    {Array.from({ length: 4 }).map((_, idx) => {
                        const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
                        return (
                            <View
                                key={idx}
                                style={[
                                    styles.stepDot,
                                    {width : scale(85)},
                                    isActive && styles.stepDotActive
                                ]}
                            />
                        );
                    })}
                </View>

                {/* 인트로 멘트 */}
                <View style={[styles.introBox]}>
                    <Text style={[styles.introMent, { fontSize : moderateScale(20), lineHeight : verticalScale(30)}]}>{'토론의 선택지를\n작성해 주세요'}</Text>
                    <Text style={[styles.step, { fontSize : moderateScale(20)}]}>Step {currentStep + 1}</Text>
                </View>

                {/* 선택지 */}
                <View style={{ marginBottom: 25 }}>
                    {options.map((opt, index) => (
                        <View key={index} style={styles.optionRow}>
                            <TextInput
                                placeholder="선택지 입력"
                                placeholderTextColor={GRAY.DARK}
                                returnKeyType="done"
                                style={[styles.optionInput, { fontSize: 17, fontWeight: '600' }]}
                                value={opt}
                                onChangeText={(text) => handleChangeText(text, index)}
                            />
                        </View>
                    ))}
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
                            resetFields(['scope','quiz','questions','correctIndex']);
                            navigation.navigate(
                                MainRoutes.DISCUSSION_STACK, { screen: 'DiscussScope' }
                            );

                        }}
                        styles={{
                            container: { width: '80%' }
                        }}
                        disabled={!isValid} 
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

    //선택지 스타일
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    optionInput: {
        borderWidth: 1,
        borderColor: GRAY.DEFAULT,
        flex: 1,          
        height: 70,
        paddingLeft: 10,
        borderRadius : 2
    },
    deleteButton: {
        marginLeft: 10,
        padding: 10,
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
    }
});

export default SetOptionScreen;