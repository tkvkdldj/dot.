//바텀 탭 내비게이터 사용 (네이티브 스택 내비게이터와 비슷 - AuthStack.js)
import { Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import RecordScreen from "../screens/Timer/RecordScreen";
import { ContentRoutes } from "./routes"
import { MissionRoutes } from "./routes"; //MissionScreen대신 수정
import { PRIMARY, BLACK, WHITE } from "../colors";
import MissionStack from "./MissionStack";
import FeedStack from "./FeedStack";
import HomeStack from "./HomeStack";
import MypageStack from "./MypageStack";
//svg 아이콘
import HomeActiveIcon from "../../assets/icons/home_active.svg";
import HomeInactiveIcon from "../../assets/icons/home_inactive.svg";
import FeedActiveIcon from "../../assets/icons/feed_active.svg";
import FeedInactiveIcon from "../../assets/icons/feed_inactive.svg";
import TimerActiveIcon from "../../assets/icons/timer_active.svg";
import TimerInactiveIcon from "../../assets/icons/timer_inactive.svg";
import MissionActiveIcon from "../../assets/icons/mission_active.svg";
import MissionInactiveIcon from "../../assets/icons/mission_inactive.svg";
import MypageActiveIcon from "../../assets/icons/mypage_active.svg";
import MypageInactiveIcon from "../../assets/icons/mypage_inactive.svg";
import { useScale } from "../hooks/useScale";
import { moderateScale } from "../scale";

const Tab = createBottomTabNavigator();

const getTabBarIcon = ({ focused, ActiveIcon, InactiveIcon, scale, verticalScale }) => {

    const Icon = focused ? ActiveIcon : InactiveIcon;
    return <Icon width={scale(42)} height={scale(42)}
        style={{ marginBottom: verticalScale(5) }}
    />;

}

const ContentTab = () => {
    const { scale, verticalScale } = useScale();

    return (
        <Tab.Navigator
            initialRouteName={ContentRoutes.MAIN_HOME}
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: BLACK,
                tabBarInactiveTintColor: BLACK,
                tabBarStyle: {
                    height: verticalScale(90),
                    paddingTop: verticalScale(10),
                },
            }}>
            <Tab.Screen
                name={ContentRoutes.MAIN_HOME}
                component={HomeStack}
                options={{
                    tabBarIcon: (props) => getTabBarIcon({
                        ...props,
                        ActiveIcon: HomeActiveIcon,
                        InactiveIcon: HomeInactiveIcon,
                        scale,
                        verticalScale,
                    }),
                    tabBarLabel: ({ focused }) => (
                        <Text style={{
                            fontWeight: focused ? '700' : '500',
                            fontSize: moderateScale(10),
                            letterSpacing: -0.5,
                        }}>
                            HOME
                        </Text>
                    ),
                }} />
            <Tab.Screen
                name={ContentRoutes.FEED_HOME}
                component={FeedStack}
                options={{
                    tabBarIcon: (props) => getTabBarIcon({
                        ...props,
                        ActiveIcon: FeedActiveIcon,
                        InactiveIcon: FeedInactiveIcon,
                        scale,
                        verticalScale,
                    }),
                    tabBarLabel: ({ focused }) => (
                        <Text style={{
                            fontWeight: focused ? '700' : '500',
                            fontSize: moderateScale(10),
                            letterSpacing: -0.5,
                        }}>
                            FEED
                        </Text>
                    ),
                }}
            />
            <Tab.Screen
                name={ContentRoutes.RECORD}
                component={RecordScreen}
                options={{
                    tabBarIcon: (props) => getTabBarIcon({
                        ...props,
                        ActiveIcon: TimerActiveIcon,
                        InactiveIcon: TimerInactiveIcon,
                        scale,
                        verticalScale,
                    }),
                    tabBarLabel: ({ focused }) => (
                        <Text style={{
                            fontWeight: focused ? '700' : '500',
                            fontSize: moderateScale(10),
                            letterSpacing: -0.5,
                        }}>
                            TIMER
                        </Text>
                    ),
                }} />
            <Tab.Screen
                name={ContentRoutes.MISSION_HOME}
                component={MissionStack}
                options={{
                    tabBarIcon: (props) => getTabBarIcon({
                        ...props,
                        ActiveIcon: MissionActiveIcon,
                        InactiveIcon: MissionInactiveIcon,
                        scale,
                        verticalScale,
                    }),
                    tabBarLabel: ({ focused }) => (
                        <Text style={{
                            fontWeight: focused ? '700' : '500',
                            fontSize: moderateScale(10),
                            letterSpacing: -0.5,
                        }}>
                            MISSION
                        </Text>
                    ),
                }}
            />
            <Tab.Screen
                name={ContentRoutes.MYPAGE_HOME}
                component={MypageStack}
                options={{
                    tabBarIcon: (props) => getTabBarIcon({
                        ...props,
                        ActiveIcon: MypageActiveIcon,
                        InactiveIcon: MypageInactiveIcon,
                        scale,
                        verticalScale,
                    }),
                    tabBarLabel: ({ focused }) => (
                        <Text style={{
                            fontWeight: focused ? '700' : '500',
                            fontSize: moderateScale(10),
                            letterSpacing: -0.5,
                        }}>
                            MY
                        </Text>
                    ),
                }} />
        </Tab.Navigator>
    );
};

export default ContentTab;