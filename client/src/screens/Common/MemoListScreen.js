//타이머 도중 - 메모 작성 리스트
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
import axios from "axios";
import { useState, useEffect } from "react";
import { MainRoutes } from "../../navigations/routes";


const MemoListScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const route = useRoute();

    const { m_idx, book_title } = route.params || {};

    const [memos, setMemos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMemos = async () => {
            try {
                const res = await axios.get(`주소/timer-logs/memo/${m_idx}`);
                setMemos(res.data);
            } catch (err) {
                console.error("Failed to load memos:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchMemos();
    }, [m_idx]);

    const renderMemoItem = ({ item }) => (
        <View style={{ marginBottom: verticalScale(20) }}>
            <Text style={styles.dateText}>{item.time}</Text>

            <View style={{
                marginTop: verticalScale(10),
                flexDirection: 'column',
                backgroundColor: GRAY.BRIGHT,
                width: scale(370),
                justifyContent: 'flex-start',
                padding: scale(15),
                borderRadius: 4,
            }}>
                <Text style={styles.bookText}>{item.rm_quote}</Text>
            </View>

            <View style={{ marginTop: verticalScale(20) }}>
                <Text style={styles.readTitle}>내 메모</Text>
                <Text style={styles.reviewText}>{item.rm_memo}</Text>
            </View>

            <View style={{
                marginTop: verticalScale(20),
                width: '100%',
                alignSelf: 'center',
                height: 1,
                backgroundColor: GRAY.LIGHT,
            }} />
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
                    <Text style={styles.headerTitle}>메모</Text>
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

            {/* 메모 영역 */}
            <FlatList
                data={memos}
                keyExtractor={(item) => item.rm_id.toString()}
                renderItem={renderMemoItem}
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
    //카드
    dateText: {
        fontSize: moderateScale(12),
        color: GRAY.DEFAULT,
        fontWeight: '600'
    },
    bookText: {
        fontSize: moderateScale(14),
        color: BLACK,
        fontWeight: '400',
        lineHeight: verticalScale(24),
    },
    readTitle: {
        fontSize: moderateScale(12),
        color: GRAY.DEFAULT,
        fontWeight: '500',
        marginBottom: verticalScale(10),
    },
    reviewText: {
        fontSize: moderateScale(14),
        color: BLACK,
        fontWeight: '400',
        lineHeight: verticalScale(24),
    }


});

export default MemoListScreen;