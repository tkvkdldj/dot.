//릴레이 리스트 화면
import {
    View, Text, StyleSheet, TextInput, Pressable, Keyboard,
    KeyboardAvoidingView, ActivityIndicator, ScrollView
} from "react-native";
import BackButton from "../../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BellIcon from "../../../../assets/icons/bell.svg";
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../../colors";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { ContentRoutes, MainRoutes } from "../../../navigations/routes";
import RelayPost from "../../../components/Mission/RelayPost";
import HR from "../../../components/Common/HR";
import { useUserState } from "../../../contexts/UserContext"; // 현재 사용자 정보
import BottomSheet, { BottomSheetView, BottomSheetBackdrop, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import EditorToolbar from "../../../components/Common/EditorToolbar";
import Ionicons from '@expo/vector-icons/Ionicons';
import { Menu } from "react-native-paper";
import { Portal } from "@gorhom/portal";
import { useScale } from "../../../hooks/useScale";
import axios from "axios";
import Feather from '@expo/vector-icons/Feather';
import Toast from "react-native-toast-message";


const RelayListScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState(); //사용자 정보 불러오기

    const MAX_LENGTH = 200;

    /* 상단 릴레이 개설의 사용자 정보 */
    // 프로필 상태
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        const fetchProfile = async () => {
            if (!user.u_idx) return;
            try {
                setLoading(true);
                const res = await axios.get(`주소/profile/users/${user.u_idx}/mini`);
                setProfile(res.data);
             
            } catch (err) {
                console.error("프로필 불러오기 실패:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user.u_idx]);

    /* 릴레이 리스트 가져오기 */
    const [relayList, setRelayList] = useState([]);

    const fetchRelayList = useCallback(async () => {
        try {
            const res = await axios.get("주소/relay/list");
            const data = res.data;

            // 현재 사용자 ID와 비교해서 프론트에서 상태 계산
            const updatedList = data.map(relay => ({
                ...relay,
                isCurrentUserJoin: relay.relayJoin.some(j => j.userIdx === user.u_idx)
            }));

            setRelayList(updatedList);
           
        } catch (err) {
            console.error("릴레이 리스트 불러오기 실패:", err);
        }
    }, [user.u_idx]); 

    useFocusEffect(
        useCallback(() => {
            fetchRelayList();
        }, [fetchRelayList])
    );


    /* 바텀시트 관련 */
    //옵션메뉴
    const [visible, setVisible] = useState(false);
    const [selectedOption, setSelectedOption] = useState("public");
    const [tempSelectedOption, setTempSelectedOption] = useState("public");

    const openMenu = () => {
        setVisible(true);
    };
    const closeMenu = () => {
        setVisible(false);
    };

    const relayTextMap = {
        "public": "모든 사람이 릴레이할 수 있습니다",
        "followers": "내 팔로워만 릴레이할 수 있습니다",
        "following": "내가 팔로우하는 프로필만 릴레이할 수 있습니다",
    };

    // 컴포넌트 상단에 매핑 객체 추가 -> DB저장용
    const relayOptionMap = {
        "모든 사람": "public",
        "내 팔로워": "followers",
        "내가 팔로우하는 프로필": "following"
    };


    const [activeInputType, setActiveInputType] = useState(null);   //키보드 종류 파악

    // TextInput ref 추가 -> 열자마자 바로 포커스 시키기 위함(작동 안됨)
    const titleInputRef = useRef(null);

    // 각 필터의 선택된 값 관리하는 상태 추가(실제 적용)
    const [relayTitle, setRelayTitle] = useState(''); // 릴레이 제목
    const [bodyContent, setBodyContent] = useState(''); // 릴레이 본문

    // 임시 선택값 (모달 안에서만 사용)
    const [tempRelayTitle, setTempRelayTitle] = useState('');
    const [tempBodyContent, setTempBodyContent] = useState(''); // 임시 공개여부 상태 추가

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['92%'], []);

    const [isSheetOpen, setIsSheetOpen] = useState(false);


    //키보드 높이 감지
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useEffect(() => {
        const showSub = Keyboard.addListener("keyboardWillShow", e => {
            setKeyboardHeight(e.endCoordinates.height);
        });
        const hideSub = Keyboard.addListener("keyboardWillHide", () => {
            setKeyboardHeight(0);
        });
        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    //옵션 높이 계산
    const fixedBottom = bottom * 1.9;
    const bottomPosition = keyboardHeight > 0 ? keyboardHeight + fixedBottom * 0.75 : fixedBottom;


    // 필터 모달 열기
    const openFilterModal = () => {
        console.log(isSheetOpen);

        // 키보드 애니메이션이 끝난 후 바텀시트 열기
        setTimeout(() => {
            // 현재 실제값을 임시값에 복사
            setTempRelayTitle(relayTitle);
            setTempBodyContent(bodyContent);
            setTempSelectedOption(selectedOption);
            sheetRef.current?.expand();
        }, 200);
    };

    // 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempRelayTitle(relayTitle);
        setTempBodyContent(bodyContent);
        setTempSelectedOption(selectedOption);
        sheetRef.current?.close();
    };

    // 체크 버튼: 확인
    const handleConfirm = async () => {
        try {
            // 유효성 검사
            if (!tempRelayTitle.trim() || !tempBodyContent.trim()) {
                return;
            }

            const newRelay = {
                rs_u_id: user.u_idx,                    
                rs_title: tempRelayTitle.trim(),       
                rs_content: tempBodyContent.trim(),     
                rs_visibility: tempSelectedOption     
            };

            const res = await axios.post("주소/relay/set", newRelay);

            if (res.status === 200) {
                //토스트 메시지
                setTimeout(() => {
                    Toast.show({
                        type: 'customPoint',
                        text1: `릴레이 개설 완료`,
                        text2: res.data.point,
                        position: 'top',
                        visibilityTime: 2000,
                        topOffset: 65,
                    });
                }, 100);

                // 리스트 즉시 새로고침
                await fetchRelayList();

                //상태 초기화
                setRelayTitle("");
                setBodyContent("");
                setSelectedOption("public");

                sheetRef.current?.close();
            } else {
                console.error("릴레이 개설 실패:", res.data);
            }
        } catch (err) {
            console.error("릴레이 개설 중 오류:", err);
        }
    };

    //릴레이 개셜
    const renderTabContents = () => {
        return (
            <>
                <View>
                    <View style={{ marginTop: -5, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
                        <Pressable
                            onPress={handleCancel}
                        >
                            <Feather name="x" size={26} color={BLACK} />
                        </Pressable>

                        <Pressable>
                            <CheckIcon />
                        </Pressable>
                    </View>


                    {/* 제목 작성 */}
                    <View style={{ marginHorizontal: 10 }}>
                        <TextInput
                            style={{ fontSize: moderateScale(18), paddingVertical: 15, paddingLeft: 10, marginTop: 5 }}
                            placeholder="내가 시작하는 릴레이"
                            placeholderTextColor={GRAY.DARK}
                            value={tempRelayTitle}
                            onChangeText={setTempRelayTitle}
                            /* 툴바 숨김용 */
                            onFocus={() => setActiveInputType('title')}
                            onBlur={() => setActiveInputType(null)}
                        />
                    </View>

                    {/* 본문 작성 */}
                    <View style={{ marginHorizontal: 10 }}>
                        <HR styles={{
                            container: { marginBottom: 5, width: '97%' },
                            line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                        }} />
                        <TextInput
                            style={[styles.textarea, { minHeight: verticalScale(160) }]}
                            placeholder="재밌는 이야기를 출발해 볼까요?"
                            keyboardType='default'
                            placeholderTextColor={GRAY.DARK}
                            value={tempBodyContent}
                            onChangeText={(text) => {
                                if (text.length <= MAX_LENGTH) {
                                    setTempBodyContent(text);
                                }
                            }}
                            multiline={true}
                            textAlignVertical="top"
                            borderWidth={0}
                            fontSize={moderateScale(14)}
                            scrollEnabled={false} 
                            onFocus={() => setActiveInputType('body')}
                            onBlur={() => setActiveInputType(null)}
                        />
                    </View>
                </View>
            </>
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

    const navigateDetail = (relay) => {
        navigation.navigate(MainRoutes.MISSION_STACK,
            {
                screen: 'RelayDetail',
                params: {
                    relayId: relay.relayId,
                    userIdx : relay.userIdx,
                    profileUri: relay.profileUri,
                    nickname: relay.nickname,
                    userId: relay.userId,
                    title: relay.relayTitle,
                    text: relay.lastContent,
                    originalText : relay.relayContent,
                    aiText : relay.aiContent,
                    currentProfileUri: profile.u_profile,
                },
            }
        );
    };


    return (
        <>
            <View style={[styles.container, { paddingTop: top + 5 }]}>
                {/* 상단 영역 */}
                <View style={[styles.backHeader, { paddingHorizontal: scale(20), paddingBottom: verticalScale(10) }]}>
                    <BackButton
                        onPress={() => navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.MISSION_HOME,
                        })}
                    />
                    <BellIcon style={{ marginRight: 5 }} />
                </View>

                {/* 사용자 시작 */}
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    contentContainerStyle={{
                        paddingBottom: bottom,
                    }}
                >
                    <View style={{ marginTop: 20, }}>
                        <Pressable
                            onPress={() => {
                            
                                navigation.navigate(MainRoutes.MISSION_STACK, {
                                    screen: 'RelaySet'
                                });
                            }}
                        >
                            {loading ?
                                (<ActivityIndicator size="small" color={GRAY.DEFAULT} />
                                ) : profile ? (<RelayPost
                                    profileUri={profile.u_profile}
                                    nickname={profile.u_nicknm}
                                    userId={profile.u_custom_id}
                                    title={'내가 시작하는 릴레이'}
                                    text={'재밌는 이야기를 출발해 볼까요?'}
                                    isMade={true}
                                />
                                ) : (
                                    <Text>프로필 정보를 불러올 수 없습니다.</Text>
                                )}
                        </Pressable>
                    </View>

                    <HR styles={{
                        container: { marginVertical: 15, width: scale(402) },
                        line: { borderBottomColor: PRIMARY.LIGHT, borderBottomWidth: 4 }
                    }} />

                    {/* 리스트 */}
                    <View style={{ marginTop: 5 }}>
                        {relayList.map((relay, index) => {
                            // joinProfiles 배열 추출 (joinProfileUri만)
                            const joinProfiles = relay.relayJoin.map(join => join.joinProfileUri);

                            // buttonType 결정
                            let buttonType;
                            if (relay.userIdx === user.u_idx) {
                                buttonType = 'made';
                            } else {
                                buttonType = relay.isCurrentUserJoin ? 'join' : 'not_join';
                            }

                            return (
                                <Pressable
                                    key={relay.relayId + '-' + index}
                                    onPress={() => {
                                        navigateDetail(relay);
                                    }}
                                >
                                    <RelayPost
                                        userIdx={relay.userIdx}
                                        profileUri={relay.profileUri}
                                        nickname={relay.nickname}
                                        userId={relay.userId}
                                        title={relay.relayTitle}
                                        text={relay.lastContent}
                                        originalText={relay.relayContent}
                                        aiText={relay.aiContent}
                                        isRelay={false}
                                        joinProfiles={joinProfiles}
                                        buttonType={buttonType}
                                        onPress={() => {
                                            navigateDetail(relay);
                                        }}
                                        isMade={false}
                                        isRelayList={true}
                                    />

                                    {/* 마지막 아이템이 아닐 때만 구분선 표시 */}
                                    {index < relayList.length - 1 && (
                                        <View
                                            style={{
                                                height: 1,
                                                width: '110%',
                                                marginVertical: verticalScale(20),
                                                alignSelf: 'center',
                                                backgroundColor: GRAY.LIGHT
                                            }}
                                        />
                                    )}
                                </Pressable>
                            );
                        })}
                    </View>
                </ScrollView>

                {/* BottomSheet */}
                <BottomSheet
                    keyboardBehavior="interactive"
                    keyboardBlurBehavior="restore"
                    ref={sheetRef}
                    index={-1} 
                    snapPoints={snapPoints}
                    enablePanDownToClose={true}
                    backgroundStyle={styles.bottomSheetBackground}
                    handleIndicatorStyle={styles.handleIndicator}
                    backdropComponent={renderBackdrop} 
                    onAnimate={(fromIndex, toIndex) => {
                        // 시트가 열리면 true
                        if (toIndex >= 0) setIsSheetOpen(true);
                        // 시트가 닫히면 false
                        else setIsSheetOpen(false);
                    }}
                    onChange={(index) => {
                        // 닫힐 때만 확실히 키보드 내림
                        if (index === -1) {
                            Keyboard.dismiss();
                        }
                    }}
                >
                    <BottomSheetView
                        style={styles.bottomSheetContent}>
                        {renderTabContents()}
                    </BottomSheetView>
                </BottomSheet>

            </View>
            {/* 하단 고정 툴바 */}
            {isSheetOpen && (<KeyboardAvoidingView
                behavior="padding"
                keyboardVerticalOffset={0}
                style={[
                    styles.toolbarContainer,
                ]}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: GRAY.LIGHT }}>

                    <Ionicons name="people" size={18} color={BLACK}
                        style={{ marginLeft: 15, marginBottom: 9, marginRight: 7 }}
                    />
                    <Pressable onPress={openMenu}>
                        {!visible && (<Text
                            style={{
                                marginBottom: 10,
                                fontSize: moderateScale(16),
                                color: BLACK,
                                fontWeight: '300',
                            }}
                        >
                            {relayTextMap[tempSelectedOption]}
                        </Text>)}
                    </Pressable>
                </View>
                {activeInputType === 'body' ? (
                    <EditorToolbar
                        enabled={["맞춤법 검사", "AI 교정/교열"]}
                        onToolbarPress={() => { }}
                    />
                ) : activeInputType === 'title' ? (
                    <EditorToolbar
                        enabled={[]} // 제목에선 툴바 내용 비워둠
                        onToolbarPress={() => { }}
                    />
                ) : (
                    <EditorToolbar
                        enabled={["맞춤법 검사", "AI 교정/교열"]}
                        onToolbarPress={() => { }}
                    />
                )}
            </KeyboardAvoidingView>)}
            {/* 메뉴 View를 Portal로 최상단에 띄우기 */}
            {visible && (
                <Portal>
                    {/* 바깥 영역 터치 시 닫기 */}
                    <Pressable
                        onPress={closeMenu}
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'transparent',
                        }}
                    />

                    {/* 실제 메뉴 박스 */}
                    <View
                        style={{
                            position: 'absolute',
                            bottom: bottomPosition,
                            left: 15,
                            backgroundColor: GRAY.BRIGHT,
                            borderWidth: 1,
                            borderColor: GRAY.LIGHT,
                            width: scale(402) * 0.62,
                            borderRadius: 6,
                            shadowColor: '#000',
                            shadowOpacity: 0.02,
                            shadowRadius: 3,
                            elevation: 5,
                            zIndex: 9999,
                        }}
                    >
                        {["모든 사람", "내 팔로워", "내가 팔로우하는 프로필"].map((text, idx) => (
                            <Pressable
                                key={idx}
                                onPress={() => {
                                    const mappedValue = relayOptionMap[text];
                                    setTempSelectedOption(mappedValue);
                                    closeMenu();
                                }}
                                style={({ pressed }) => [
                                    {
                                        paddingVertical: 11,
                                        paddingHorizontal: 16,
                                        borderBottomWidth: idx < 2 ? 1 : 0,
                                        borderColor: GRAY.LIGHT,
                                        backgroundColor: pressed ? 'rgba(0,0,0,0.08)' : 'transparent',
                                    },
                                ]}
                            >
                                <Text style={{ fontSize: moderateScale(16), color: BLACK }}>{text}</Text>
                            </Pressable>
                        ))}
                    </View>
                </Portal>
            )}
        </>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    //바텀시트 본문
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
        width: '35%',
        height: 5,
    },
    bottomSheetContent: {
        flex: 1,
        paddingVertical: 10,
    },
    //툴바
    toolbarContainer: {
        position: "absolute",
        bottom: 15,
        left: 0,
        right: 0,
        zIndex: 999,
        elevation: 1,
        backgroundColor: WHITE,
    },
});

export default RelayListScreen;