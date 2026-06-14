//릴레이 상세화면(참여하는)
import {
    View, StyleSheet, Text, Pressable, ScrollView, Keyboard, Image, TextInput, KeyboardAvoidingView, Platform, Animated,
} from "react-native";
import BackButton from "../../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { useState, useRef, useEffect, useCallback } from "react";
import RelayPost from "../../../components/Mission/RelayPost";
import HR from "../../../components/Common/HR";
import { PRIMARY, BLACK, WHITE, GRAY } from "../../../colors";
import { useScale } from "../../../hooks/useScale";
import RelayInputSheet from "../../../components/Mission/RelayInputSheet"; //릴레이 답글 달기
import SafeInputView from "../../../components/Common/SafeInputView";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import EditorToolbar from "../../../components/Common/EditorToolbar";
import axios from "axios";
import { MainRoutes } from "../../../navigations/routes";
import { useUserState } from "../../../contexts/UserContext"; //사용자 정보


const RelayDetailScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const route = useRoute();
    const [user] = useUserState(); //사용자 정보 불러오기

    //relayId 빼고 전부 새로 가져오는게 맞지만 일단 급한대로 처리 ->  추후 relayId와 user.u_idx로 참여범위랑 & 팔로잉/팔로우 검색해서 진입 시 사용자 제한 필요
    //사용자 프로필 사진도 일단 그 전 화면에서 받아온걸로 갖고옴
    const { relayId, userIdx, profileUri, userId, nickname, title, text, originalText, aiText, currentProfileUri } = route.params || {};

    const [isNotExist, setIsNotExist] = useState(false); //만약 useEffect로 확인해서 답글이 없다면 true로 만듦
    const [relayData, setRelayData] = useState([]);
    const [hasJoined, setHasJoined] = useState(false); // 사용자가 이미 참여했는가

    /* 릴레이 답글 불러오기 */
    const fetchRelayDetail = useCallback(async () => {
        if (!relayId) return;

        try {
            const res = await axios.get(`주소/relay/join/${relayId}`);
            const data = res.data;

            if (Array.isArray(data)) {
                setRelayData(data);
                console.log(data);
                setIsNotExist(data.length === 0);

                // 참여 여부 판단
                const joined = data.some((relay) => relay.userIdx === user.u_idx);
                setHasJoined(joined);
            } else {
                setRelayData([]);
                setIsNotExist(true);
                setHasJoined(false);
            }
        } catch (err) {
            console.error("릴레이 상세 조회 실패:", err);
        }
    }, [relayId]);


    //화면에 포커스될 때마다 실행 -> 확장 버전에서 답글 등록시
    useFocusEffect(
        useCallback(() => {
            fetchRelayDetail();
        }, [fetchRelayDetail])
    );

    //확장 바텀시트를 위한 마지막 릴레이 데이터 추출
    const lastRelay = relayData.length > 0 ? relayData[relayData.length - 1] : null;

    /* 답글 등록 핸들러 (RelayInputSheet에서 호출 예정) */
    const handleAddReply = async () => {
        if (!relayText.trim()) return;

        try {
            const res = await axios.post("주소/relay/reply", {
                rj_rs_id: relayId,
                rj_u_id: user.u_idx,
                rj_content: relayText,
                rj_ai_content : null,
                rj_last_content : relayText,
            });

            if (res.status === 200) {
                console.log("릴레이 답글 등록 성공:", res.data);
                setRelayText(""); // 입력 초기화
                await fetchRelayDetail(); // 리스트 새로고침
            } else {
                console.error("릴레이 답글 등록 실패:", res.data);
            }
        } catch (err) {
            if (err.response?.data?.error?.code === "ER_DUP_ENTRY" || err.message.includes("Duplicate entry")) {
                console.warn("이미 참여한 사용자입니다.");
                setHasJoined(true);
            } else {
                console.error("릴레이 답글 등록 중 오류:", err);
            }
        }
    };


    //답글 바텀시트
    const realySheetRef = useRef(null);
    const [relayText, setRelayText] = useState(""); // 공유 텍스트 상태

    //답글 바텀시트 확장버전
    //const [isExpandedVisible, setIsExpandedVisible] = useState(false);
    const expandedInputRef = useRef(null);


    //확장 화면 이동
    const handleOpenExpandScreen = () => {
        navigation.navigate(MainRoutes.MISSION_STACK, {
            screen: 'RelayExpand',
            params: {
                relayId: relayId,
                lastRelay: lastRelay,
                currentProfileUri: currentProfileUri,
            }
        });
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <View style={[styles.backHeader, { paddingHorizontal: scale(20) }]}>
                    <BackButton
                        onPress={() => navigation.navigate(MainRoutes.MISSION_STACK,
                            { screen: 'RelayList' }
                        )}
                    />
                </View>

                {/* 사용자 시작 */}
                <ScrollView
                    contentContainerStyle={{
                        marginTop: verticalScale(20),
                        paddingBottom: bottom,
                        flex: 1,
                    }}
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    keyboardDismissMode="on-drag"
                >
                    <RelayPost
                        userIdx={userIdx}
                        profileUri={profileUri}
                        nickname={nickname}
                        userId={userId}
                        title={title}
                        text={text}
                        aiText={aiText}
                        originalText={originalText}
                        isFirst={true}
                        isNotExist={isNotExist} //isNotExist가 true인 경우->옆의 선 삭제
                        isMade={false}
                    />
                    {isNotExist ? (
                        <>
                            <View style={{
                                flex: 1,
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: GRAY.BRIGHT,
                                borderTopWidth: 2,
                                borderColor: GRAY.LIGHT,
                            }}>
                                <Pressable onPress={() => { console.log("isNotExist", isNotExist); }}>
                                    <Text style={[styles.noJoinTextFirst, { fontSize: moderateScale(16) }]}>아직 릴레이에 참여한 사람이 없어요.</Text>
                                </Pressable>
                                <Text style={[styles.noJoinTextSecond, {
                                    marginTop: verticalScale(15),
                                    fontSize: moderateScale(14),
                                }]}>지금 당장 릴레이에 참여해 보세요.</Text>
                            </View>
                        </>
                    ) : (
                        relayData.map((relay) => (
                            <RelayPost
                                key={relay.joinId}
                                userIdx={relay.userIdx}
                                profileUri={relay.profileUri}
                                nickname={relay.nickname}
                                userId={relay.userId}
                                text={relay.lastText}
                                originalText={relay.text}
                                aiText={relay.aiText}
                                isFirst={false}
                                isMade={false}
                            />
                        ))
                    )}
                </ScrollView>

                {/* 기본 답글 입력 바텀시트 */}
                {!hasJoined && (
                    <RelayInputSheet
                        ref={realySheetRef}
                        onOpenExpand={handleOpenExpandScreen} //화면 전환
                        relayText={relayText}
                        setRelayText={setRelayText}
                        onSubmit={handleAddReply}
                    />
                )}

            </View>
        </KeyboardAvoidingView>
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
    noJoinTextFirst: {
        fontWeight: '600',
        color: GRAY.DEEP,
    },
    noJoinTextSecond: {

        fontWeight: '400',
        color: GRAY.DEFAULT,
    },
});

export default RelayDetailScreen;