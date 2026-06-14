//100일 글쓰기 작성화면
import { View, Text, StyleSheet, TextInput, Pressable, Keyboard, KeyboardAvoidingView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState, useMemo, useEffect, useRef } from "react";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import CheckIcon from "../../../assets/icons/checkmark.svg";
import DownIcon from "../../../assets/icons/option_down.svg";
import Feather from '@expo/vector-icons/Feather';
import Entypo from '@expo/vector-icons/Entypo';
import { BLACK, WHITE, GRAY, PRIMARY } from "../../colors";
import { useScale } from "../../hooks/useScale";
import TextButton from "../../components/Common/TextButton";
import { useUserState } from "../../contexts/UserContext";
import BackButton from "../../components/Common/BackButton";
import HR from "../../components/Common/HR";
import EditorToolbar from "../../components/Common/EditorToolbar";
import Toast from "react-native-toast-message";
import AlertModal from "../../components/Common/AlertModal";
import axios from "axios";
import SpotlightOverlay from "../../components/Common/SpotlightOverlay";
import SpellBottomSheet from "../Common/SpellBottomSheet";
import AIReviseBottomSheet from "./AIReviseBottomSheet";

const API_BASE = ''; //주소

const HundredDaysScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();

    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState(); //사용자 정보 불러오기

    //코치마크
    const genreButtonRef = useRef(null);

    const coachSteps = [
        {
            key: 'genre',
            ref: genreButtonRef,
            type: 'pill',
            paddingX: 16,
            paddingY: 10,
            textPosition: 'bottom',
        },
    ];

    const [spotlight, setSpotlight] = useState(null);
    const [coachVisible, setCoachVisible] = useState(false);

    const moveToStep = (index = 0) => {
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
            setCoachVisible(true);
        });
    };


    useEffect(() => {
        const timer = setTimeout(() => {
            Keyboard.dismiss();
            moveToStep(0);
        }, 700);

        return () => clearTimeout(timer);
    }, []);

    const stepOverlay = (
        <View style={{ marginTop: verticalScale(24), alignItems: 'center' }}>
            <Text style={[styles.descText, { fontSize: moderateScale(20) }]}>
                본문을 작성한 뒤,
            </Text>
            <Text style={[styles.descText, { marginTop: verticalScale(7), fontSize: moderateScale(20) }]}>
                <Text style={[styles.highlight]}>장르를 선택</Text>하면 글 작성 완료!
            </Text>
        </View>
    );


    //모달
    const [aiConfirmVisible, setAiConfirmVisible] = useState(false);
    //달력 이동
    const [calendarVisible, setCalendarVisible] = useState(false);

    //100일 글쓰기
    const [dayNo, setDayNo] = useState(null);
    const [prompt, setPrompt] = useState([]);
    const [canWriteToday, setCanWriteToday] = useState(true);

    //진입 시 며칠 차인지 판단
    useEffect(() => {
        const fetchHundredInfo = async () => {
            try {
                const res = await axios.get(`${API_BASE}/hundred/enter`, {
                    params: { userId: user.u_idx },
                });

                setCanWriteToday(res.data.canWriteToday);
                setDayNo(res.data.dayNo);
                setPrompt(res.data.prompt);
                console.log(res.data);
            }
            catch (e) {
                console.log("진입 ERROR: ", e);
            }
        };

        fetchHundredInfo();
    }, []);


    // 본문 내용(Body Content) 상태 
    const [bodyContent, setBodyContent] = useState('');
    const [originalTextBackup, setOriginalTextBackup] = useState(null);
    const [aiText, setAiText] = useState(null);

    // 글자 수 계산
    const characterCount = bodyContent.length;

    //AI
    const aiSheetRef = useRef(null);
    const [isAiSheetOpen, setAiSheetOpen] = useState(false);


    // 맞춤법 바텀시트
    const spellSheetRef = useRef(null);
    const [isSpellSheetOpen, setSpellSheetOpen] = useState(false);

    const handleToolbarPress = (name) => {
        if (name === "맞춤법 검사") {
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



    // 장르 BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['45%'], []);


    //말머리
    const SUBJECT = ['소설', '시', '에세이 / 수필', '비평문 / 감상문', '일기', '희곡', '시나리오'];

    // 각 필터의 선택된 값 관리하는 상태 추가(실제 적용)
    const [selectedSubject, setSelectedSubject] = useState(''); // 초기값 설정 
    const [isPublic, setIsPublic] = useState(true); // true: 전체 공개, false: 비공개


    // 임시 선택값 (모달 안에서만 사용)
    const [tempSelectedSubject, setTempSelectedSubject] = useState('');
    const [tempIsPublic, setTempIsPublic] = useState(true); // 임시 공개여부 상태 추가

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
        console.log('장르 확정:', tempSelectedSubject);
        console.log('공개여부 확정:', tempIsPublic);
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
                            height: verticalScale(55),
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


    //포인트 토스트 메시지
    const showPointToast = () => {
        Toast.show({
            type: 'customPoint',
            text1: `100 글쓰기 작성 완료`,
            text2: 2,
            position: 'top',
            visibilityTime: 2000,
            topOffset: 65,
        });
    };

    // 저장 버튼 클릭 시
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
        }
        else if (!bodyContent.trim()) {
            Toast.show({
                type: "customWarning",
                text1: "글을 입력해야 게시할 수 있어요.",
                position: 'bottom',
                visibilityTime: 2000,
                bottomOffset: 65,
            });
            return;
        }
        else {
            try {
                await axios.post(`${API_BASE}/hundred/create`, {
                    userId: user.u_idx,
                    dayNo,
                    title: prompt?.mhp_title,
                    genre: selectedSubject,
                    content: originalTextBackup ?? bodyContent,
                    aiContent: aiText ?? null,
                    lastContent: bodyContent, 
                    isPublic,
                });

                setTimeout(() => {
                    showPointToast();
                }, 100);
                navigation.navigate(MainRoutes.MISSION_STACK, {
                    screen: 'HundredComp',
                    params: { dayNo: dayNo }
                });
            }
            catch (error) {
                if (error.response.data.message === "중복") {
                   setCalendarVisible(true);
                }
            }
        }
    }
    return (
        <>
            <View style={[styles.container, { paddingTop: top }]}>

                <View style={styles.header}>
                    <BackButton />
                    <Pressable
                        ref={genreButtonRef}
                        onPress={() => {
                            openFilterModal();
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: moderateScale(16), fontWeight: '600', paddingHorizontal: scale(5) }}>{selectedSubject || '100일 ・ 장르'}</Text>
                            <DownIcon />
                        </View>
                    </Pressable>
                    <Pressable
                        onPress={() => {
                            onSave();
                        }}
                    >
                        <CheckIcon />
                    </Pressable>
                </View>



                {/* 제목 작성 */}
                <View style={styles.wordContainer}>
                    <Text style={{ fontSize: moderateScale(14), color: GRAY.DARK, marginBottom: 10 }}>{dayNo}일차</Text>
                    <Text style={[styles.wordStyle, { fontSize: moderateScale(32) }]}>{prompt?.mhp_title}</Text>
                </View>

                {/* 본문 작성 */}
                <View>
                    <HR styles={{
                        container: { marginBottom: 5 },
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
                        placeholderTextColor={GRAY.DEFAULT}
                        multiline={true}
                        borderWidth={0}
                        value={bodyContent} 
                        onChangeText={(text) => {
                            setBodyContent(text);
                        }}
                        scrollEnabled={false}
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

                {/* 달력 이동 모달 */}
                <AlertModal
                    visible={calendarVisible}
                    title="이미 작성 완료된 날입니다."
                    message="캘린더로 이동하시겠어요?"
                    showCancelButton={true}
                    confirmText="이동하기"
                    onConfirm={() => {
                        navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen: 'Calendar' }
                        );
                        setCalendarVisible(false);
                    }}
                    onCancel={() => setCalendarVisible(false)}
                />

                <SpellBottomSheet
                    ref={spellSheetRef}
                    visible={isSpellSheetOpen}
                    onClose={() => setSpellSheetOpen(false)}
                    bodyContent={bodyContent}
                    onApply={(corrected) => {
                        setBodyContent(corrected);
                    }}
                />



            </View>

            {!coachVisible && (
                <KeyboardAvoidingView
                    behavior="padding"
                    keyboardVerticalOffset={0}
                    style={styles.toolbarContainer}
                    pointerEvents="box-none"
                >
                    <EditorToolbar
                        enabled={["맞춤법 검사", "AI 교정/교열"]}
                        onToolbarPress={handleToolbarPress}
                    />

                </KeyboardAvoidingView>
            )}

            {coachVisible && spotlight && (
                <SpotlightOverlay visible={coachVisible} target={spotlight}>
                    <View
                        style={{
                            position: 'absolute',
                            top: spotlight.y + spotlight.height + 14,
                            left: 20,
                            right: 20,
                            alignItems: 'center',
                        }}
                    >
                        {stepOverlay}
                    </View>

                    <Pressable
                        onPress={() => setCoachVisible(false)}
                        style={{
                            position: 'absolute',
                            bottom: 30,
                            alignSelf: 'center',
                            width: scale(48),
                            height: scale(48),
                            borderRadius: scale(48) * 0.5,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: WHITE,
                        }}
                    >
                        <Feather name="x" size={22} />
                    </Pressable>
                </SpotlightOverlay>
            )}
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingBottom: 10,
    },

    wordContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 25,
        marginBottom: 25,
    },
    wordStyle: {
        fontWeight: '400',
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
    //말머리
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

export default HundredDaysScreen;