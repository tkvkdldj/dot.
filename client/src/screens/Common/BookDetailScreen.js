//도서 상세페이지 -> 홈 검색/마이페이지 내 서재?/자유 피드 도서 선택
import {
    View, Text, StyleSheet, ScrollView, useWindowDimensions,
    Image, ActivityIndicator, TouchableOpacity,
    Pressable
} from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useState, useMemo } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import BackButton from "../../components/Common/BackButton";
import BellIcon from "../../../assets/icons//bell.svg";
import ProgressBar from "../../components/Common/ProgressBar";
import { GRAY, WHITE, BLACK } from "../../colors";
import CheckIcon from "../../../assets/icons/checkmark.svg";
import OpenBookIcon from "../../../assets/icons/unfold_book.svg";
import AntDesign from '@expo/vector-icons/AntDesign';
import axios from "axios";
import { useUserState } from "../../contexts/UserContext";
import { scale, moderateScale, verticalScale } from "../../scale";
import { MainRoutes } from "../../navigations/routes";
import AlertModal from "../../components/Common/AlertModal";

const API_BASE = ""; //주소

const BookDetailScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute();
    const { height: SCREEN_H, width: SCREEN_W } = useWindowDimensions();

    const [user] = useUserState(); //사용자 정보 불러오기

    const isbn13 = route?.params?.isbn;

    // 화면의 70%를 최소 높이로 보장
    const HERO_MIN_H = Math.floor(SCREEN_H * 0.7);
    // 표지는 화면 비율에 맞춰 유동 높이 (원하면 숫자만 조정)
    const COVER_H = Math.floor(SCREEN_H * 0.52);

    //모달
    const [modalVisible, setModalVisible] = useState(false);

    // 상태
    const [book, setBook] = useState(null); // {title, author, cover, description, categoryName, publisher, ...}
    const [userData, setUserData] = useState(null); // { inLibrary, progress, reviews }
    const [loading, setLoading] = useState(true);
    const [errBook, setErrBook] = useState(null);
    const [errUser, setErrUser] = useState(null);


    useEffect(() => {
        if (!isbn13) {
            setErrBook("잘못된 접근: ISBN 없음");
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        (async () => {
            setLoading(true);
            setErrBook(null);
            setErrUser(null);

            const bookReq = axios.get(`${API_BASE}/books/detail`, {
                params: { isbn13 },
                signal: controller.signal,
                timeout: 7000,
            });

            const userReq = axios.get(`${API_BASE}/book-detail/users/${user.u_idx}/books/${isbn13}/log`, {
                // 위에서 만들었던 내 진도/리뷰 API (userId=1 하드코딩 예시)
                params: { reviewsLimit: 1 }, //리뷰 최신 1건만
                signal: controller.signal,
                timeout: 7000,
            });

            const [bookRes, userRes] = await Promise.allSettled([bookReq, userReq]);

            if (bookRes.status === "fulfilled") {
                setBook(bookRes.value.data?.data || null); //알라딘에서 가져온 책정보
                console.log(bookRes.value.data?.data);
            } else {
                setErrBook("도서 기본 정보를 불러오지 못했어요.");
                setBook(null);
            }

            if (userRes.status === "fulfilled") {
                setUserData(userRes.value.data?.data || null); //내 책장에 있는지 가져오는 정보
            } else {
                // 내 데이터 실패해도 화면은 뜨게
                setErrUser("내 진도/리뷰를 불러오지 못했어요.");
                setUserData(null);
            }

            setLoading(false);
        })();

        return () => controller.abort();
    }, [isbn13]);

    if (loading) {
        return (
            <View style={[styles.center, { paddingTop: top + 10, backgroundColor: WHITE }]}>
                <ActivityIndicator />
            </View>
        );
    }

    const inLibrary = !!userData?.inLibrary;

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.header}>
                <BackButton />
                <Pressable onPress={
                    () => {
                        navigation.navigate(MainRoutes.ALARM);
                    }
                }>
                    <BellIcon width={40} height={24} />
                </Pressable>
            </View>
            <ScrollView
                style={{ backgroundColor: WHITE }}
                contentContainerStyle={{ paddingBottom: bottom }}
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                {/* 상단 영역(제목/저자/표지/액션) - 회색 배경 + 화면 70% 최소 높이 */}
                <View style={[styles.hero, { minHeight: HERO_MIN_H }]}>
                    {/* 제목/저자/출판사 */}
                    <View style={styles.metaBox}>
                        <Text style={styles.title}>{book.title || "-"}</Text>
                        <Text style={styles.subText}>
                            {(book?.author ?? "-")}{book?.publisher ? ` | ${book.publisher}` : ""}
                        </Text>
                    </View>

                    {/* 표지 */}
                    <View style={[styles.cover, { height: COVER_H }]}>
                        {book.cover ? (
                            <Image
                                source={{ uri: book.cover }}
                                style={{ width: "100%", height: "100%" }}
                                resizeMode="cover"
                            />
                        ) : (
                            // 커버가 없을 때 플레이스홀더
                            <View style={{ flex: 1, backgroundColor: GRAY.DARK }} />
                        )}
                    </View>

                    {/* 액션 */}
                    <View style={styles.actions}>
                        <Pressable
                            style={styles.actionItem}
                            onPress={async () => {
                                if (inLibrary) return; // 이미 내 서재에 있으면 동작 안 함

                                try {
                                    const res = await axios.post(`${API_BASE}/library/add`, {
                                        m_u_idx: user.u_idx,
                                        m_isbn: isbn13,
                                        m_title: book.title,
                                        m_author: book.author,
                                        m_publisher: book.publisher,
                                        m_page: book.itemPage,
                                        m_cover: book.cover,
                                    });

                                    if (res.data.ok) {
                                        const { m_idx } = res.data.data;

                                        setModalVisible(true);
                                        setUserData({
                                            inLibrary: true,
                                            bookId: m_idx,
                                            progress: { pagesRead: 0, totalPages: book.itemPage || 0 },
                                            reviews: [],
                                            memos: [],
                                        });
                                    } else {
                                        alert("추가 실패: " + (res.data.message || "알 수 없는 오류"));
                                    }
                                } catch (err) {
                                    console.error("내 서재 추가 실패:", err);
                                    alert("내 서재 추가 중 문제가 발생했습니다.");
                                }
                            }}
                        >
                            {inLibrary ? (
                                <CheckIcon width={scale(22)} height={scale(22)} />
                            ) : (
                                <AntDesign name="plus" color={BLACK} size={scale(30)} />
                            )}
                            <Text style={[styles.actionTitle, { marginTop: verticalScale(20) }]}>
                                내 서재에 추가
                            </Text>
                        </Pressable>


                        <Pressable
                            onPress={() => {
                                if (!inLibrary || !userData?.bookId) return;

                                navigation.navigate(MainRoutes.TIMER, {
                                    idx: userData.bookId,
                                });
                            }}
                            style={styles.actionItem}>
                            <View style={{ marginBottom: verticalScale(7) }}>
                                <OpenBookIcon />
                            </View>
                            <Text style={styles.actionTitle}>바로 읽으러 가기</Text>
                        </Pressable>
                    </View>
                </View>

                {/* 내 진도/리뷰 요약 — inLibrary일 때만 노출 */}
                {inLibrary && (
                    <View style={styles.cardsWrap}>
                        <View style={styles.card}>
                            <Text style={styles.cardTitle}>내 진도</Text>
                            <ProgressBar
                                value={userData.progress.pagesRead}
                                total={userData.progress.totalPages}
                                height={verticalScale(7)}
                                radius={8}
                                trackColor={GRAY.LIGHT}
                                fillColor={BLACK}
                                labelPosition="right"
                            />
                        </View>

                        <TouchableOpacity
                            style={styles.card}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate(
                                MainRoutes.MEMO_LIST,
                                {
                                    m_idx: userData?.bookId,
                                    book_title: book.title,
                                }
                            )}>
                            <Text style={styles.cardTitle}>내 메모</Text>
                            {userData?.memos?.length
                                ? userData.memos.map((r) => (
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        key={r.id}
                                        style={styles.cardYesText}>
                                        {r.memo || "(내용 없음)"}
                                    </Text>
                                ))
                                : <Text style={styles.cardNoText}>아직 등록된 메모가 없어요.</Text>}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.card}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate(
                                MainRoutes.REPORT_LIST,
                                {
                                    m_idx: userData?.bookId,
                                    book_title: book.title,
                                }
                            )}>
                            <Text style={styles.cardTitle}>내 독후감</Text>
                            {userData?.reviews?.length
                                ? userData.reviews.map((r) => (
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        key={r.id}
                                        style={styles.cardYesText}>
                                        {r.review || "(내용 없음)"}
                                    </Text>
                                ))
                                : <Text style={styles.cardNoText}>아직 등록된 독후감이 없어요.</Text>}
                        </TouchableOpacity>
                    </View>
                )}
                {/* 도서정보 */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>도서 정보</Text>
                    <Text style={styles.sectionText}>{book?.categoryName ?? "-"}</Text>
                </View>

                {/* 줄거리 */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>줄거리</Text>
                    <Text style={styles.sectionText}>{book?.description ?? "-"}</Text>
                </View>

                {/* 에러 표시 (있을 때만) */}
                {!!errBook && <Text style={styles.errText}>{errBook}</Text>}
                {!!errUser && <Text style={styles.errText}>{errUser}</Text>}
            </ScrollView>
            {/* 모달 */}
            <AlertModal
                visible={modalVisible}
                title={"알림"}
                message={"내 서재에 추가되었습니다!"}
                autoClose={true}
                autoCloseDuration={1000}
                onConfirm={() => {
                    setModalVisible(false);
                }}
            />
        </View>

    );
};


