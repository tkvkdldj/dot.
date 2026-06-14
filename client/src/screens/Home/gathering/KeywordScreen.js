//독서모임 키워드
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import Button from '../../../components/Common/Button';
import TextButton from '../../../components/Common/TextButton';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useGathering } from "../../../contexts/GatheringContext";
import { useScale } from "../../../hooks/useScale";

const KEYWORDS = [
    '소설', '시', '에세이', '가정', '요리', '건강', '취미', '스포츠',
    '경제', '예술', '과학', '여행', '컴퓨터', '정치', '역사', '사회', 'SF', '철학'
];

// 비었는지 체크
const isNilOrEmpty = (v) =>
    v === null || v === undefined || (typeof v === "string" && v.trim() === "");

// 이미지 단계 스킵 여부
const shouldSkipImage = (f) => {
    const hasBook = !!f.bookIsbn;
    const noJenre = isNilOrEmpty(f.jenre);
    const noTime = f.timeMin === null || f.timeMin === "" || Number.isNaN(f.timeMin);
    return hasBook && noJenre && noTime;
};

const KeywordScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const currentStep = 4;

    const { form, updateForm, resetFields } = useGathering();

    // onPress에서 분기
    const goNext = () => {
        const skip = shouldSkipImage(form);
        if (skip) {
            navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringComplete' });
        } else {
            resetFields(['coverUri', 'coverFile']); // 이미지 화면 들어가기 전 커버 초기화
            navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringImage' });
        }
    };


    // form.keyword가 [""]로 시작할 수 있어서 화면에서는 빈값 제거
    const selectedKeywords = Array.isArray(form.keyword)
        ? form.keyword.filter(Boolean)
        : [];

    const toggleKeyword = (kw) => {
        const exists = selectedKeywords.includes(kw);

        //5개 제한
        if (exists) {
            // 이미 선택된 키워드면 제거
            const next = selectedKeywords.filter(k => k !== kw);
            updateForm({ keyword: next });
        } else {
            // 새로 선택하는 경우 5개 제한 체크
            if (selectedKeywords.length >= 5) {
                return;
            }
            const next = [...selectedKeywords, kw];
            updateForm({ keyword: next });
        }
     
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
                                    {width : shouldSkipImage(form) ? scale(69) : scale(55)},
                                    isActive && styles.stepDotActive
                                ]}
                            />
                        );
                    })}
                </View>

                {/* 인트로 멘트 */}
                <View style={[styles.introBox]}>
                    <Text style={[styles.introMent, { fontSize: moderateScale(20), lineHeight : verticalScale(30) }]}>{'우리 모임과 관련된 키워드를\n전부 선택해 주세요'}</Text>
                    <Text style={[styles.step, { fontSize: moderateScale(20) }]}>Step {currentStep + 1}</Text>
                </View>

                {/* 키워드 UI */}
                {/* 키워드 선택 버튼들 */}
                <View style={[styles.form, {
                    gap: scale(7),
                    rowGap: verticalScale(0),
                    width: scale(350),
                    paddingBottom: bottom
                }]}>
                    {KEYWORDS.map((kw) => (
                        <TextButton
                            key={kw}
                            title={kw}
                            onPress={() => toggleKeyword(kw)}
                            selected={selectedKeywords.includes(kw)}
                            keywordStyle={true}
                        />
                    ))}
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
                pointerEvents="box-none">
                <View style={styles.buttonContainer}>
                    <SetUpBackButton />
                    <Button
                        title="다음"
                        onPress={goNext}
                        styles={{
                            container: { width: '80%' }
                        }}
                        disabled={selectedKeywords.length === 0}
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

    //키워드
    form: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',

    },
});

export default KeywordScreen;