//독서 모임 인원수
import { ScrollView, StyleSheet, Text, View, Pressable, TextInput, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useGathering } from '../../../contexts/GatheringContext'; //데이터 저장
import { useScale } from "../../../hooks/useScale";

const pad2 = n => String(n).padStart(2, "0");

const SetPeopleScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const currentStep = 3;

    const { form, updateForm, resetFields } = useGathering();

    // 이미지 단계 스킵 여부
    const shouldSkipImage = (f) => {
        const hasBook = !!f.bookIsbn;
        
        return hasBook;
    };

    // 컨텍스트 초기값 반영 (기본 1명)
    const initPeople = Number.isInteger(form.people) ? form.people : 1;


    //인원수 관련 변수(로컬 상태 UI편집용)
    const [count, setCount] = useState(initPeople);       // 최종값 (1~99)
    const [tempCount, setTempCount] = useState(pad2(initPeople)); // 편집용 문자열(반드시 초기값을 문자열로)
    const [editing, setEditing] = useState(false);
    const [selection, setSelection] = useState(null);

    /* 인원수 관련 함수 */
    //유효화 & 동기화
    const applyTempToFinal = () => {
        // 숫자만 남기기
        const onlyDigits = tempCount.replace(/\D/g, "");
        let current = parseInt(onlyDigits, 10);

        if (isNaN(current)) current = 1;         // 비어있으면 1
        current = Math.min(Math.max(current, 1), 99);

        setCount(current);
        setTempCount(pad2(current)); // 문자열도 두 자리로 맞춤
    };

    // ---- 증감 ----
    const handleIncrement = () => {
        applyTempToFinal();
        setCount(prev => {
            const next = Math.min(prev + 1, 99);
            setTempCount(pad2(next));
            return next;
        });
    };

    const handleDecrement = () => {
        applyTempToFinal();
        setCount(prev => {
            const next = Math.max(prev - 1, 1);
            setTempCount(pad2(next));
            return next;
        });
    };

    const renderCountField = () => {
        if (editing) {
            return (
                <TextInput
                    style={styles.countInput}
                    value={tempCount}
                    keyboardType="number-pad"
                    selection={selection}
                    onFocus={() => {
                        setSelection({ start: 0, end: tempCount.length });
                    }}
                    onChangeText={(text) => {
                        // 숫자만 허용, 최대 2자리
                        const digits = text.replace(/\D/g, "").slice(0, 2);
                        setTempCount(digits);
                    }}
                    onSubmitEditing={() => {
                        applyTempToFinal();
                        setEditing(false);
                        setSelection(null);
                    }}
                    onBlur={() => {
                        applyTempToFinal();
                        setEditing(false);
                        setSelection(null);
                    }}
                    autoFocus
                    maxLength={2}
                    returnKeyType="done"
                />
            );
        }

        return (
            <Pressable
                onPress={() => {
                    applyTempToFinal();
                    setEditing(true);

                    setTimeout(() => {
                        setSelection({ start: 0, end: tempCount.length });
                    }, 0);
                }}
            >
                <Text style={styles.countDisplay}>{pad2(count)}</Text>
            </Pressable>
        );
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
                    <Text style={[styles.introMent, {fontSize : moderateScale(20), lineHeight : verticalScale(30)}]}>{'모임 인원을\n설정해 볼까요?'}</Text>
                    <Text style={[styles.step, {fontSize : moderateScale(20)}]}>Step {currentStep + 1}</Text>
                </View>

                {/* 인원수 UI */}
                <View style={styles.steppers}>
                    <Pressable style={styles.rectButton} onPress={handleDecrement}>
                        <Text style={styles.rectButtonText}>−</Text>
                    </Pressable>

                    <View style={styles.countBox}>
                        {renderCountField()}
                    </View>

                    <Pressable style={styles.rectButton} onPress={handleIncrement}>
                        <Text style={styles.rectButtonText}>+</Text>
                    </Pressable>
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
                        onPress={() => {
                            console.log(`설정된 인원: ${count}명`);
                            updateForm({ people: count });
                            resetFields(['keyword']);
                            navigation.navigate(
                                MainRoutes.GATHERING_STACK, { screen: 'GatheringKeyword' }
                            );
                        }}
                        styles={{
                            container: { width: '80%' }
                        }}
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

    //인원수
    steppers: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 50,
        paddingVertical: 170, //화면 스케일 계산해서 사용해야함
    },
    rectButton: {
        width: 50,
        height: 48,
        backgroundColor: GRAY.BRIGHT,
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center",
    },
    rectButtonText: { fontSize: 36, fontWeight: "300", marginTop: -4 },

    countBox: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 8,
    },
    countDisplay: {
        fontSize: 72,
        fontWeight: "400",
        textAlign: "center",
        width: 120,         
    },

    countInput: {
        fontSize: 72,
        fontWeight: "400",
        textAlign: "center",
        width: 120,
        borderBottomWidth: 1,
        borderColor: GRAY.LIGHT,
    },

});

export default SetPeopleScreen;