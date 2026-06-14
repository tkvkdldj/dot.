//100일 글쓰기 달력 보기
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Calendar } from "react-native-calendars";
import { LocaleConfig } from "react-native-calendars";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../colors";
import { useState, useEffect } from "react";
import { useScale } from "../../hooks/useScale";
import Octicons from '@expo/vector-icons/Octicons';
import { MainRoutes, ContentRoutes } from "../../navigations/routes";
import AlertModal from "../../components/Common/AlertModal";
import { useUserState } from "../../contexts/UserContext";
import axios from "axios";

// 한글 설정
LocaleConfig.locales['kr'] = {
    monthNames: ['01 January', '02 February', '03 March', '04 April', '05 May', '06 June', '07 July', '08 August', '09 September', '10 October',
        '11 November', '12 December'],
    monthNamesShort: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    dayNames: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
    dayNamesShort: ['일', '월', '화', '수', '목', '금', '토']
};
LocaleConfig.defaultLocale = 'kr';

const API_BASE = '';

const CalendarScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();
    const [user] = useUserState();

    const [markedDates, setMarkedDates] = useState({});
    const [calendarMonths, setCalendarMonths] = useState([]);

    //날짜별 데이터
    const [diaryDate, setDiaryDate] = useState([]);
    const [cycleStartDate, setCycleStartDate] = useState(null);

    //포인트 메꾸기를 위한 날짜 선택
    const [selectedDayNo, setSelectedDayNo] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedDay, setSelectedDay] = useState(null);


    //모달
    const [modalVisible, setModalVisible] = useState(false);
    const [alertVisible, setAlertVisible] = useState(false);

    // 백엔드에서 날짜 데이터를 가져오는 함수
    const fetchDiaryDates = async () => {
        try {
            const res = await axios.get(`${API_BASE}/hundred/status`, {
                params: { userId: user.u_idx }
            });

            const dates = res.data.dates;
            setDiaryDate(dates);

            if (!dates || dates.length === 0) return;

            // startDate는 첫 번째 데이터의 date
            const startDate = new Date(dates[0].date);
            setCycleStartDate(startDate);

            // endDate는 startDate 기준 100일 후
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 99); // 100일 (시작일 포함)

            const marked = {};

            // 백엔드 데이터를 객체로 변환
            const diaryMap = {};
            dates.forEach(item => {
                diaryMap[item.date] = item.status;
            });

            // 날짜 범위 내 모든 날짜를 순회하면서 마킹
            let currentDate = new Date(startDate);

            while (currentDate <= endDate) {
                const dateString = currentDate.toISOString().split('T')[0];
                const status = diaryMap[dateString] || 'ABSENT';

                // status에 따라 스타일 설정
                let markedStyle = {};
                switch (status) {
                    case 'WRITTEN':
                        markedStyle = {
                            selected: true,
                            selectedColor: PRIMARY.DEFAULT,
                        };
                        break;
                    case 'MAKEUP':
                        markedStyle = {
                            selected: true,
                            selectedColor: WHITE,
                            customStyles: {
                                container: {
                                    borderWidth: 1,
                                    borderRadius: scale(45) * 0.5,
                                    borderColor: PRIMARY.DEFAULT,
                                },
                            },
                        };
                        break;
                    case 'ABSENT':
                        markedStyle = {
                            selected: true,
                            selectedColor: WHITE,
                            customStyles: {
                                container: {
                                    borderWidth: 1,
                                    borderRadius: scale(45) * 0.5,
                                    borderColor: GRAY.LIGHT,
                                },
                            },
                        };
                        break;
                }

                marked[dateString] = markedStyle;

                // 다음 날로 이동
                currentDate.setDate(currentDate.getDate() + 1);
            }

            setMarkedDates(marked);

            // 달력에 표시할 월 목록 생성
            const months = [];
            const start = new Date(startDate);
            const end = new Date(endDate);

            // 시작 월의 첫날부터
            let current = new Date(start.getFullYear(), start.getMonth(), 1);
            // 종료 월의 첫날까지
            const endMonthFirstDay = new Date(end.getFullYear(), end.getMonth(), 1);

            while (current <= endMonthFirstDay) {
                const yearMonth = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-01`;
                months.push(yearMonth);
                current.setMonth(current.getMonth() + 1);
            }

            setCalendarMonths(months);
        } catch (error) {
            console.error('날짜 데이터를 가져오는데 실패했습니다:', error);
        }
    };

    useEffect(() => {
        if (!user?.u_idx) return;
        fetchDiaryDates();
    }, [user?.u_idx]);

    useEffect(() => {
        console.log('diaryDate updated:', diaryDate);
    }, [diaryDate]);


    const onDayPress = (day) => {
        // markedDates에서 해당 날짜의 status 확인
        const dateString = day.dateString;
        const selectedDate = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 미래 날짜 차단
        if (selectedDate > today) {
            return;
        }

        // cycle_start 이전 차단
        if (cycleStartDate && selectedDate < cycleStartDate) {
            return;
        }


        // 백엔드 데이터에서 해당 날짜의 status 찾기
        const selectedDateData = diaryDate.find(item => item.date === dateString);
        const status = selectedDateData?.status || 'ABSENT';

        setSelectedDate(dateString);
        setSelectedDayNo(selectedDateData?.day_no);

        const splitDate = dateString.split('-');
        setSelectedDay(splitDate[2]);

        // ABSENT인 경우 모달 표시
        if (status === 'ABSENT') {
            setModalVisible(true);
            return;
        }

        // 나머지 경우는 기존대로 네비게이션 이동
        const date = new Date(day.dateString);
        const dayOfWeek = date.getDay();
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        const dayName = dayNames[dayOfWeek];

        navigation.navigate(MainRoutes.MISSION_STACK, {
            screen: 'CalendarDetail',
            params: {
                date: day.dateString,
                dayName: dayName,
            },
        });
    };

    // 커스텀 헤더 컴포넌트
    const CustomHeader = ({ month, addMonth }) => {
        const monthNumber = String(month.getMonth() + 1).padStart(2, '0');
        const year = month.getFullYear();

        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        const monthName = monthNames[month.getMonth()];

        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];

        return (
            <View>
                {/* 월/년도 헤더 */}
                <View style={customHeaderStyles.container}>
                    <Text style={[customHeaderStyles.monthText, {
                        fontSize: moderateScale(24),
                        fontWeight: '600',
                        color: BLACK
                    }]}>
                        {monthNumber} {monthName}
                    </Text>
                    <Text style={[customHeaderStyles.yearText, {
                        fontSize: moderateScale(14),
                        fontWeight: '400',
                        color: GRAY.DARK
                    }]}>
                        {year}
                    </Text>
                </View>

                {/* 요일 헤더 */}
                <View style={customHeaderStyles.dayNamesContainer}>
                    {dayNames.map((day, index) => (
                        <Text
                            key={index}
                            style={[customHeaderStyles.dayName, { fontSize: moderateScale(14) }]}
                        >
                            {day}
                        </Text>
                    ))}
                </View>
            </View>
        );
    };


    return (
        <>
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <View style={styles.backHeader}>
                    <BackButton
                        onPress={() => {
                            navigation.navigate(MainRoutes.CONTENT_TAB, {
                                screen: ContentRoutes.MISSION_HOME,
                            });
                        }}
                    />
                </View>

                <ScrollView
                    contentContainerStyle={{ paddingTop: 15 }}
                    bounces={false}
                >
                    <View style={{ marginBottom: bottom }}>
                        {/* 표시 설명 */}
                        <View style={styles.markBox}>
                            <View style={[styles.writeDone, {
                                width: scale(16),
                                height: scale(16),
                                borderRadius: scale(16) * 0.5,
                            }]} />
                            <Text style={[styles.markTitle, {
                                fontSize: moderateScale(12),
                            }]}>작성 완료</Text>
                            <View style={[styles.fillDone, {
                                width: scale(16),
                                height: scale(16),
                                borderRadius: scale(16) * 0.5,
                            }]} />
                            <Text style={[styles.markTitle, {
                                fontSize: moderateScale(12),
                            }]}>메꾸기 완료</Text>
                            <View style={[styles.writeNo, {
                                width: scale(16),
                                height: scale(16),
                                borderRadius: scale(16) * 0.5,
                            }]} />
                            <Text style={[styles.markTitle, {
                                fontSize: moderateScale(12)
                            }]}>작성 안함</Text>
                        </View>

                        {/* 동적으로 생성되는 달력들 */}
                        {calendarMonths.map((month, index) => (
                            <View key={month} style={index > 0 ? { marginTop: 20 } : {}}>
                                <Calendar
                                    current={month}
                                    markedDates={markedDates}
                                    onDayPress={onDayPress}
                                    customHeader={CustomHeader}
                                    hideDayNames={true}
                                    markingType={'custom'}
                                    theme={{
                                        selectedDayTextColor: BLACK,
                                        textSectionTitleColor: BLACK,
                                        textDayFontWeight: '400',
                                        textDayFontSize: moderateScale(19),
                                        textDayStyle: { color: BLACK },
                                        arrowColor: 'transparent',
                                        disabledArrowColor: 'transparent',
                                        'stylesheet.day.basic': {
                                            base: {
                                                width: scale(45),
                                                height: scale(45),
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            },
                                            selected: {
                                                backgroundColor: PRIMARY.DEFAULT,
                                                borderRadius: scale(45) * 0.5,
                                                width: scale(45),
                                                height: scale(45),
                                            },
                                        },
                                        'stylesheet.calendar.main': {
                                            week: {
                                                marginTop: 4,
                                                marginBottom: 5,
                                                flexDirection: 'row',
                                                justifyContent: 'space-around',
                                            },
                                        },
                                    }}
                                    renderArrow={() => null}
                                    hideExtraDays={true}
                                />
                            </View>
                        ))}
                    </View>
                </ScrollView>
            </View>

            <AlertModal
                visible={modalVisible}
                title={`참여하지 못한 ${selectedDay}일에 대해\n10p를 사용하여 메꾸시겠어요?`}
                message={"하루를 메꾸는 데에 10p가 사용돼요."}
                showCancelButton={true}
                onConfirm={async () => {
                    setModalVisible(false);
                    try {
                        await axios.post(`${API_BASE}/hundred/makeup`, {
                            userId: user.u_idx,
                            dayNo: selectedDayNo,
                            date: selectedDate
                        });
                        setAlertVisible(true);
                        fetchDiaryDates(); //메꾼 후 캘린더 갱신
                    }
                    catch (error) {
                        console.log("메꾸기 error : ", error);
                    }
                    setAlertVisible(true);
                }}
                onCancel={() => {
                    setModalVisible(false);
                }}
                confirmText="메꾸기"
            />
            <AlertModal
                visible={alertVisible}
                title={"메꾸기 성공!"}
                message={"다시 차근 차근\n100일까지 꼭 채워보세요!"}
                autoClose={true}
                autoCloseDuration={1000}
                onConfirm={() => {
                    setAlertVisible(false);
                }}
            />
        </>
    );

};

const customHeaderStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    monthText: {},
    yearText: {},
    dayNamesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 10,
    },
    dayName: {
        flex: 1,
        textAlign: 'center',
        fontWeight: '400',
        color: BLACK,
    },
});


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    //표시설명
    markBox: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
        alignSelf: 'flex-end',
        marginRight: 15,
        marginBottom: 25,
    },
    writeDone: {
        backgroundColor: PRIMARY.DEFAULT
    },
    fillDone: {
        backgroundColor: WHITE,
        borderWidth: 1,
        borderColor: PRIMARY.DEFAULT,
    },
    writeNo: {
        backgroundColor: WHITE,
        borderWidth: 1,
        borderColor: GRAY.LIGHT,
    },
    markTitle: {
        color: GRAY.DARK,
        fontWeight: '500'
    },
});

export default CalendarScreen;