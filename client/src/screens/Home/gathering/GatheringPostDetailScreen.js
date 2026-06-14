//모임 포스트 상세화면
import {
    View, StyleSheet, Text, TouchableOpacity, Pressable, FlatList,
    ActivityIndicator, KeyboardAvoidingView, Platform
} from "react-native";
import BackButton from "../../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useScale } from "../../../hooks/useScale";
import { BLACK, WHITE, GRAY } from "../../../colors";
import { useUserState } from "../../../contexts/UserContext";
import { useRef, useMemo, useState, useCallback, useEffect } from "react";
import axios from "axios";
import CommentInputSheet from "../../../components/FeedComment/CommentInputSheet";
import CommentList from "../../../components/FeedComment/CommentList";
import NavigateBook from "../../../components/Feed/NavigateBook";
import PostHeader from "../../../components/Feed/PostHeader";
import PostAction from "../../../components/Feed/PostAction";
import PostTime from "../../../components/Feed/PostTime";

const API_BASE = ""; //주소

const GatheringPostDetailScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();
    const router = useRoute();

    const [user] = useUserState(); //사용자 정보 불러오기
    const { postId, profileUri, nickname, userId } = router.params || {};

    //CommentList ref 연결
    const commentListRef = useRef(null);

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
                await axios.post(`${API_BASE}/gathering/post/${postId}/view`);
               
            } catch (err) {
                console.error("조회수 증가 실패:", err);
            }
        };

        increaseViewCount();
    }, [postId]); 

    // 게시글 + 댓글 통합 요청
    useEffect(() => {
        const fetchPostDetail = async () => {
            try {
                const res = await axios.get(`${API_BASE}/gathering/post/${postId}/detail/${user.u_idx}`);
                setPost(res.data.post);
                setComments(res.data.comments);
                
            } catch (err) {
                console.error("피드 상세 불러오기 실패:", err);
            }
        };
        fetchPostDetail();
    }, [postId]);

    const refreshComments = async () => {
        const res = await axios.get(`${API_BASE}/gathering/post/${postId}/detail/${user.u_idx}`);
        setPost(res.data.post);  
        setComments(res.data.comments || []);
    };


    //게시글 좋아요
    const handlePostToggleLike = async () => {
        try {
            const res = await axios.post(`${API_BASE}/gathering/post/${postId}/like`, {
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
            const res = await axios.post(`${API_BASE}/gathering/comments`, {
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
            const res = await axios.post(`${API_BASE}/gathering/comments/${commentId}/like`, {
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
            const res = await axios.delete(`${API_BASE}/gathering/comments/${commentId}/${user.u_idx}`);
            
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
            <View style={[styles.container, { paddingTop: top}]}>

                <View style={[styles.backHeader, { paddingHorizontal: scale(20) }]}>
                    <BackButton />
                    <Pressable
                        onPress={() => {

                        }}
                    >
                    </Pressable>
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
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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

export default GatheringPostDetailScreen;