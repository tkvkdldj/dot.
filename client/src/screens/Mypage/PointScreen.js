//포인트 확인 페이지
import { View, StyleSheet, Text, Pressable, FlatList, Dimensions, useWindowDimensions } from "react-native";
import { useState, useEffect } from "react";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { fontScale } from "../../fontScale";
import { GRAY, PRIMARY, BLACK, WHITE } from "../../colors";
import { TabView, SceneMap, TabBar } from "react-native-tab-view"; //탭뷰 전환
import { useUserState } from "../../contexts/UserContext"; //사용자 정보
import PointList from "../../components/Mypage/PointList";
import axios from "axios";

const API_BASE = ""; //주소

const PointScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const layout = useWindowDimensions();
    const [user] = useUserState();

    //포인트 데이터
    const [currentPoint, setCurrentPoint] = useState(0);
    const [pointData, setPointData] = useState([]);
    const [loading, setLoading] = useState(true);

    // 포인트 조회
    useEffect(() => {
        if (!user?.u_idx) return;

        const fetchPoints = async () => {
            try {
                setLoading(true);

                const res = await axios.get(
                    `${API_BASE}/points/${user.u_idx}`
                );

                if (res.data?.ok) {
                    setCurrentPoint(res.data.current);
                    setPointData(res.data.history);
                }

            } catch (err) {
                console.error("포인트 조회 실패:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchPoints();
    }, [user?.u_idx]);

    const POINT_WIDTH = Dimensions.get('window').width * 0.92;
    const POINT_HEIGHT = POINT_WIDTH * 0.4;

    //탭
    const [index, setIndex] = useState(0);
    const [routes] = useState([
        { key: "all", title: "전체" },
        { key: "save", title: "적립" },
        { key: "use", title: "사용" },
    ]);

    /*--- 각 탭화면 ---*/
    const AllTab = () => {
        return (
            <PointList data={pointData} loading={loading}/>
        );
    };

    const SaveTab = () => {
        const saveData = pointData.filter(item => item.type === '적립');
        return <PointList data={saveData} loading={loading} />;
    };

    const UseTab = () => {
        const useData = pointData.filter(item => item.type === '사용');
        return <PointList data={useData} loading={loading} />;
    }

    const renderScene = SceneMap({
        all: AllTab,
        save: SaveTab,
        use: UseTab,
    });

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
            </View>

            <View style={{
                marginTop: 20,
                marginBottom: 5,
                width: POINT_WIDTH,
                height: POINT_HEIGHT,
                backgroundColor: GRAY.BRIGHT,
                borderWidth: 1.5,
                borderColor: GRAY.LIGHT,
                borderRadius: 5,
                alignSelf: 'center',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Text style={{
                    fontSize: fontScale(18),
                    fontWeight: '500',
                    color: BLACK,
                    marginBottom: 10,
                }}>보유 포인트</Text>
                <Text style={{
                    fontSize: fontScale(62),
                    fontWeight: '400',
                    color: BLACK
                }}>{currentPoint}P</Text>
            </View>

            {/* 탭 영역  */}
            <TabView
                navigationState={{ index, routes }}
                renderScene={renderScene}
                onIndexChange={setIndex}
                initialLayout={{ width: layout.width }}
                commonOptions={{
                    labelStyle: {
                        fontSize: 16,
                        fontWeight: '500',
                    }
                }}
                renderTabBar={(props) => (
                    <TabBar
                        {...props}
                        indicatorStyle={{
                            backgroundColor: BLACK,
                            height: 3,
                            marginBottom: -2,
                        }}

                        style={{
                            backgroundColor: WHITE,
                            borderBottomColor: GRAY.LIGHT,
                            borderBottomWidth: 1.5,
                            width: '92%',
                            alignSelf: 'center',
                        }}

                        inactiveColor={GRAY.LIGHT}
                        activeColor={BLACK}
                    />
                )}
            />
        </View>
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
        marginBottom: 10,
        paddingHorizontal: 15,
    },
});

export default PointScreen;