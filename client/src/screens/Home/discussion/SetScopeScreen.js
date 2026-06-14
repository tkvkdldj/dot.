//독서토론 참여자 범위
import {
    ScrollView, StyleSheet, Text, View, Pressable,
    TextInput, KeyboardAvoidingView, Platform
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState, useEffect } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useDiscussion } from "../../../contexts/DiscussionContext"; //데이터 전역저장
import axios from "axios";
import { useUserState } from "../../../contexts/UserContext";
import { useScale } from "../../../hooks/useScale";
import SafeInputView from "../../../components/Common/SafeInputView";
import Toast from "react-native-toast-message";
import CheckIcon from "../../../../assets/icons/checkmark_white.svg";


const SetScopeScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const { form, updateForm } = useDiscussion();
    const [user] = useUserState(); //사용자 정보 불러오기

    const currentStep = 3;

    // 안전 가드: form.questions가 없으면 기본값 적용해 뷰에 사용
    const questions = form.questions ?? ["", "", ""];
    // 정답 인덱스 (없으면 null)
    const correctIndex = form.correctIndex ?? null;

    const setCorrect = (idx) => {
        updateForm({ correctIndex: idx });
    };

    const addQuestion = () => {
        if (questions.length < 5) {
            updateForm({ questions: [...questions, ""] });
        }
    };

    const handleChangeText = (text, index) => {
        const next = [...questions];
        next[index] = text;
        updateForm({ questions: next });
    };

    const removeQuestion = (index) => {
        const next = [...questions];
        next.splice(index, 1);

        let nextCorrect = correctIndex;
        if (correctIndex === index) nextCorrect = null;         // 지운 게 정답이면 해제
        else if (correctIndex > index) nextCorrect = correctIndex - 1; // 뒤쪽이면 한 칸 당김

        updateForm({ questions: next, correctIndex: nextCorrect });


    };

    // 옵션이 'all'로 바뀌면 문제영역 초기화(원치 않으면 이 useEffect 지워도 됨)
    useEffect(() => {
        if (form.scope === 'all') {
            updateForm({ quiz: "", questions: ["", "", ""] });
        }
    }, [form.scope]);


    //버튼 비활성화 조건
    const filledCount = questions.filter(v => v.trim() !== "").length;
    const canProceed =
        form.scope === 'all' ||
        (form.scope === 'readOnly' && filledCount >= 2 && correctIndex !== null);

    // 로딩 상태
    const [isLoading, setIsLoading] = useState(false);

    // 최종 전송
    const handleSubmit = async () => {
        if (!user?.u_idx) return alert('로그인이 필요합니다.');
        if (!form.bookIsbn) return alert('책을 선택해주세요.');
        if (!form.title?.trim()) return alert('제목을 입력해주세요.');
        if (!form.content?.trim()) return alert('내용을 입력해주세요.');

        const optionTexts = (form.options || []).filter(v => v.trim() !== "");
        if (optionTexts.length < 2) return alert('선택지는 최소 2개 이상 필요합니다.');

        const payload = {
            ds_u_idx: user.u_idx,
            ds_isbn: form.bookIsbn,
            ds_title: form.title,
            ds_content: form.content,
            ds_scope: form.scope, // 'readOnly' | 'all'
            ds_quiz: form.scope === 'readOnly' ? (form.quiz || null) : null,

            // 선택지: do_order 유지
            options: optionTexts.map((text, i) => ({
                do_options: text,
                do_order: i,
            })),

            // 정답/보기: readOnly일 때만
            questions:
                form.scope === 'readOnly'
                    ? questions
                        .filter(t => t.trim() !== "")
                        .map((text, i) => ({
                            dq_questions: text,
                            dq_order: i,
                            is_correct: i === correctIndex ? 1 : 0,
                        }))
                    : [],
        };

        setIsLoading(true);

        try {
            const res = await axios.post('주소/discussion/set', payload);

            //토스트 메시지
            setTimeout(() => {
                Toast.show({
                    type: 'customPoint',
                    text1: `독서 토론 개설 완료`,
                    text2: 8,
                    position: 'top',
                    visibilityTime: 2000,
                    topOffset: 65,
                });
            }, 100);

            // 성공 처리
            navigation.navigate(
                MainRoutes.DISCUSSION_STACK, { screen: 'DiscussComplete' }
            );
        } catch (e) {
            console.error(e);
            alert('개설에 실패했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <SafeInputView>
                    <View style={[styles.container, { paddingTop: top }]}>
                        <View style={styles.header}>
                            <BackButton />
                        </View>

                        <ScrollView
                            contentContainerStyle={styles.content}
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
                                <Text style={[styles.introMent, { fontSize: moderateScale(20), lineHeight : verticalScale(30) }]}>{'토론의 참여자 범위를\n설정해 주세요'}</Text>
                                <Text style={[styles.step, { fontSize: moderateScale(20) }]}>Step {currentStep + 1}</Text>
                            </View>

                            {/* 참여자 범위 선택 */}
                            <View style={{ flexDirection: 'row', gap: 7, alignSelf: 'center' }}>
                                <Pressable onPress={() => updateForm({ scope: 'all' })} style={styles.scopeChoose}>
                                    
                                    <View style={[
                                        styles.optionBox,
                                        { width: scale(173) },
                                        { height: verticalScale(100) },
                                        form.scope === 'all' ?
                                            { backgroundColor: PRIMARY.DEFAULT } :
                                            { backgroundColor: WHITE }
                                    ]}>
                                        <Text
                                            style={[
                                                styles.optionLabel,
                                                { fontSize: moderateScale(16) },
                                                form.scope === 'all' ?
                                                    { color: BLACK, fontWeight: '600' } :
                                                    { color: GRAY.DARK, fontWeight: '500' }
                                            ]}>
                                            {"누구나\n참여할 수 있어요"}
                                        </Text>
                                    </View>
                                </Pressable>

                                <Pressable onPress={() => updateForm({ scope: 'readOnly' })} style={styles.scopeChoose}>
                                    
                                    <View style={[
                                        styles.optionBox,
                                        { width: scale(173) },
                                        { height: verticalScale(100) },
                                        form.scope === 'readOnly' ?
                                            { backgroundColor: PRIMARY.DEFAULT } :
                                            { backgroundColor: WHITE }
                                    ]}>
                                        <Text style={[
                                            styles.optionLabel,
                                            { fontSize: moderateScale(16) },
                                            form.scope === 'readOnly' ?
                                                { color: BLACK, fontWeight: '600' } :
                                                { color: GRAY.DARK, fontWeight: '500' }
                                        ]}>{"퀴즈를 맞혀야\n참여할 수 있어요"}</Text>
                                    </View>
                                </Pressable>
                            </View>

                            {/* 책을 읽은 사람만 참여 가능 선택 클릭시 동적 생성 문제지 */}
                            {form.scope === 'readOnly' && (
                                <View style={{ marginTop: 50 }}>
                                    <Text style={[styles.questionTitle, {
                                        fontSize: moderateScale(14)
                                    }]}>문제</Text>
                                    <TextInput
                                        style={[styles.qusestion, {
                                            fontSize: moderateScale(14),
                                        }]}
                                        placeholder="입장 퀴즈 문제를 작성해 주세요."
                                        placeholderTextColor={GRAY.LIGHT}
                                        value={form.quiz ?? ""}
                                        onChangeText={(text) => updateForm({ quiz: text })}
                                    />
                                    {/* 선택지 */}
                                    <View style={{ marginTop: 15 }}>
                                        <Text style={[styles.questionTitle, { fontSize: moderateScale(14) }]}>선택지</Text>
                                        {questions.map((qst, index) => {
                                            const isCorrect = correctIndex === index;
                                            return (
                                                <View key={index} style={styles.qusestionRow}>
                                                    {/* 정답 토글 사각형 */}
                                                    <Pressable
                                                        onPress={() => setCorrect(index)}
                                                        hitSlop={8}
                                                        style={[
                                                            styles.answerMark,
                                                            { borderRadius : 2,
                                                                width: scale(28), 
                                                                height: scale(28) },
                                                            isCorrect ? styles.answerMarkOn : styles.answerMarkOff
                                                        ]}
                                                        accessibilityRole="button"
                                                        accessibilityState={{ selected: isCorrect }}
                                                        accessibilityLabel={`정답으로 선택 ${index + 1}번 보기`}
                                                    >
                                                       <CheckIcon
                                                       width={scale(12)}
                                                       height={scale(12)}
                                                       />
                                                    </Pressable>

                                                    <View style={{
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        width: scale(310),
                                                        borderBottomWidth: 1,
                                                        borderBottomColor: GRAY.LIGHT,
                                                    }}>
                                                        <TextInput
                                                            placeholder={"선택지 " + (index + 1)}
                                                            placeholderTextColor={GRAY.LIGHT}
                                                            style={[styles.qusestionInput]}
                                                            value={qst}
                                                            onChangeText={(text) => handleChangeText(text, index)}
                                                        />

                                                        {index >= 3 && (
                                                            <Pressable
                                                                onPress={() => removeQuestion(index)}
                                                            >
                                                                <MaterialIcons name="close" size={22} color={GRAY.DEFAULT} />
                                                            </Pressable>
                                                        )}
                                                    </View>
                                                </View>
                                            );
                                        })}

                                        {/* + 버튼: 길이 < 4 일 때만 */}
                                        {questions.length < 5 && (
                                            <Pressable
                                                style={[styles.questionPlus, {
                                                    marginTop: verticalScale(12),
                                                    width: scale(354),
                                                    height: verticalScale(56),
                                                }]}
                                                onPress={addQuestion}
                                            >
                                                <Text style={[styles.questionPlusText, { fontSize: moderateScale(16) }]}>선택지 추가</Text>
                                            </Pressable>
                                        )}
                                    </View>
                                </View>
                            )}
                        </ScrollView>
                    </View>
                </SafeInputView>
            </KeyboardAvoidingView>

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
                        onPress={handleSubmit}
                        styles={{
                            container: { width: '80%' }
                        }}
                        disabled={!form.scope || !canProceed}

                    />
                </View>
            </View>
        </>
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
        paddingBottom: 120,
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

    //선택지
    scopeChoose: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        marginTop: 7
    },
    optionBox: {
        borderWidth: 1,
        borderColor: GRAY.LIGHT,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius : 2,
    },
    optionLabel: {
        textAlign: 'center',
        lineHeight: 25,
    },

    //문제
    qusestion: {
        marginBottom: 10,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: GRAY.LIGHT,
    },
    questionTitle: {
        marginBottom: 12,
        fontWeight: '600',
        color: BLACK,
    },
    qusestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    qusestionInput: {
        flex: 1,          
        paddingLeft: 10,
        paddingVertical: 10,
    },
    questionPlus: {
        borderWidth: 1,
        borderColor: GRAY.LIGHT,
        alignItems: 'center',
        justifyContent: 'center'
    },
    questionPlusText: {
        fontWeight: '400',
        color: GRAY.DARK,
    },
    //정답 체크
    answerMark: {
        marginRight: 20,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: GRAY.LIGHT
    },
    answerMarkOff: {
        backgroundColor: WHITE,
    },
    answerMarkOn: {
        backgroundColor: BLACK, // 선택 시 컬러
    },
});

export default SetScopeScreen;