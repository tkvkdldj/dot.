//독서토론 디테일 - 개요 화면
import { StyleSheet, Text, View, ActivityIndicator } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useState, useEffect } from "react";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import { Dimensions } from "react-native";
import { GRAY, BLACK, WHITE } from "../../../colors";
import Button from "../../../components/Common/Button";
import PostHeader from "../../../components/Feed/PostHeader";
import AttachBook from "../../../components/Feed/AttachBook";
import { useUserState } from "../../../contexts/UserContext";
import axios from "axios";
import { scale, moderateScale, verticalScale } from "../../../scale";


const DiscussOutlineScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute();
    const [user] = useUserState(); //사용자 정보 불러오기

    const { id, userId, title, content, bookTitle, author, publisher, cover, scope } = route.params || {};

    // 프로필 상태
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);

    //프로필 정보 불러오기
    useEffect(() => {
        const fetchProfile = async () => {
            if (!userId) return;
            try {
                setLoading(true);
                const res = await axios.get(`주소/profile/users/${userId}/mini`);
                setProfile(res.data);
            } catch (err) {
                console.error("프로필 불러오기 실패:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [userId]);


    const [attemptNo, setAttemptNo] = useState(null);

    //현재 사용자의 해당 토론 투표 횟수
    useEffect(() => {
        const fetchAttempt = async () => {
            try {
                const res = await axios.get(
                    `주소/discussion/pick/attempt/${id}/${user.u_idx}`
                );
                setAttemptNo(res.data.attempt_no);
            } catch (err) {
                console.error("투표 횟수 불러오기 실패:", err);
            }
        };

        if (id && user?.u_idx) {
            fetchAttempt();
        }
    }, [id, user]);



    return (
        <View style={[styles.container, { paddingTop: top }]}>
            {/* 고정된 헤더 */}
            <View style={styles.header}>
                <BackButton 
                    onPress={()=>navigation.replace(
                        MainRoutes.DISCUSSION_STACK, {screen : 'DiscussList'}
                    )}
                />
            </View>

            <View style={[styles.outlineBox]}>
                {/* 프로필 */}
                <View style={{ marginTop: 15, marginHorizontal: 5 }}>
                    {loading ? (
                        <ActivityIndicator size="small" color={GRAY.DEFAULT} />
                    ) : profile ? (
                        <PostHeader
                            profileUri={profile.u_profile}
                            nickname={profile.u_nicknm}
                            userId={profile.u_custom_id}
                        />
                    ) : (
                        <Text>프로필 정보를 불러올 수 없습니다.</Text>
                    )}
                </View>

                {/* 제목 및 소개 */}
                <View style={{ marginTop: 20 }}>
                    <Text style={styles.discussionTitle}>{title}</Text>
                    <Text style={styles.discussionContent}>{content}</Text>

                </View>

                {/* 책 첨부 */}
                <View style={styles.stickyWrap}>
                    <AttachBook
                        coverUri={cover}
                        title={bookTitle}
                        contents={author + " | " + publisher}
                    />
                </View>


            </View>
            <Button
                title={"토론 참여하기"}
                styles={{
                    container: {
                        marginTop : verticalScale(17),
                        width: '92%',
                        alignSelf: 'center',
                        marginBottom: bottom,
                    }
                }}
                onPress={() => {
                    if (scope === 'all') {
                        if (attemptNo === 0) {
                            navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: 'DiscussChoose', params: { id } });
                        } else {
                            navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: 'DiscussResult', params: { id } });
                        }
                    } else { // readOnly
                        if (attemptNo === 0) {
                            navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: 'DiscussQuiz', params: { id } });
                        } else {
                            navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: 'DiscussResult', params: { id } });
                        }
                    }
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
    outlineBox: {
        marginTop: 10, 
        borderRadius: 8, 
        backgroundColor: GRAY.BRIGHT, 
        width: scale(370),
        height : verticalScale(649),
        alignSelf: 'center'
    },
    discussionTitle: {
        fontSize: moderateScale(32), fontWeight: '600', marginHorizontal: 15, lineHeight: 40
    },
    discussionContent: {
        paddingHorizontal: 15, lineHeight: verticalScale(25), fontSize: moderateScale(14), marginTop: 20
    },
    stickyWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        marginBottom: 10,
    },
});

export default DiscussOutlineScreen;