//마이페이지
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { WHITE } from "../colors";
import { MypageRoutes } from "./routes";
import MypageScreen from "../screens/Mypage/MypageScreen";
import FollowScreen from "../screens/Mypage/FollowScreen";
import PointScreen from "../screens/Mypage/PointScreen";
import MyLibraryScreen from "../screens/Mypage/MyLibraryScreen";
import ProfileUpdateScreen from "../screens/Mypage/ProfileUpdateScreen";
import ReportScreen from "../screens/Mypage/ReportScreen";
import ActivityScreen from "../screens/Mypage/ActivityScreen";

const Stack = createNativeStackNavigator();

const MypageStack = () => {

    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: { backgroundColor: WHITE },
                headerShown: false,
            }}
        >
            <Stack.Screen name={MypageRoutes.HOME} component={MypageScreen}/>
            <Stack.Screen name={MypageRoutes.FOLLOW} component={FollowScreen}/>
            <Stack.Screen name={MypageRoutes.POINT} component={PointScreen}/>
            <Stack.Screen name={MypageRoutes.MY_LIBRARY} component={MyLibraryScreen}/>
            <Stack.Screen name={MypageRoutes.PROFILE_UPDATE} component={ProfileUpdateScreen}/>
            <Stack.Screen name={MypageRoutes.REPORT} component={ReportScreen}/>
            <Stack.Screen name={MypageRoutes.ACTIVITY} component={ActivityScreen}/>
        </Stack.Navigator>
    );

};

export default MypageStack;