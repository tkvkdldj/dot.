//달력형 디테일 화면
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView, ActivityIndicator } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import Octicons from '@expo/vector-icons/Octicons';
import { useState, useEffect } from "react";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../colors";
import axios from "axios";
import { useUserState } from "../../contexts/UserContext";


const API_BASE = ""; //주소

const CalendarDetailScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();
    const [user] = useUserState();

    const route = useRoute();

    const [loading, setLoading] = useState(false);

    const { date, dayName } = route.params || {};
    const [selectedDate, setSelectedDate] = useState(date);
    const [weekDates, setWeekDates] = useState([]);

    //상세정보
    const [detailData, setDetailData] = useState([]);


    //상세정보 api
    const fetchCalendarDetail = async (targetDate) => {
        try {
            setLoading(true);

            const res = await axios.get(`${API_BASE}/hundred/detail`, {
                params: {
                    userId: user.u_idx,
                    date: targetDate,
                },
            });

            setDetailData(
                Array.isArray(res.data.items) ? res.data.items : []
            );
            console.log(res.data);
        } catch (err) {
            console.error(err);
            setDetailData([]); // 실패 시에도 배열 유지
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!date) return;

        generateWeekDates(date);
        fetchCalendarDetail(date);

    }, [date]);

    // 일주일 날짜 생성 (선택된 날짜를 중심으로)
    const generateWeekDates = (centerDate) => {
        const center = new Date(centerDate);
        const dates = [];

        // 중심 날짜 기준 앞뒤 3일씩
        for (let i = -3; i <= 3; i++) {
            const newDate = new Date(center);
            newDate.setDate(center.getDate() + i);

            const dateString = newDate.toISOString().split('T')[0];
            const day = newDate.getDate();
            const dayOfWeek = newDate.getDay();
            const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
            const dayName = dayNames[dayOfWeek];

            dates.push({
                dateString,
                day,
                dayName,
            });
        }

        setWeekDates(dates);
    };

    // 날짜 선택 핸들러
    const handleDatePress = (dateString) => {
        setSelectedDate(dateString);
    };

    // 선택된 날짜의 컨텐츠
    const renderContent = () => {
        //로딩
        if (loading) {
            return (
                <View style={[styles.contentContainer, { minHeight: verticalScale(200) }]}>
                    <ActivityIndicator />
                </View>
            );
        }

        // 선택된 날짜에 해당하는 데이터 찾기
        const safeDetailData = Array.isArray(detailData) ? detailData : [];

        const selectedData = safeDetailData.find(item => item.date === selectedDate);

        if (!selectedData) {
            return (
                <View style={styles.contentContainer}>
                    <Text style={styles.contentText}>데이터를 불러올 수 없습니다.</Text>
                </View>
            );
        }

        // status에 따른 렌더링
        switch (selectedData.status) {
            case "ABSENT":
                return (
                    <View style={[styles.contentContainer, { minHeight: verticalScale(200) }]}>
                        <Text style={[styles.contentText, {
                            marginTop: verticalScale(250), //강제
                            fontSize: moderateScale(16),
                            lineHeight: verticalScale(25),
                        }]}>
                            {"작성한 글이 없어요."}
                        </Text>
                    </View>
                );

            case "MAKEUP":
                return (
                    <View style={[styles.contentContainer, { minHeight: verticalScale(200) }]}>
                        <Text style={[styles.contentText,
                        {
                            marginTop: verticalScale(250), //강제
                            fontSize: moderateScale(16),
                            lineHeight: verticalScale(25),
                        }
                        ]}>
                            {"포인트를 사용해서 메꾼 날이에요."}
                        </Text>
                    </View>
                );

            case "WRITTEN":
                return (
                    <View style={{
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: verticalScale(10)
                    }}>
                        <Text style={[styles.writeDay,
                        {
                            marginTop: moderateScale(20),
                            fontSize: moderateScale(14),
                        }
                        ]}>{selectedData?.dayNo}일차</Text>
                        <Text style={[styles.writeTitle, { fontSize: moderateScale(32) }]}>{selectedData?.title}</Text>
                        <Text style={[styles.writeText, {
                            marginTop: verticalScale(10),
                            fontSize: moderateScale(14),
                            lineHeight: verticalScale(25),
                            width: scale(370)
                        }]}>{selectedData?.content}</Text>
                    </View>
                );

            case "OUT_OF_CYCLE":
                return (
                    <View style={[styles.contentContainer, { minHeight: verticalScale(200) }]}>
                        <Text style={[styles.contentText,
                        {
                            marginTop: verticalScale(250), //강제
                            fontSize: moderateScale(16),
                            lineHeight: verticalScale(25),
                        }
                        ]}>
                            {"미션 시작하기 전 날이에요."}
                        </Text>
                    </View>
                );

            default:
                return (
                    <View style={styles.contentContainer}>
                        <Text style={styles.contentText}>오류</Text>
                    </View>
                );
        }
    };

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={[styles.backHeader, {
                paddingHorizontal: scale(20),
            }]}>
                <BackButton />
            </View>
            {/* 날짜 선택 영역 */}
            <View style={[styles.dateBox, {
                gap: scale(18),
                marginTop: verticalScale(20),
                paddingTop: verticalScale(10),
                paddingBottom: verticalScale(25),
                width: scale(402),
                alignSelf: 'center'
            }]}>
                {weekDates.map((item) => {
                    const isSelected = item.dateString === selectedDate;

                    // 해당 날짜의 데이터 찾기
                    const safeDetailData = Array.isArray(detailData) ? detailData : [];
                    const dayData = safeDetailData.find(d => d.date === item.dateString);
                    const isWritten = dayData?.status === "WRITTEN";
                    const isMakeup = dayData?.status === "MAKEUP";

                    return (
                        <Pressable
                            key={item.dateString}
                            style={[
                                {
                                    paddingTop: verticalScale(8),
                                    borderRadius: 25,
                                },
                                isSelected && styles.dateItemSelected
                            ]}
                            onPress={() => handleDatePress(item.dateString)}
                        >

                            {/* 요일 */}
                            <Text style={[
                                styles.dateDayName,
                                {
                                    fontSize: moderateScale(16),
                                    width: scale(36),
                                    textAlign: 'center'
                                },

                                isSelected && styles.dateDayNameSelected
                            ]}>
                                {item.dayName}
                            </Text>

                            {/* 날짜 */}
                            <Text style={[
                                styles.dateDay,
                                {
                                    fontSize: moderateScale(16),
                                    marginTop: verticalScale(16),
                                    width: scale(36),
                                    height: scale(36),
                                    textAlign: 'center',
                                    paddingTop: verticalScale(8),
                                    borderRadius: 32,

                                },
                                isSelected && styles.dateDaySelected,
                                // 선택되지 않았을 때만 상태별 스타일 적용
                                !isSelected && isWritten && styles.dateItemWritten,
                                !isSelected && isMakeup && styles.dateItemMakedUp,
                            ]}>
                                {item.day}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
            {/* 컨텐츠 영역 */}
            <ScrollView>
                {renderContent()}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-between',
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dateBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: GRAY.BRIGHT,
    },
    dateItemSelected: {
        backgroundColor: BLACK,
    },
    dateDay: {
        fontWeight: '400',
        color: BLACK,
    },
    dateItemWritten: {
        backgroundColor: PRIMARY.DEFAULT,
    },
    dateItemMakedUp: {
        backgroundColor: GRAY.BRIGHT,
        borderWidth: 1,
        borderColor: PRIMARY.DEFAULT,
    },
    dateDaySelected: {
        color: WHITE,
        fontWeight: '400'
    },
    dateDayName: {
        fontWeight: '400',
        color: BLACK,
    },
    dateDayNameSelected: {
        color: WHITE,
        fontWeight: '400'
    },
    contentContainer: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    contentText: {
        color: GRAY.DARK,
    },
    writeDay: {
        fontWeight: '400',
        color: GRAY.DARK
    },
    writeTitle: {
        fontWeight: '400',
        color: BLACK
    },
    writeText: {
        fontWeight: '400',
        color: BLACK,

    }
});

export default CalendarDetailScreen;