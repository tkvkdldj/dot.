//사용자 독서 리포트
import { View, StyleSheet, Text, Pressable, ActivityIndicator } from "react-native";
import BackButton from "../../components/Common/BackButton";
import BellIcon from ".././../../assets/icons//bell.svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import { TabView, SceneMap } from "react-native-tab-view";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";
import ReportBox from "../../components/Mypage/ReportBox";
import { useState, useEffect } from "react";
import { useUserState } from "../../contexts/UserContext";
import axios from "axios";

const ReportScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [report, setReport] = useState(null);
    const [user] = useUserState();

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const res = await axios.get(
                    `주소/profile/report/${user.u_idx}`
                );
                setReport(res.data);
                console.log(res.data);
            } catch (err) {
                console.error("리포트 조회 실패:", err.response?.data || err);
            } finally {
                setLoading(false);
            }
        };

        if (user?.u_idx) {
            fetchReport();
        }
    }, [user?.u_idx]);


    // TabView 상태
    const [index, setIndex] = useState(0);
    const [routes] = useState([
        { key: "time", title: "독서 시간" },
        { key: "book", title: "읽은 책" },
        { key: "feed", title: "작성 글 수" },
        { key: "point", title: "획득 포인트" },
    ]);


    const TimeTab = () => {
        return (
            <ReportBox
                dataType="독서 시간"
                nicknm={report?.user.nickname}
                time={report?.time.total_seconds}
            />
        );
    };

    const BookTab = () => {
        return (
            <ReportBox
                dataType="읽은 책"
                nicknm={report?.user.nickname}
                books={report?.book.books}
                pages={report?.book.pages}
            />
        );
    };

    const FeedTab = () => {
        return (
            <ReportBox
                dataType="작성한 글"
                nicknm={report?.user.nickname}
                posts={report?.feed.posts}
            />
        );
    };

    const PointTab = () => {
        return (
            <ReportBox
                dataType="획득한 포인트"
                nicknm={report?.user.nickname}
                points={report?.point.points}
            />
        );
    };

    //탭 매핑
    const renderScene = SceneMap({
        time: TimeTab,
        book: BookTab,
        feed: FeedTab,
        point: PointTab,
    });

    //아이콘
    const TabCircle = ({ focused }) => (
        <View style={[styles.iconContainer]}>
            {focused ?
                <View style={{
                    width: scale(8),
                    height: scale(8),
                    borderRadius: scale(8) * 0.5,
                    backgroundColor: BLACK
                }} /> :
                <View style={{
                    width: scale(8),
                    height: scale(8),
                    borderRadius: scale(8) * 0.5,
                    backgroundColor: GRAY.LIGHT
                }} />}
        </View>
    );


    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <Pressable
                    onPress={() => {

                    }}
                >
                    <BellIcon />
                </Pressable>
            </View>

            {loading && <ActivityIndicator/>}
            
            {/* 탭 영역 */}
            <View>
                <View style={[styles.tabIconContainer, { marginTop: verticalScale(35), gap: scale(24) }]}>
                    <Pressable
                        onPress={() => setIndex(0)}
                    >
                        <TabCircle focused={index === 0} />
                    </Pressable>
                    <Pressable
                        onPress={() => setIndex(1)}
                    >
                        <TabCircle focused={index === 1} />
                    </Pressable>
                    <Pressable
                        onPress={() => setIndex(2)}
                    >
                        <TabCircle focused={index === 2} />
                    </Pressable>
                    <Pressable
                        onPress={() => setIndex(3)}
                    >
                        <TabCircle focused={index === 3} />
                    </Pressable>
                </View>

            </View>

            <TabView
                navigationState={{ index, routes }}
                renderScene={renderScene}
                onIndexChange={(i) => {
                    setIndex(i);
                }}
                initialLayout={{ width: '100%' }}
                renderTabBar={() => null} 
                swipeEnabled={true}
            />
        </View>
    );
};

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
    //탭
    tabIconContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center'
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeIcon: {
        backgroundColor: BLACK, 
    },
});

export default ReportScreen;