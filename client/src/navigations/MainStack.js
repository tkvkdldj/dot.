import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { WHITE } from "../colors";
import { MainRoutes } from "./routes";
import ContentTab from "./ContentTab";
import TimerScreen from "../screens/Timer/TimerScreen";
import BookDetailScreen from "../screens/Common/BookDetailScreen"; //이걸 여기에 넣어도 되나
import MemoListScreen from "../screens/Common/MemoListScreen";
import ReportListScreen from "../screens/Common/ReportListScreen";
import AIReviseHistoryScreen from "../screens/Common/AIReviseHistoryScreen";
import MissionStack from "./MissionStack";
import FeedStack from "./FeedStack";
import HomeStack from "./HomeStack";
import MypageStack from "./MypageStack";
import GatheringStack from "./GatheringStack";
import DiscussionStack from "./DiscussionStack";
import TimerStack from "./TimerStack";
import AlarmScreen from "../screens/Common/AlarmScreen";

const Stack = createNativeStackNavigator();

const MainStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: {backgroundColor: WHITE},
                headerShown: false,
                animation : "slide_from_right",
            }}
        >
            <Stack.Screen name={MainRoutes.CONTENT_TAB} component={ContentTab}/>
            <Stack.Screen name={MainRoutes.TIMER} component={TimerScreen}/>
            <Stack.Screen name={MainRoutes.MISSION_STACK} component={MissionStack}/>
            <Stack.Screen name={MainRoutes.FEED_STACK} component={FeedStack}/>
            <Stack.Screen name={MainRoutes.TIMER_STACK} component={TimerStack}/>
            <Stack.Screen name={MainRoutes.HOME_STACK} component={HomeStack}/>
            <Stack.Screen name={MainRoutes.MYPAGE_STACK} component={MypageStack}/>
            <Stack.Screen name={MainRoutes.BOOK_DETAIL} component={BookDetailScreen}/>
            <Stack.Screen name={MainRoutes.GATHERING_STACK} component={GatheringStack}/>
            <Stack.Screen name={MainRoutes.DISCUSSION_STACK} component={DiscussionStack}/>
            <Stack.Screen name={MainRoutes.MEMO_LIST} component={MemoListScreen}/>
            <Stack.Screen name={MainRoutes.REPORT_LIST} component={ReportListScreen}/>
            <Stack.Screen name={MainRoutes.AI_REVISE} component={AIReviseHistoryScreen}/>
            <Stack.Screen name={MainRoutes.ALARM} component={AlarmScreen}/>
        </Stack.Navigator>
    );
};

export default MainStack;