const styles = StyleSheet.create({
    center: { flex: 1, alignItems: "center", justifyContent: "center" },
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: scale(20),
        marginBottom: verticalScale(10),
    },
    hero: {
        backgroundColor: GRAY.BRIGHT,
        paddingBottom: verticalScale(25),
    },
    metaBox: {
        marginVertical: verticalScale(15),
        marginLeft: scale(25),
        marginRight: scale(25),
    },
    title: {
        fontSize: moderateScale(28),
        marginVertical: verticalScale(5),
        fontWeight: "400",
    },
    subText: {
        fontSize: moderateScale(16),
        marginTop: verticalScale(5),
        fontWeight: '400'
    },
    cover: {
        width: "87%",
        alignSelf: "center",
        backgroundColor: GRAY.DARK,
        overflow: "hidden",
    },
    actions: {
        marginTop: verticalScale(30),
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: 'center',
        paddingHorizontal: scale(15),
    },
    actionItem: {
        flexDirection: "column",
        alignItems: "center",
        justifyContent: 'center',
    },
    actionTitle: {
        fontSize: moderateScale(12),
        marginTop: verticalScale(10),
        fontWeight: "500"
    },
    cardsWrap: {
        alignItems: "center",
        justifyContent: "center",
        marginTop: 10,
    },
    card: {
        backgroundColor: GRAY.BRIGHT,
        borderWidth: 1,
        borderColor: GRAY.LIGHT,
        width: scale(370),
        height: verticalScale(89),
        borderRadius: 8,
        padding: scale(12),
    },
    cardTitle: {
        marginTop: verticalScale(7),
        marginBottom: verticalScale(10),
        fontSize: moderateScale(14),
        color: GRAY.DARK,
        fontWeight: '400',
    },
    cardNoText: {
        fontSize: moderateScale(14),
        fontWeight: '400',
        color: GRAY.DEFAULT,
    },
    cardYesText: {
        fontSize: moderateScale(14),
        fontWeight: '400',
        color: BLACK,
        width: scale(340),
    },
    section: {
        paddingHorizontal: scale(17),
        paddingVertical: verticalScale(16),
    },
    sectionTitle: {
        fontSize: moderateScale(16),
        fontWeight: "600",
        marginTop: 10,
        marginBottom: 8,
    },
    sectionText: {
        fontSize: moderateScale(14),
        fontWeight: '400',
        lineHeight: verticalScale(22)
    },
    errText: { color: "red", paddingHorizontal: 25, paddingBottom: 8 },
});

export default BookDetailScreen;