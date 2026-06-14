//타이머 끝나고 나는 독후감
import {
    View, StyleSheet, Text, TouchableOpacity,
    Pressable, FlatList, ActivityIndicator
} from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { fontScale } from "../../fontScale";
import BellIcon from "../../../assets/icons//bell.svg";
import { GRAY, BLACK, WHITE } from "../../colors";
import { scale, moderateScale, verticalScale } from "../../scale";
import ProgressBar from "../../components/Common/ProgressBar";
import { useEffect, useState } from "react";
import { useUserState } from "../../contexts/UserContext";
import axios from "axios";
import { MainRoutes } from "../../navigations/routes";

const ReportListScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const route = useRoute();

    const [user] = useUserState(); //사용자 정보 불러오기
    const { m_idx, book_title } = route.params || {};

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    const userIdx = user.u_idx;

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const res = await axios.get(`주소/read-logs/${userIdx}/${m_idx}`);
                if (res.data.ok) {
                    setReports(res.data.data);
                }
            } catch (err) {
                console.error("Failed to load reports:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, [userIdx, m_idx]);

    const formatDuration = (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours.toString().padStart(2, '0')}H ${minutes.toString().padStart(2, '0')}M`;
    };

    const renderReportItem = ({ item }) => (
        <View style={{ marginBottom: verticalScale(20) }}>
            {/* 날짜 */}
            <Text style={styles.dateText}>{item.r_created_at}</Text>

            {/* 독서시간 & 진도율 */}
            <View style={{ flexDirection: 'row', gap: 5, alignSelf: 'center' }}>
                {/* 독서시간 */}
                <View style={styles.timeBox}>
                    <View style={{ marginTop: verticalScale(10) }}>
                        <Text style={styles.readTitle}>독서시간</Text>
                        <Text style={styles.timeText}>{formatDuration(item.r_duration)}</Text>
                    </View>
                </View>

                {/* 독서진도율 */}
                <View style={styles.progressBox}>
                    <View style={{ marginTop: verticalScale(10) }}>
                        <Text style={[styles.readTitle, { marginBottom: verticalScale(15) }]}>
                            독서 진도율
                        </Text>
                        <ProgressBar
                            value={item.pagesRead}
                            total={item.totalPage}
                            height={verticalScale(4)}
                            radius={8}
                            trackColor={GRAY.LIGHT}
                            fillColor={BLACK}
                            showLabel={false}
                        />
                    </View>
                </View>
            </View>

            {/* 리뷰 */}
            {item.review && (
                <View style={{ marginTop: verticalScale(20) }}>
                    <Text style={styles.reviewText}>{item.review}</Text>
                </View>
            )}

            {/* 구분선 */}
            <View style={styles.separator} />
        </View>
    );

    if (loading) {
        return <ActivityIndicator size="small" color={GRAY.DEFAULT} style={{ marginTop: 100 }} />;
    }


    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            {/* 헤더 영역 */}
            <View style={styles.backHeader}>
                <BackButton />
                <View style={{ flexDirection: 'column', alignItems: 'center' }}>
                    <Text style={styles.headerTitle}>독후감</Text>
                    <Text style={styles.bookTitle}>{"<" + book_title + ">"}</Text>
                </View>
                <Pressable onPress={
                    () => {
                        navigation.navigate(MainRoutes.ALARM);
                    }
                }>
                    <BellIcon width={40} height={24} />
                </Pressable>
            </View>

            {/* 독후감 영역 */}
            <FlatList
                data={reports}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderReportItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ marginTop: verticalScale(20) }}
            />

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    //상단 제목
    headerTitle: {
        fontSize: moderateScale(16),
        color: BLACK,
        fontWeight: '600',
    },
    bookTitle: {
        fontSize: moderateScale(12),
        color: GRAY.SHADE,
        fontWeight: '400'
    },
    //독후감 카드
    dateText: {
        fontSize: moderateScale(12),
        color: GRAY.DEFAULT,
        fontWeight: '600'
    },
    readTitle: {
        fontSize: moderateScale(12),
        color: GRAY.DEFAULT,
        fontWeight: '500',
        marginBottom: verticalScale(5),
    },
    timeText: {
        fontSize: moderateScale(24),
        color: BLACK,
        fontWeight: '400',
    },
    timeBox: {
        marginTop: verticalScale(10),
        backgroundColor: GRAY.BRIGHT,
        height: verticalScale(62),
        width: scale(115),
        justifyContent: "flex-start",
        paddingHorizontal: scale(5),
        borderRadius: 4,
    },
    progressBox: {
        marginTop: verticalScale(10),
        backgroundColor: GRAY.BRIGHT,
        height: verticalScale(62),
        width: scale(251),
        justifyContent: "flex-start",
        paddingHorizontal: scale(5),
        borderRadius: 4,
    },
    reviewText: {
        fontSize: moderateScale(14),
        color: BLACK,
        fontWeight: "400",
        lineHeight: verticalScale(22),
    },
    separator: {
        marginTop: verticalScale(20),
        width: "100%",
        alignSelf: "center",
        height: 1,
        backgroundColor: GRAY.LIGHT,
    },

});

export default ReportListScreen;