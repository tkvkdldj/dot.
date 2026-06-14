//독서토론 퀴즈
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import { Dimensions } from "react-native";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../../colors";
import Button from "../../../components/Common/Button";
import AlertModal from "../../../components/Common/AlertModal";
import axios from "axios";
import { useScale } from "../../../hooks/useScale";


const DiscussQuizScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const { scale, verticalScale, moderateScale } = useScale()

    const route = useRoute();

    const HEIGHT = Dimensions.get('window').height * 0.08;
    const WIDTH = Dimensions.get('window').width * 0.92;

    const { id } = route.params || {};

    // 퀴즈 데이터 상태
    const [quizData, setQuizData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`주소/discussion/quiz/${id}`);
                setQuizData(res.data);
                
            } catch (err) {
                console.error("퀴즈 불러오기 실패:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [id]);


    // 선택된 옵션 상태
    const [selectedOption, setSelectedOption] = useState(null);

    // 옵션 선택 처리 (단순히 선택 상태만 변경)
    const handleOptionPress = (option, index) => {
        setSelectedOption(index);
    };

    //모달
    const [modalVisible, setModalVisible] = useState(false);
    const [modalData, setModalData] = useState({});


    //정답 확인하기 버튼 클릭시 모달
    const checkAnswer = () => {
        if (selectedOption !== null) {
            const selectedOptionData = sortedOptions[selectedOption];
            const isCorrect = selectedOptionData.is_correct === 1;

            setModalData({
                title: isCorrect ? '정답이에요!' : '오답이에요!',
                message: isCorrect ? '토론에 참여하여\n즐거운 시간을 보내세요' : '아쉬운 결과네요.\n책을 읽고 다시 도전해보세요.',
                confirmText: isCorrect ? '토론 참여' : '구경하기',
                isCorrect: isCorrect
            });
        }

        setModalVisible(true);
    };

    if (loading) return <Text>로딩 중...</Text>;
    if (!quizData) return <Text>퀴즈를 불러올 수 없습니다.</Text>;

    const sortedOptions = quizData.options.sort((a, b) => a.dq_order - b.dq_order);

    return (
        <View style={[styles.container, { paddingTop: top }]}>
            {/* 고정된 헤더 */}
            <View style={styles.header}>
                <BackButton />
            </View>

            <View style={styles.quizContainer}>
                <Text style={styles.quizQuestion}>{quizData.quiz}</Text>

                {/* options */}
                <View style={{ marginTop: 30, flexDirection: 'column', gap: 10, }}>
                    {sortedOptions.map((option, index) => {
                        const isSelected = selectedOption === index;

                        // 선택된 경우에만 다른 배경색 (정답 여부와 상관없이)
                        const backgroundColor = isSelected ? PRIMARY.DEFAULT : GRAY.BRIGHT;

                        return (
                            <Pressable
                                key={index}
                                style={[
                                    styles.optionBox,
                                    {
                                        height: HEIGHT,
                                        width: WIDTH,
                                        backgroundColor: backgroundColor,
                                        borderRadius: 4,
                                    }
                                ]}
                                onPress={() => handleOptionPress(option, index)}
                            >
                                <Text style={{
                                    fontSize: 22,
                                    marginLeft: 15,
                                    fontWeight: isSelected ? '600' : '300'
                                }}>
                                    {option.dq_questions}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>
            <View style={styles.stickyWrap}>
                <Button
                    title={"토론 구경하기"}
                    styles={{
                        container: { 
                            width: scale(181), 
                            borderWidth: 1, 
                            borderColor: GRAY.DARK, 
                            marginBottom: bottom, },
                    }}
                    bgColor={WHITE}
                    textColor={GRAY.DARK}
                    pressedBgColor={WHITE}
                    onPress={() => {
                        navigation.navigate(MainRoutes.DISCUSSION_STACK, {
                            screen: 'DiscussResult',
                            params: { id : id, quiz: 'no' } //구경하는 사용자, 댓글 달기 불가
                        })
                    }}
                />
                <Button
                    title={"정답 확인하기"}
                    styles={{
                        container: {
                            width: scale(181), 
                            marginBottom: bottom,
                            marginLeft: scale(8),
                        }
                    }}
                    onPress={() => { checkAnswer() }}
                    disabled={selectedOption === null}
                />

            </View>

            <AlertModal
                visible={modalVisible}
                title={modalData.title}
                message={modalData.message}
                showCancelButton={true}
                confirmText={modalData.confirmText}
                cancelText="나가기"
                onConfirm={() => {
                    setModalVisible(false);

                    if (modalData.isCorrect === true) { //정답을 맞힌 경우
                        navigation.navigate(MainRoutes.DISCUSSION_STACK, { 
                            screen: 'DiscussChoose', 
                            params : { id : id }
                        });
                    }
                    else { //정답을 틀린 경우
                        navigation.navigate(MainRoutes.DISCUSSION_STACK, {
                            screen: 'DiscussResult',
                            params: { quiz: 'no' } //구경하는 사용자, 댓글 달기 불가
                        })
                    }
                }}
                onCancel={() => {
                    setModalVisible(false);
                    navigation.navigate(MainRoutes.DISCUSSION_STACK, {
                        screen : 'DiscussList',
                    });
                
                }}
            />
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    quizContainer: {
        marginTop: 30,
        alignSelf: 'center',
        width: '92%',
        alignItems: 'flex-start',
    },
    quizQuestion: {
        fontSize: 22,
        fontWeight: '300',
        textAlign: 'left',
    },
    optionBox: {
        backgroundColor: GRAY.LIGHT,
        justifyContent: 'center',
    },
    stickyWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        marginBottom: 10,
        //버튼 배열
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default DiscussQuizScreen;