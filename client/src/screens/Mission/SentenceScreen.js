//고전 문장 글쓰기
import { View, Text, StyleSheet, TextInput, Pressable, Keyboard, KeyboardAvoidingView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CheckIcon from "../../../assets/icons/checkmark.svg";
import DownIcon from "../..//../assets/icons/option_down.svg";
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import HR from "../../components/Common/HR";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../colors";
import { useScale } from "../../hooks/useScale";
import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../navigations/routes";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import axios from "axios";
import { useUserState } from '../../contexts/UserContext'; // 사용자 context
import Toast from "react-native-toast-message";
import TextButton from "../../components/Common/TextButton";
import EditorToolbar from "../../components/Common/EditorToolbar";
import SpotlightOverlay from "../../components/Common/SpotlightOverlay";
import SpellBottomSheet from "../Common/SpellBottomSheet";
import AIReviseBottomSheet from "./AIReviseBottomSheet";
import AlertModal from "../../components/Common/AlertModal";

const API_BASE = ''; //주소

const SentenceScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState();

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

    //글감
    const TITLE = "내 속에서 솟아 나오려는 것,\n바로 그것을 나는 살아 보려고 했다. 그러기가 왜 그토록 어려웠을까?";

    //맞춤법 BottomSheet 관련 상태
    const spellSheetRef = useRef(null);
    const [isSpellSheetOpen, setSpellSheetOpen] = useState(false);


    // RandomWordScreen 내부 추가 상태
    const aiSheetRef = useRef(null);
    const [isAiSheetOpen, setAiSheetOpen] = useState(false);

    const [isLoading, setIsLoading] = useState(false); // 로딩 상태

    const [recordText, setRecordText] = useState(''); //글 저장하기 위한 변수
    const [originText, setOriginText] = useState('');        // AI 적용 전 원본
    const [aiText, setAiText] = useState('');                // AI 교정 결과


    const [modalVisible, setModalVisible] = useState(false);//AI 교정/교열 - 모달
    const [alertVisible, setAlertVisible] = useState(false);//AI 교정/교열 완료시 알림창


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

                <View style={[styles.form, { width: verticalScale(370), flexDirection: 'row', flexWrap: 'wrap', rowGap: 0 }]}>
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

    /* 툴바에서 AI 교정 버튼 클릭 시: 모달만 띄우기 */
    const handleToolbarPress = (name) => {
        if (name === "AI 교정/교열") {
            Keyboard.dismiss();
            if (!recordText.trim()) {
                Toast.show({
                    type: "customWarning",
                    text1: "글을 먼저 입력해주세요.",
                    position: 'bottom',
                    visibilityTime: 2000,
                    bottomOffset: 65,
                });
                return;
            }
            setModalVisible(true);
        }

        if (name === "맞춤법 검사") {
            Keyboard.dismiss();
            setTimeout(() => {
                setSpellSheetOpen(true);
                spellSheetRef.current?.expand();
            }, 150);
        }
    };


    const onSave = async () => {
        // 프론트 유효성
        if (!recordText.trim()) {
            Toast.show({
                type: "customWarning",
                text1: "글을 입력해야 게시할 수 있어요.",
                position: 'bottom',
                visibilityTime: 2000,
                bottomOffset: 65,
            });
            return;
        }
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

        const payload = {
            p_u_idx: user?.u_idx,
            p_type: '고전문장',
            p_jenre: selectedSubject,
            p_title: TITLE,

            // AI 전 원본
            p_content: originText || recordText,

            // AI 결과 (없으면 null)
            p_ai_content: aiText || null,

            // 최종 사용자가 확정한 버전
            p_last_content: recordText,

            p_is_public: isPublic ? 1 : 0,
        };
        try {
            const res = await axios.post(`${API_BASE}/mission-post`, payload, { timeout: 10000 });

            setTimeout(() => {
                Toast.show({
                    type: 'customPoint',
                    text1: `고전문장 글쓰기 작성 완료`,
                    text2: res.data.point,
                    position: 'top',
                    visibilityTime: 2000,
                    topOffset: 65,
                });
            }, 100);

            navigation.navigate(MainRoutes.MISSION_STACK, {
                screen: 'MissionComp',
                params: { type: '고전 문장 글쓰기' },
            });
        } catch (err) {
            console.log(err?.response?.data || err.message);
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
                            <Text style={{ fontSize: moderateScale(16), fontWeight: '600', paddingHorizontal: scale(5) }}>{selectedSubject || '고전문장 ・ 장르'}</Text>
                            <DownIcon />
                        </View>
                    </Pressable>
                    <CheckIcon
                        onPress={() => {
                            onSave();
                        }}
                    />
                </View>

                {/* 어휘 영역 */}
                <View style={styles.wordContainer}>
                    <Text style={[styles.wordStyle, { fontSize: moderateScale(20) }]}>
                        {TITLE}
                    </Text>
                </View>


                {/* 글 작성 영역 */}
                <View>
                    <HR styles={{
                        container: { marginBottom: verticalScale(10) },
                        line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                    }} />
                    <TextInput
                        style={[styles.textarea, {
                            minHeight: verticalScale(160),
                            fontSize: moderateScale(16),
                            lineHeight: moderateScale(16) * 1.6,
                            letterSpacing: moderateScale(16) * (-0.02),
                            marginHorizontal: scale(5),
                        }]}
                        placeholder="자유롭게 글을 작성해 볼까요?"
                        keyboardType='default'
                        placeholderTextColor={GRAY.DARK}
                        value={recordText}
                        onChangeText={setRecordText}
                        multiline={true}
                        textAlignVertical="top"
                        borderWidth={0}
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
            </View>

            {/* 로딩 표시 (임시) */}
            {isLoading && (
                <View
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Text style={{ color: WHITE, fontSize: moderateScale(16), fontWeight: '600' }}>
                        AI 교정/교열 중...
                    </Text>
                </View>
            )}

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

            <AlertModal
                visible={modalVisible}
                title={"해당 글에 대한 AI 교정/교열 기능을 사용하시겠어요?"}
                message={"10p가 사용돼요."}
                showCancelButton={true}
                onConfirm={async () => {
                    setModalVisible(false);
                    // 바텀시트 열기
                    setAiSheetOpen(true);
                    setTimeout(() => {
                        Keyboard.dismiss();
                        aiSheetRef.current?.expand();
                    }, 150);
                }}
                onCancel={() => {
                    setModalVisible(false);
                }}
                confirmText="사용하기"
            />

            {/* AI 바텀시트 */}
            <AIReviseBottomSheet
                ref={aiSheetRef}
                visible={isAiSheetOpen}
                bodyContent={recordText}
                onClose={() => setAiSheetOpen(false)}
                onApply={(corrected) => {
                    // 최초 AI 교정 시점에만 원본 백업
                    if (!originText) {
                        setOriginText(recordText);
                    }

                    setAiText(corrected);      // AI 결과 저장
                    setRecordText(corrected); // 에디터에는 교정본을 보여줌
                }}
            />

            <AlertModal
                visible={alertVisible}
                title={"AI 교정/교열 성공!"}
                message={"내가 쓴 글이랑 비교해 보세요!"}
                autoClose={true}
                autoCloseDuration={1000}
                onConfirm={() => {
                    setAlertVisible(false);
                }}
            />

            {/* 맞춤법 관련 바텀시트 */}
            <SpellBottomSheet
                ref={spellSheetRef}
                visible={isSpellSheetOpen}
                onClose={() => setSpellSheetOpen(false)}
                bodyContent={recordText}
                onApply={(corrected) => {
                    setRecordText(corrected);
                }}
            />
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
    wordContainer: {
        width: '80%',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 15,
    },
    wordStyle: {

        fontWeight: '400',
        lineHeight: 32,
    },
    actionButtonsWrapper: {
        flexDirection: 'row',
        marginBottom: 20,
        justifyContent: 'space-between',
    },
    textarea: {
        borderWidth: 1,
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

export default SentenceScreen;