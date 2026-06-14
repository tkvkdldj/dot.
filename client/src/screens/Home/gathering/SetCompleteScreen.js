//독서모임 개설 완료
import { StyleSheet, Text, View, ActivityIndicator } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import { ContentRoutes, MainRoutes, HomeRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import Button from '../../../components/Common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useGathering } from "../../../contexts/GatheringContext";
import { useUserState } from "../../../contexts/UserContext";
import axios from "axios";
import Toast from "react-native-toast-message";

const API_BASE = ""; //주소

// 빈 문자열
const nullIfEmpty = (v) => {
    if (v === undefined || v === null) return null;
    if (typeof v === "string" && v.trim() === "") return null;
    return v;
};

// payload 생성
function buildPayload(form, user) {
    const keywordTexts = Array.isArray(form.keyword)
        ? form.keyword.map((v) => (v ?? "").trim()).filter(Boolean)
        : [];

    // subject에 따라 유효 필드만 남기기
    const set = {
        gs_u_id: user.u_idx,
        gs_type: form.subject,                    // 'book' | 'subject' | 'time'
        gs_isbn: form.subject === 'book' ? nullIfEmpty(form.bookIsbn) : null,
        gs_subject: form.subject === 'subject' ? nullIfEmpty(form.jenre) : null,
        gs_time: form.subject === 'time' ? (form.timeMin ?? null) : null,
        gs_name: form.name,
        gs_intro: form.ment,
        gs_people: Number(form.people),
        gs_cover: form.coverFile,                 // 파일명만
    };

    return {
        set,
        keywords: Array.from(new Set(keywordTexts)), // 중복 제거
    };
}

const SetCompleteScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    const { form } = useGathering();
    const [user] = useUserState(); //사용자 정보 불러오기

    const [state, setState] = useState({ loading: true, error: "", gsId: null });
    const submittedRef = useRef(false);

    const submitOnce = useCallback(async () => {
        if (submittedRef.current) return;
        submittedRef.current = true;
        setState({ loading: true, error: "", gsId: null });

        try {
            const payload = buildPayload(form, user);
            const res = await axios.post(`${API_BASE}/gathering/set`, payload, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 10000,
            });
            const data = res.data;
            setState({ loading: false, error: "", gsId: data.gs_id });
            
            //토스트 메시지
            setTimeout(() => {
                Toast.show({
                    type: 'customPoint',
                    text1: `독서 모임 개설 완료`,
                    text2: res.data.point,
                    position: 'top',
                    visibilityTime: 2000,
                    topOffset: 65,
                });
            }, 100);

        } catch (e) {
            // 실패 시 다시 시도 가능하게 플래그 해제
            submittedRef.current = false;
            const msg = e?.response?.data?.error || e.message || "submit failed";
            setState({ loading: false, error: msg, gsId: null });
        }
    }, [form, user]);

    // 화면 포커스 시 1회 자동 제출
    useFocusEffect(
        useCallback(() => {
            let mounted = true;
            (async () => {
                if (!mounted) return;
                await submitOnce();
            })();
            return () => { mounted = false; };
        }, [submitOnce])
    );

    // 로딩 상태
    if (state.loading) {
        return (
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, alignItems: 'center', justifyContent: 'center' }]}>
                <ActivityIndicator />
                <Text style={{ marginTop: 8 }}>저장 중...</Text>
            </View>
        );
    }
    // 에러 상태 (재시도 버튼)
    if (state.error) {
        return (
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }]}>

                <Text style={{ color: 'red', marginTop: 16, textAlign: 'center' }}>저장 실패: {state.error}</Text>
                <Button
                    title="다시 시도"
                    onPress={() => {
                        setState({ loading: true, error: "", gsId: null });
                        submittedRef.current = false;
                        submitOnce();
                    }}
                    styles={{ container: { marginTop: 16, width: 200 } }}
                />
                <Button
                    title="이전으로"
                    onPress={() => navigation.goBack()}
                    styles={{ container: { marginTop: 8, width: 200, borderWidth: 0.5 } }}
                    bgColor={WHITE}
                    textColor={BLACK}
                    pressedBgColor={WHITE}
                />
            </View>
        );
    }


    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
            </View>

            <View style={styles.content}>

                {/* 인트로 멘트 */}
                <View style={styles.introBox}>
                    <Text style={styles.introMent}>{'모임 개설 완료!\n활발한 독서 생활을 응원해요'}</Text>
                </View>
            </View>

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
                    <Button
                        title="개설 모임 보러가기"
                        onPress={() => {
                            navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringType',
                                params: { type: form.subject }
                            }
                            );
                            console.log(form.subject);
                        }}
                        styles={{
                            container: { width: '100%' }
                        }}
                    />
                </View>
                <Button
                    title="홈으로"
                    onPress={() => {
                        navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.MAIN_HOME,
                        });
                    }}
                    styles={{
                        container: { width: '100%', borderWidth: 1, borderColor: GRAY.LIGHT },
                    }}
                    bgColor={WHITE}
                    textColor={BLACK}
                    pressedBgColor={WHITE}
                />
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
        width: 40,      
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
        marginTop: 20
    },
    introMent: {
        fontWeight: '300',
        fontSize: 22,
        lineHeight: 35,
    },
    step: {
        color: PRIMARY.LIGHT,
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 30,
    },

    //다음 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 20,      
        right: 20,
        bottom: 0,   
    },

    buttonContainer: {
        marginBottom: 10,
    },
});

export default SetCompleteScreen;