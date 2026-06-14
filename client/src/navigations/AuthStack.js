//인증화면을 관리하는 네비게이터
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { WHITE } from "../colors"
import SignInScreen from "../screens/Sign/SignInScreen"
import SignUpCheckScreen from "../screens/Sign/SignUpCheckScreen";
import SignUpFormScreen from "../screens/Sign/SignUpFormScreen"; //이건 삭제할 예정
import SignUpKeywordScreen from "../screens/Sign/SignUpKeywordScreen";
import SignUpTimerScreen from "../screens/Sign/SignUpTimerScreen";
import SignUpSuccessScreen from "../screens/Sign/SiginUpSuccessScreen";
import SetEmailScreen from "../screens/Sign/SetEmailScreen"; //디자인 변경
import SetNicknameScreen from "../screens/Sign/SetNicknameScreen";
import SetIdScreen from "../screens/Sign/SetIdScreen";
import SetPasswordScreen from "../screens/Sign/SetPasswordScreen";
import SetProfileScreen from "../screens/Sign/SetProfileScreen";
import { AuthRoutes } from "./routes";

const Stack = createNativeStackNavigator();

const AuthStack = () => {
    return(
        <Stack.Navigator
        screenOptions={{
            contentStyle: {backgroundColor: WHITE},
            headerShown: false,
        }}>
            <Stack.Screen name={AuthRoutes.SIGN_IN} component={SignInScreen}/>
            <Stack.Screen name={AuthRoutes.SIGN_UP_CHECK} component={SignUpCheckScreen}/>
            <Stack.Screen name={AuthRoutes.SIGN_UP_FORM} component={SignUpFormScreen}/>
            <Stack.Screen name={AuthRoutes.SET_EMAIL} component={SetEmailScreen}/>
            <Stack.Screen name={AuthRoutes.SET_NICKNM} component={SetNicknameScreen}/>
            <Stack.Screen name={AuthRoutes.SET_ID} component={SetIdScreen}/>
            <Stack.Screen name={AuthRoutes.SET_PW} component={SetPasswordScreen}/>
            <Stack.Screen name={AuthRoutes.SET_PROFILE} component={SetProfileScreen}/>
            <Stack.Screen name={AuthRoutes.SIGN_UP_KEYWORD} component={SignUpKeywordScreen}/>
            <Stack.Screen name={AuthRoutes.SIGN_UP_TIMER} component={SignUpTimerScreen}/>
            <Stack.Screen name={AuthRoutes.SIGN_UP_SUCCESS} component={SignUpSuccessScreen}/>
        </Stack.Navigator>
    );
};

export default AuthStack;

