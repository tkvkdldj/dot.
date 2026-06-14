//타이머 스택
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TimerRoutes } from "./routes";
import { WHITE } from "../colors";
import DictionarySearchScreen from "../screens/Timer/DictionarySearchScreen";
import DictionaryResultScreen from "../screens/Timer/DictionaryResultScreen";
import DictionaryDetailScreen from "../screens/Timer/DictionaryDetailScreen";
import MemoScreen from "../screens/Timer/MemoScreen";
import OCRCameraScreen from "../screens/Timer/OCRCameraScreen";

const Stack = createNativeStackNavigator();

const TimerStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: { backgroundColor: WHITE },
                headerShown: false,
            }}
        >
            <Stack.Screen name={TimerRoutes.DICTION_SEARCH} component={DictionarySearchScreen}/>
            <Stack.Screen name={TimerRoutes.MEMO} component={MemoScreen}/>
            <Stack.Screen name={TimerRoutes.DICTION_RESULT} component={DictionaryResultScreen}/>
            <Stack.Screen name={TimerRoutes.DICTION_DETAIL} component={DictionaryDetailScreen}/>
            <Stack.Screen name={TimerRoutes.OCR_CAMERA} component={OCRCameraScreen}/>
        </Stack.Navigator>

    );
};

export default TimerStack;