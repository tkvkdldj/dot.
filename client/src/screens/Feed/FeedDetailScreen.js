//피드 상세보기 페이지
import {
    StyleSheet, Text, View, Pressable, ScrollView, FlatList,
    InteractionManager, ActivityIndicator, KeyboardAvoidingView, Platform
} from "react-native";
import { WHITE, PRIMARY, BLACK, GRAY } from "../../colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import ArrayPost from "../../components/Feed/ArrayPost";
import BackButton from "../../components/Common/BackButton";
import PostHeader from "../../components/Feed/PostHeader";
import NavigateBook from "../../components/Feed/NavigateBook";
import PostAction from "../../components/Feed/PostAction";
import PostTime from "../../components/Feed/PostTime";
import HR from "../../components/Common/HR";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { IconButton, Menu } from "react-native-paper";
import { useRef, useMemo, useState, useCallback, useEffect } from "react";
import Chips from "../../components/Common/Chips";
import Ionicons from '@expo/vector-icons/Ionicons';
import SafeInputView from "../../components/Common/SafeInputView";
import axios from "axios";
import CommentList from "../../components/FeedComment/CommentList"; //댓글 영역
import CommentInputSheet from "../../components/FeedComment/CommentInputSheet";
import { useUserState } from "../../contexts/UserContext";
import { useScale } from "../../hooks/useScale";

const API_BASE = ""; //주소

const textMap = {
    recommend: '책 추천',
    question: '질문',
    talk: '잡담',
    environment: '서점 / 도서관',
    etc: '기타'
};

const FeedDetailScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const route = useRoute();

    const [user] = useUserState(); //사용자 정보 불러오기

    //CommentList ref 연결(댓글 등록 시 스크롤 이동)
    const commentListRef = useRef(null);

    //미션-옵션메뉴
    const [visible, setVisible] = useState(false);
    const openMenu = () => setVisible(true);
    const closeMenu = () => setVisible(false);

    const { postId, profileUri, nickname, userId } = route.params || {};

    //본문 관리
    const [post, setPost] = useState(null);
    // 댓글 관리
    const [comments, setComments] = useState([]);

    //댓글 바텀시트
    const commentSheetRef = useRef(null);
    const [replyTarget, setReplyTarget] = useState(null);


    //화면 진입 시 조회수 증가
    useEffect(() => {
        const increaseViewCount = async () => {
            try {
                await axios.post(`${API_BASE}/free/post/${postId}/view`);
            } catch (err) {
                console.error("조회수 증가 실패:", err);
            }
        };

        increaseViewCount();
    }, [postId]); // 게시글 아이디가 바뀔 때만 실행


    // 게시글 + 댓글 통합 요청
    useEffect(() => {
        const fetchPostDetail = async () => {
            try {
                const res = await axios.get(`${API_BASE}/free/post/${postId}/detail/${user.u_idx}`);
                setPost(res.data.post);
                setComments(res.data.comments);
            } catch (err) {
                console.error("피드 상세 불러오기 실패:", err);
            }
        };
        fetchPostDetail();
    }, [postId]);

    const refreshComments = async () => {
        const res = await axios.get(`${API_BASE}/free/post/${postId}/detail/${user.u_idx}`);
        setPost(res.data.post);      // comment_count 갱신
        setComments(res.data.comments || []);
    };


    //게시글 좋아요
    const handlePostToggleLike = async () => {
        try {
            const res = await axios.post(`${API_BASE}/free/post/${postId}/like`, {
                userIdx: user.u_idx,
            });

            // liked 상태 반영 + 카운트 갱신
            setPost((prev) => ({
                ...prev,
                liked: res.data.liked,
                like_count: prev.like_count + (res.data.liked ? 1 : -1),
            }));
        } catch (err) {
            console.error("좋아요 토글 실패:", err);
        }
    };

    /* 댓글 등록 */
    const handleSubmitComment = async (text, parentId) => {
        try {
            const res = await axios.post(`${API_BASE}/free/comments`, {
                postId,
                text,
                parentId,
                userIdx: user.u_idx,
            });
            const newComment = res.data;
            await refreshComments();

            commentSheetRef.current?.resetMode();

        } catch (err) {
            console.error("댓글 등록 실패:", err);
        }
    };


    /* 댓글 좋아요 누르기 */
    const handleToggleLike = async (commentId, liked) => {
        try {
            const res = await axios.post(`${API_BASE}/free/comments/${commentId}/like`, {
                userIdx: user.u_idx,
            });
            const newLiked = res.data.liked;

            // 상태 업데이트
            setComments((prev) =>
                prev.map((c) =>
                    c.id === commentId
                        ? { ...c, liked: newLiked } // toggle 반영
                        : {
                            ...c,
                            replies: c.replies?.map((r) =>
                                r.id === commentId ? { ...r, liked: newLiked } : r
                            ),
                        }
                )
            );
        } catch (err) {
            console.error("좋아요 토글 실패:", err);
        }
    };

    /* 댓글 삭제  */
    const handleDelete = async (commentId) => {
        try {
            const res = await axios.delete(`${API_BASE}/free/comments/${commentId}/${user.u_idx}`);
            refreshComments(); // 목록 갱신
        } catch (error) {
            console.error("삭제 실패:", error.response?.data || error.message);
        }
    };

    /* '답글 달기' 눌렀을 때(댓글창 나오는거) */
    const handleReplyPress = (targetComment) => {
        setReplyTarget(targetComment);
        commentSheetRef.current?.setReplyMode(targetComment);
    };

    /* 모드 리셋 (예: 시트 바깥 누르거나 완료 시) */
    const handleReset = () => {
        setReplyTarget(null);
        commentSheetRef.current?.resetMode();
    };

    if (!post)
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="small" color={GRAY.DEFAULT} />
            </View>
        );


    // --- 본문 UI (FlatList의 Header로 감쌀 부분) ---
    const renderHeader = () => (
        <View style={{ paddingHorizontal: 20, backgroundColor: WHITE }}>
            <View style={styles.Header}>
                <PostHeader profileUri={profileUri} nickname={nickname} userId={userId} />
                
            </View>

            <View style={{ marginTop: 15 }}>
                <Chips
                    keyword={textMap[post.category]}
                    styles={{
                        container: {
                            borderWidth: 0,
                            backgroundColor: "#EBF9FF",
                            height: verticalScale(25),
                        },
                        keyword: {
                            color: PRIMARY.DEFAULT,
                            paddingVertical: verticalScale(5),
                            paddingHorizontal: scale(6),
                            fontSize: moderateScale(12),
                            fontWeight: "500",
                        },
                    }}
                />
            </View>

            <View style={{ marginTop: 20 }}>
                <Text style={[styles.titleStyle, { fontSize: moderateScale(20) }]}>{post.title}</Text>
                {post.blocks.map((block, index) => {
                    if (block.type === "text") {
                        return (
                            <Text key={index} style={[styles.textStyle, {
                                fontSize: moderateScale(16),
                                lineHeight: verticalScale(24),
                            }]}>
                                {block.value}
                            </Text>
                        );
                    } else if (block.type === "book") {
                        const { cover, title, author, publisher, isbn13 } = block.data;
                        return (
                            <NavigateBook
                                key={index}
                                coverUri={cover}
                                title={title}
                                author={author}
                                publisher={publisher}
                                isbn13={isbn13}
                            />
                        );
                    } else return null;
                })}

                <View style={styles.ActionAndTime}>
                    <PostAction
                        heart={post.like_count}
                        comment={post.comment_count}
                        hits={post.view_count}
                        liked={post.liked}
                        onToggleLike={handlePostToggleLike}
                    />
                    <PostTime time={post.time} />
                </View>
            </View>
        </View>
    );

    return (

        <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
            <View style={[styles.backHeader, { paddingTop: top }]}>
                <BackButton />
            </View>
            <View style={[styles.container, { backgroundColor: GRAY.BRIGHT }]}>
                <FlatList
                    ref={commentListRef}
                    data={comments}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <CommentList
                            comments={[item]}
                            onReplyPress={handleReplyPress}
                            onToggleLike={handleToggleLike}
                            onDelete={handleDelete}
                        />
                    )}
                    ListHeaderComponent={renderHeader}
                    ListEmptyComponent={
                        <View style={{ height: verticalScale(100), width: '100%' }}>
                            <Text style={{ marginTop: verticalScale(50), textAlign: 'center', color: GRAY.DEFAULT }}>
                                첫 댓글을 남겨주세요.
                            </Text>
                        </View>
                    }
                    contentContainerStyle={{
                        paddingBottom: bottom * 2.5,
                        backgroundColor: GRAY.BRIGHT,
                    }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    bounces={false}
                />

                <CommentInputSheet
                    ref={commentSheetRef}
                    onSubmit={handleSubmitComment}
                    onReset={handleReset}
                />
            </View>
       </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WHITE,
        overflow: 'visible',
    },
    backHeader: {
        marginLeft: 15,
        marginBottom: 10,
    },
    Header: {
        marginTop: 15,
        flexDirection: 'row',        
        alignItems: 'center',      
        justifyContent: 'space-between'
    },
    titleStyle: {
        fontWeight: '600',
        color: BLACK,
        marginBottom: 15,
    },
    textStyle: {
        fontWeight: '400',
        color: BLACK,
    },
    ActionAndTime: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 20,
    },

    //바텀시트 테스트
    content: {
        flex: 1,
        alignItems: 'center',
        padding: 20,
    },
});

export default FeedDetailScreen;