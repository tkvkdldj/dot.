//퀴즈 선택 화면
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView } from "react-native";
import BackButton from "../../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { scale, verticalScale, moderateScale } from "../../../scale";
import { useState, useEffect, useMemo, useRef } from "react";
import { GRAY, PRIMARY, WHITE, BLACK } from "../../../colors";
import Button from "../../../components/Common/Button";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import Feather from '@expo/vector-icons/Feather';
import { MainRoutes, ContentRoutes } from "../../../navigations/routes";

const QuizData = {
    options: [
        {
            id: 1,
            data: "바람이 너무 세서\n모자가 머리에서 벗겨졌다.",
            isCorrect: true
        },
        {
            id: 2,
            data: "바람이 너무 세서\n모자가 머리에서 벗어졌다.",
            isCorrect: false,
        }
    ],
    explanation: "'바람'이라는 외부의 강력한 힘에 의해 모자가 떨어져 나갔으므로 '벗겨지다'가 맞습니다.",
};

const QuizChooseScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    //사용자가 선택한 선택지 저장
    const [selectedOption, setSelectedOption] = useState(null);

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['50%'], []);

    // Backdrop 렌더링 함수 추가
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0}
            disappearsOnIndex={-1}
        />
    );

    const renderTabContents = () => {
        // 사용자가 선택한 옵션 찾기
        const selectedOptionData = QuizData.options.find(opt => opt.id === selectedOption);
        const isCorrect = selectedOptionData?.isCorrect || false;

        return (
            <View style={{
                flex: 1,
                paddingHorizontal: scale(15),
                justifyContent: 'space-between'
            }}>
                {/* 정답 표시 및 해설 */}
                <View>
                    {/* o/x표시 */}
                    <View style={{
                        backgroundColor: BLACK,
                        height: scale(100),
                        width: scale(100),
                        borderRadius: 5,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Feather
                            name={isCorrect ? "circle" : "x"}
                            size={scale(70)}
                            color={WHITE}
                        />
                    </View>

                    {/* 정답 여부 */}
                    <View>
                        <Text style={styles.isCorrectTitle}>
                            {isCorrect ? "정답이에요!" : "아쉽게도 오답이에요."}
                        </Text>
                        <Text style={styles.explainText}>{QuizData.explanation}</Text>
                    </View>
                </View>

                {/* 버튼 */}
                <View style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: - verticalScale(128),
                    marginHorizontal : scale(15),
                }}>
                    <Button
                        title="내일의 퀴즈로 다시 만나요!"
                        onPress={() => {
                            navigation.navigate(MainRoutes.CONTENT_TAB,
                                { screen: ContentRoutes.MAIN_HOME }
                            );
                            sheetRef.current?.close();
                        }}
                        styles={{
                            container: { width: '100%' }
                        }}
                    />
                </View>


            </View>
        );
    };

    return (
        <>
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <View style={styles.backHeader}>
                    <BackButton />

                </View>

                {/* 퀴즈 질문 */}
                <View style={{ marginVertical: verticalScale(30) }}>
                    <Text style={styles.questionText}>{"Q. '벗어지다'와 '벗겨지다' 중 알맞은 말은?"}</Text>
                </View>

                {/* 선택 화면 */}
                <View>
                    {QuizData.options.map(opt => {
                        const isSelected = selectedOption === opt.id;
                        return (
                            <Pressable
                                key={opt.id}
                                onPress={() => setSelectedOption(opt.id)}
                                style={[
                                    styles.optionInput,
                                    isSelected && { backgroundColor: PRIMARY.DEFAULT }
                                ]}
                            >
                                <Text style={styles.optionText}>{opt.data}</Text>
                            </Pressable>
                        );
                    })}
                </View>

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
                        <Button
                            title="정답 확인하기"
                            onPress={() => {
                                sheetRef.current?.expand();
                            }}
                            styles={{
                                container: { width: '100%' }
                            }}
                        />
                    </View>
                </View>

            </View>
            {/* BottomSheet */}
            <BottomSheet
                ref={sheetRef}
                index={-1}
                snapPoints={snapPoints}
                enablePanDownToClose={true}
                backgroundStyle={styles.bottomSheetBackground}
                handleIndicatorStyle={styles.handleIndicator}
                backdropComponent={renderBackdrop}
            >
                <BottomSheetView style={styles.bottomSheetContent}>
                    {renderTabContents()}
                </BottomSheetView>
            </BottomSheet>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: scale(20),
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    questionText : {
        fontSize : moderateScale(24),
        fontWeight : '600',
        lineHeight : verticalScale(35),
        color: BLACK,
    },
    optionInput: {
        borderWidth: 1,
        borderRadius: 5,
        borderColor: GRAY.LIGHT,
        backgroundColor: GRAY.BRIGHT,
        height: verticalScale(159),
        borderRadius : 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: verticalScale(10),
    },
    optionText: {
        fontSize: moderateScale(22),
        fontWeight : '600',
        color: BLACK,
        textAlign : 'center'
    },
    //하단 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    // BottomSheet 관련 스타일
    bottomSheetBackground: {
        backgroundColor: WHITE,        
        borderTopLeftRadius: 4,    
        borderTopRightRadius: 4,
        shadowColor: BLACK,          
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    handleIndicator: {
        backgroundColor: GRAY.LIGHT,
        marginTop: 5,
        width: '10%',
        height: 5,
    },
    bottomSheetContent: {
        flex: 1,
        paddingVertical: 10,
    },
    //바텀시트 내부
    isCorrectTitle: {
        fontSize: moderateScale(28),
        fontWeight: '600',
        marginVertical: verticalScale(20)
    },
    explainText: {
        fontSize: moderateScale(14),
        fontWeight : '400',
        lineHeight: verticalScale(25),
    }

});

export default QuizChooseScreen;