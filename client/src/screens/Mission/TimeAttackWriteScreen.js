//타임어택 작성화면
import { View, Text, StyleSheet, TextInput, Pressable, Keyboard, Animated, KeyboardAvoidingView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CheckIcon from "../../../assets/icons/checkmark.svg";
import DownIcon from "../../../assets/icons/option_down.svg";
import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import HR from "../../components/Common/HR";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../colors";
import { useScale } from "../../hooks/useScale";
import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import axios from "axios";
import { useUserState } from '../../contexts/UserContext'; // 사용자 context
import Toast from "react-native-toast-message";
import TextButton from "../../components/Common/TextButton";
import EditorToolbar from "../../components/Common/EditorToolbar";
import SpellBottomSheet from "../Common/SpellBottomSheet";
import AIReviseBottomSheet from "./AIReviseBottomSheet";
import AlertModal from "../../components/Common/AlertModal";
import SpotlightOverlay from "../../components/Common/SpotlightOverlay";
import CoachmarkFooter from "../../components/Common/CoachmarkFooter";

const API_BASE = ''; //주소

const TimeAttackWriteScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();
    const route = useRoute();

    //코치마크 타겟 ref
    const timerBoxRef = useRef(null);
    const genreButtonRef = useRef(null);

    const [coachVisible, setCoachVisible] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const [spotlight, setSpotlight] = useState(null);

    // 코치마크 step 설정
    const coachSteps = [
        {
            key: 'timer',
            ref: timerBoxRef,
            type: 'rect',
            paddingX: 16,
            paddingY: 10,
            textPosition: 'bottom',
        },
        {
            key: 'genre',
            ref: genreButtonRef,
            type: 'pill',
            paddingX: 16,
            paddingY: 10,
            textPosition: 'bottom',
        },
    ];

    const moveToStep = (index) => {
        const step = coachSteps[index];
        if (!step?.ref?.current) return;

        step.ref.current.measure((fx, fy, width, height, px, py) => {
            setSpotlight({
                x: px - step.paddingX,
                y: py - step.paddingY,
                width: width + step.paddingX * 2,
                height: height + step.paddingY * 2,
                type: step.type,
            });

            setStepIndex(index);
            setCoachVisible(true);
        });
    };

    useEffect(() => {
        setTimeout(() => {
            moveToStep(0);
        }, 400);
    }, []);

    const stepOverlays = [
        // 1단계: 타이머
        (
            <View style={{
                alignItems: 'center',
                flexDirection: 'column',
                gap: verticalScale(7),
            }}>
                <Text style={[styles.descText, {
                    marginTop: verticalScale(30),
                    fontSize: moderateScale(20)
                }]}>
                    <Text style={styles.highlight}>잔여 시간</Text>과{' '}
                    <Text style={styles.highlight}>글자 수</Text>를 확인하며
                </Text>
                <Text style={[styles.descText,
                {
                    fontSize: moderateScale(20)
                }
                ]}>
                    작성해 보세요!
                </Text>
            </View>
        ),

        // 2단계: 장르 영역
        (
            <View style={{ marginTop: verticalScale(24), alignItems: 'center' }}>
                <Text style={[styles.descText, { fontSize: moderateScale(20) }]}>
                    본문을 작성한 뒤,
                </Text>
                <Text style={[styles.descText, { marginTop: verticalScale(7), fontSize: moderateScale(20) }]}>
                    <Text style={[styles.highlight]}>장르를 선택</Text>하면 글 작성 완료!
                </Text>
            </View>
        ),
    ];

    //키보드 종류 파악
    const [activeInputType, setActiveInputType] = useState(null);

    //BottomSheet 관련 상태
    const spellSheetRef = useRef(null);
    const [isSpellSheetOpen, setSpellSheetOpen] = useState(false);

    //모달
    const [modalVisible, setModalVisible] = useState(false);
    const [timeOutModalVisible, setTimeOutModalVisible] = useState(false);
    const [aiConfirmVisible, setAiConfirmVisible] = useState(false);

    const [modalData, setModalData] = useState({});
    const [timeOut, setTimeOut] = useState(false);


    // AI 교정 관련
    const aiSheetRef = useRef(null);
    const [isAiSheetOpen, setAiSheetOpen] = useState(false);

    const [aiText, setAiText] = useState('');
    const [originalTextBackup, setOriginalTextBackup] = useState('');
    const [bodyContent, setBodyContent] = useState(''); //글 저장하기 위한 변수
    const [title, setTitle] = useState(''); //제목 저장



    const { time } = route.params; //5, 10, 30, 60

    //글자수 지정 함수
    const calByte = () => {
        const t = Number(time)

        // 5분 : 200자, 10분 : 400자, 30분 : 1200자, 60분 : 2500자
        switch (t) {
            case 5: return 200;
            case 10: return 400;
            case 30: return 1200;
            case 60: return 2500;
            default: return 0;
        }
    };

    //글자수 계산
    const characterCount = bodyContent.length;
    //제한글자
    const MAX_LENGTH = calByte();

    // 타이머 관련 state
    const [remainingTime, setRemainingTime] = useState(time * 60); // 초 단위로 변환
    const totalSeconds = time * 60;

    // 남은 시간을 분:초로 계산
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;

    // 애니메이션 값
    const timeBarWidth = useRef(new Animated.Value(0)).current;
    const byteBarWidth = useRef(new Animated.Value(0)).current;

    // 타이머 시작
    useEffect(() => {
        const timer = setInterval(() => {
            setRemainingTime((prev) => {
                if (prev <= 0) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // 시간 종료 처리
    useEffect(() => {
        if (remainingTime === 0) {
            setTimeOutModalVisible(true);
        }
    }, [remainingTime]);


    // 시간 바 애니메이션
    useEffect(() => {
        const elapsedTime = totalSeconds - remainingTime;
        const percentage = (elapsedTime / totalSeconds) * 100;

        Animated.timing(timeBarWidth, {
            toValue: percentage,
            duration: 300,
            useNativeDriver: false,
        }).start();
    }, [remainingTime]);

    // 글자수 바 애니메이션
    useEffect(() => {
        const maxByte = calByte();
        const percentage = maxByte > 0 ? (characterCount / maxByte) * 100 : 0;

        Animated.timing(byteBarWidth, {
            toValue: Math.min(percentage, 100), // 100% 초과 방지
            duration: 300,
            useNativeDriver: false,
        }).start();
    }, [characterCount]);

    const timeBarWidthInterpolated = timeBarWidth.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    const byteBarWidthInterpolated = byteBarWidth.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });


    //키보드 툴바 관련 
    const [focusedBody, setFocusedBody] = useState(false);

    //장르
    const SUBJECT = ['소설', '시', '에세이 / 수필', '비평문 / 감상문', '일기', '희곡', '시나리오'];

    // 각 필터의 선택된 값 관리하는 상태 추가(실제 적용)
    const [selectedSubject, setSelectedSubject] = useState('');
    const [isPublic, setIsPublic] = useState(true); // true: 전체 공개, false: 비공개

    // 임시 선택값 (모달 안에서만 사용)
    const [tempSelectedSubject, setTempSelectedSubject] = useState('');
    const [tempIsPublic, setTempIsPublic] = useState(true); // 임시 공개여부 상태 추가

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['45%'], []);

    // 필터 모달 열기
    const openFilterModal = () => {
        Keyboard.dismiss();

        setTimeout(() => {
            // 현재 실제값을 임시값에 복사
            setTempSelectedSubject(selectedSubject);
            setTempIsPublic(isPublic); // 공개여부도 임시값에 복사
            sheetRef.current?.expand();
        }, 200);
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSubject(selectedSubject);
        setTempIsPublic(isPublic); // 공개여부도 되돌리기
        sheetRef.current?.close();
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSubject(tempSelectedSubject);
        setIsPublic(tempIsPublic); // 공개여부도 확정
        sheetRef.current?.close();
    };

    //말머리, 공개여부 선택
    const renderTabContents = () => {

        return (
            <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
                    <Pressable onPress={handleCancel}>
                        <Feather name="x" size={24} color={BLACK} />
                    </Pressable>
                    <Text style={{ fontSize: moderateScale(15), fontWeight: '600' }}>글 옵션</Text>
                    <Pressable onPress={handleConfirm}>
                        <CheckIcon />
                    </Pressable>
                </View>


                {/* 모달 내부 컨텐츠영역 */}
                {/* 말머리 선택 */}
                <View style={{ margin: 15 }}>
                    <Text style={{ fontSize: moderateScale(15), fontWeight: '500' }}>장르 선택</Text>
                </View>

                <View style={[styles.form, { width: scale(370), flexDirection: 'row', flexWrap: 'wrap', rowGap: 0 }]}>
                    {SUBJECT.map((subject) => (
                        <TextButton
                            key={subject}
                            title={subject}
                            onPress={() => {
                                // 이미 선택된 버튼을 다시 누르면 선택 해제
                                if (tempSelectedSubject === subject) {
                                    setTempSelectedSubject('');
                                } else {
                                    setTempSelectedSubject(subject);
                                }
                            }}
                            selected={tempSelectedSubject === subject} // 선택 여부 전달
                            keywordStyle={true}
                        />
                    ))}
                </View>

                {/* 게시글 공개 설정 */}
                <View style={{ margin: 15 }}>
                    <Text style={{ fontSize: moderateScale(15), fontWeight: '500' }}>게시글 공개 설정</Text>
                </View>



                <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
                    {/* 피드 공개 */}
                    <Pressable
                        onPress={() => setTempIsPublic(true)}
                        style={[styles.publicBox, {
                            borderColor: tempIsPublic === true ? BLACK : GRAY.LIGHT,
                            backgroundColor: tempIsPublic === true ? BLACK : WHITE,
                            height: verticalScale(55)
                        }]}>

                        <View style={styles.isPublicText}>
                            <Text style={{
                                marginBottom: 3,
                                fontSize: moderateScale(14),
                                color: tempIsPublic === true ? WHITE : BLACK
                            }}>{"전체 공개"}</Text>
                            <Text style={{
                                fontSize: moderateScale(12),
                                color: tempIsPublic === true ? WHITE : BLACK
                            }}>{"(피드에 게시)"}</Text>
                        </View>

                    </Pressable>


                    <Pressable
                        onPress={() => setTempIsPublic(false)}
                        style={[styles.privateBox,
                        {
                            borderColor: tempIsPublic === false ? BLACK : GRAY.LIGHT,
                            backgroundColor: tempIsPublic === false ? BLACK : WHITE,
                            height: verticalScale(55)
                        }
                        ]}>
                        <View style={styles.isPublicText}>
                            <Text style={{
                                marginBottom: 3,
                                fontSize: moderateScale(14),
                                color: tempIsPublic === false ? WHITE : BLACK
                            }}>{"비공개"}</Text>
                            <Text style={{
                                fontSize: moderateScale(12),
                                color: tempIsPublic === false ? WHITE : BLACK
                            }}>{"(나만 보기)"}</Text>
                        </View>
                    </Pressable>
                </View>
            </View>

        );
    };

    // Backdrop 렌더링 함수 추가
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0}
            disappearsOnIndex={-1}
        />
    );

    const handleToolbarPress = (name) => {
        if (name === "맞춤법 검사") {
            Keyboard.dismiss();
            setTimeout(() => {
                setSpellSheetOpen(true);
                spellSheetRef.current?.expand();
            }, 150);
            return;
        }

        if (name === "AI 교정/교열") {
            Keyboard.dismiss();

            if (!bodyContent.trim()) {
                Toast.show({
                    type: "customWarning",
                    text1: "글을 먼저 입력해주세요.",
                    position: "bottom",
                    visibilityTime: 2000,
                    bottomOffset: 65,
                });
                return;
            }
            setAiConfirmVisible(true);
        }
    };


    //포인트 토스트 메시지
    const showPointToast = () => {
        Toast.show({
            type: 'customPoint', 
            text1: `타임어택 글쓰기 작성 완료`,
            text2: 3, 
            position: 'top',
            visibilityTime: 2000,
            topOffset: 65,
        });
    };


    // 저장 버튼 클릭 시 (임시 로그)
    const onSave = async () => {
        if (!selectedSubject.trim()) {
            Toast.show({
                type: "customWarning",
                text1: "글 종류를 설정해야 게시할 수 있어요.",
                position: 'bottom',
                visibilityTime: 2000,
                bottomOffset: 65,
            });
            return;
        } else if (!title.trim()) {
            Toast.show({
                type: "customWarning",
                text1: "제목을 입력해야 게시할 수 있어요.",
                position: 'bottom',
                visibilityTime: 2000,
                bottomOffset: 65,
            });
            return;
        }

        const payload = {
            p_u_idx: user?.u_idx,
            p_type: '타임어택',
            p_jenre: selectedSubject,
            p_title: title,

            // 원본
            p_content: aiText
                ? (originalTextBackup || bodyContent)
                : bodyContent,

            // AI 교정본
            p_ai_content: aiText || null,

            // 최종본 (사용자가 수정한 결과)
            p_last_content: bodyContent,

            p_is_public: isPublic ? 1 : 0,
            p_time: time,
            p_byte: calByte(),
        };
        console.log(payload);

        try {
            
            const res = await axios.post(
                `${API_BASE}/mission-post`,
                payload,
                { timeout: 10000 }
            );

            console.log('등록 성공:', res.data);

            setTimeout(() => {
                showPointToast();
            }, 100);

            navigation.navigate(MainRoutes.MISSION_STACK, {
                screen: 'MissionComp',
                params: { type: '타임어택 글쓰기', time },
            });
        } catch (err) {
            console.error('등록 실패:', err?.response?.data || err.message);
            Toast.show({
                type: 'error',
                text1: '등록 실패',
                text2: '서버 오류 혹은 네트워크 오류',
            });
        }
    };


    return (
        <>
            <View style={[styles.container, { paddingTop: top + 5 }]}>
                <View style={styles.backHeader}>
                    <BackButton />
                    <Pressable
                        ref={genreButtonRef}
                        onPress={() => {
                            openFilterModal();
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: moderateScale(16), fontWeight: '600', paddingHorizontal: scale(5) }}>{selectedSubject || '타임어택 ・ 장르'}</Text>
                            <DownIcon />
                        </View>
                    </Pressable>
                    <Pressable onPress={onSave}>
                        <AntDesign name="check" size={22}
                            color={characterCount < calByte() ? GRAY.LIGHT : BLACK} />
                    </Pressable>
                </View>

                {/* 시간 영역 */}
                <View
                    ref={timerBoxRef}
                    style={styles.barContainer}>
                    {/* Time Bar */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Text>Time</Text>
                        <View style={{
                            width: scale(265),
                            height: 8,
                            backgroundColor: GRAY.BRIGHT,
                            overflow: 'hidden',
                        }}>
                            <Animated.View style={{
                                width: timeBarWidthInterpolated,
                                height: '100%',
                                backgroundColor: BLACK,
                            }} />
                        </View>
                        <Text>{minutes.toString().padStart(2, '0')}m {seconds.toString().padStart(2, '0')}s</Text>
                    </View>


                    {/* Byte Bar */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Text>Byte</Text>
                        <View style={{
                            width: scale(265),
                            height: 8,
                            marginLeft: 3,
                            backgroundColor: GRAY.BRIGHT,
                            overflow: 'hidden',
                        }}>
                            <Animated.View style={{
                                width: byteBarWidthInterpolated,
                                height: '100%',
                                backgroundColor: BLACK,
                            }} />
                        </View>
                        <Text>{characterCount} / {calByte() || 0}</Text>
                    </View>
                </View>



                {/* 제목 영역 */}
                <View>
                    <HR styles={{
                        line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                    }} />
                    <TextInput
                        style={{
                            fontSize: moderateScale(20),
                            paddingVertical: 18,
                            paddingLeft: 10,
                            marginTop: 5
                        }}
                        placeholder="제목을 작성해 주세요."
                        placeholderTextColor={GRAY.DARK}
                        value={title}
                        onChangeText={setTitle}
                        /* 툴바 숨김용 */
                        onFocus={() => setActiveInputType('title')}
                        onBlur={() => setActiveInputType(null)}
                    />
                </View>

                {/* 글 작성 영역 */}
                <View>
                    <HR styles={{
                        container: { marginBottom: 0 },
                        line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                    }} />
                    <TextInput
                        style={[styles.textarea, {
                            minHeight: verticalScale(160),
                            fontSize: moderateScale(16),
                            lineHeight: moderateScale(16) * 1.6,
                            letterSpacing: moderateScale(16) * (-0.02),

                        }]}
                        placeholder="자유롭게 글을 작성해 볼까요?"
                        keyboardType='default'
                        placeholderTextColor={GRAY.DARK}
                        value={bodyContent}
                        onChangeText={(text) => {
                            setBodyContent(text);
                        }}
                        multiline={true}
                        textAlignVertical="top" 
                        borderWidth={0}
                        scrollEnabled={false}
                        /* 툴바 숨김용  */
                        onFocus={() => {
                            setTimeout(() => setActiveInputType('body'), 100);
                        }}
                        onBlur={() => setActiveInputType(null)}
                    />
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
                    stackBehavior="above"          
                    containerStyle={{ zIndex: 100 }}
                >
                    <BottomSheetView style={styles.bottomSheetContent}>
                        {renderTabContents()}
                    </BottomSheetView>
                </BottomSheet>

                {/* 맞춤법 관련 바텀시트 */}
                <SpellBottomSheet
                    ref={spellSheetRef}
                    visible={isSpellSheetOpen}
                    onClose={() => setSpellSheetOpen(false)}
                    bodyContent={bodyContent}
                    onApply={(corrected) => setBodyContent(corrected)}
                />

                {/* AI 바텀시트 */}
                <AIReviseBottomSheet
                    ref={aiSheetRef}
                    visible={isAiSheetOpen}
                    bodyContent={bodyContent}
                    onClose={() => setAiSheetOpen(false)}
                    onApply={(corrected) => {
                        // 최초 AI 교정 시 원문 백업
                        if (!originalTextBackup) {
                            setOriginalTextBackup(bodyContent);
                        }

                        setAiText(corrected);
                        setBodyContent(corrected);
                    }}
                />

                {/* 타임 오버 모달 */}
                <AlertModal
                    visible={timeOutModalVisible}
                    title="시간 종료"
                    message="타임어택 시간이 종료되었습니다."
                    showCancelButton={false}
                    confirmText="확인"
                    onConfirm={() => {
                        if (timeOut === true) {  //시간이 종료된 경우
                            setTimeOutModalVisible(false);
                            navigation.navigate(MainRoutes.CONTENT_TAB, {
                                screen: ContentRoutes.MISSION_HOME,
                            });
                        }
                        else {
                            //조건을 채우지 못한 경우
                            setTimeOutModalVisible(false);
                        }
                    }}
                />

                {/* AI 모달 */}
                <AlertModal
                    visible={aiConfirmVisible}
                    title="AI 교정/교열을 사용하시겠어요?"
                    message="10p가 사용돼요."
                    showCancelButton={true}
                    confirmText="사용하기"
                    onConfirm={() => {
                        setAiConfirmVisible(false);
                        setAiSheetOpen(true);

                        setTimeout(() => {
                            aiSheetRef.current?.expand();
                        }, 150);
                    }}
                    onCancel={() => setAiConfirmVisible(false)}
                />


                {/* 하단 고정 툴바 */}
                {!coachVisible && (
                    <KeyboardAvoidingView
                        behavior="padding"
                        keyboardVerticalOffset={0}
                        style={styles.toolbarContainer}
                        pointerEvents="box-none"
                    >
                        {activeInputType === 'body' ? (
                            <EditorToolbar
                                enabled={["맞춤법 검사", "AI 교정/교열"]}
                                onToolbarPress={handleToolbarPress}
                            />
                        ) : activeInputType === 'title' ? (
                            <EditorToolbar
                                enabled={[]} // 제목에선 툴바 내용 비워둠
                                onToolbarPress={() => { }}
                            />
                        ) : (
                            <EditorToolbar
                                enabled={["맞춤법 검사", "AI 교정/교열"]}
                                onToolbarPress={handleToolbarPress}
                            />
                        )}
                    </KeyboardAvoidingView>)}

                {/* 코치마크 */}
                {coachVisible && spotlight && (
                    <SpotlightOverlay
                        visible={coachVisible}
                        target={spotlight}
                        onNext={() => {
                            if (stepIndex < coachSteps.length - 1) {
                                moveToStep(stepIndex + 1);
                            }
                        }}
                        onPrev={() => {
                            if (stepIndex > 0) {
                                moveToStep(stepIndex - 1);
                            }
                        }}
                        onClose={() => setCoachVisible(false)}
                    >

                        {/* 단계별 설명 */}
                        <View
                            style={{
                                position: 'absolute',
                                top: spotlight.y + spotlight.height + 14,
                                left: 20,
                                right: 20,
                                alignItems: 'center',
                            }}
                        >
                            {stepOverlays[stepIndex]}
                        </View>

                        {/* 하단 컨트롤 */}
                        <CoachmarkFooter
                            stepIndex={stepIndex}
                            total={coachSteps.length}
                            onPrev={() => moveToStep(stepIndex - 1)}
                            onNext={() => moveToStep(stepIndex + 1)}
                            onClose={() => setCoachVisible(false)}
                        />
                    </SpotlightOverlay>
                )}

            </View>
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginLeft: 5,
    },
    barContainer: {
        flexDirection: 'column',
        gap: 10,
        alignItems: 'flex-start',
        marginTop: 40,
        marginBottom: 25,
    },
    actionButtonsWrapper: {
        flexDirection: 'row',
        marginBottom: 20,
        justifyContent: 'space-between',
    },
    textarea: {
        borderWidth: 1,
        marginTop: 10,
        padding: 10,
        fontSize: 16,
        color: BLACK,
    },

    // BottomSheet 관련 스타일
    bottomSheetBackground: {
        backgroundColor: WHITE,        
        borderTopLeftRadius: 15,      
        borderTopRightRadius: 15,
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
    //장르
    form: {
        flexDirection: 'row',
        gap: 7,
        alignItems: 'center',
        marginLeft: 15
    },
    //게시글 공개여부
    publicBox: {
        borderWidth: 1,
        borderTopLeftRadius: 7,
        borderBottomLeftRadius: 7,
        width: '46%',
    },
    isPublicText: {
        flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
    },
    privateBox: {
        borderTopWidth: 1,
        borderRightWidth: 1,
        borderBottomWidth: 1,
        borderTopRightRadius: 7,
        borderBottomRightRadius: 7,
        width: '46%',
    },
    //툴바
    toolbarContainer: {
        position: "absolute",
        bottom: 15,
        left: 0,
        right: 0,
        zIndex: 1,
        elevation: 1,
        backgroundColor: WHITE,
        borderTopWidth: 1,
        borderColor: GRAY.LIGHT,
    },
    //코치마크
    descText: {
        color: WHITE,
        textAlign: 'center',
        fontWeight: '400',
    },
    highlight: {
        color: PRIMARY.DEFAULT,
        fontWeight: '700',
    },
});

export default TimeAttackWriteScreen;