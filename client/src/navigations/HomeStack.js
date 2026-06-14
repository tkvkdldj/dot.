//홈 관련 스택 부분
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HomeRoutes } from "./routes";
import { WHITE } from "../colors";
import HomeScreen from "../screens/Home/HomeScreen";
import HomeSearchScreen from "../screens/Home/HomeSearchScreen";
import HomeSearchResultScreen from "../screens/Home/HomeSearchResultScreen";
import QuizChooseScreen from "../screens/Home/quiz/QuizChooseScreen";
import CurationDetailScreen from "../screens/Home/CurationDetailScreen";

import GatheringListScreen from "../screens/Home/gathering/GatheringListScreen";

const Stack = createNativeStackNavigator();

const HomeStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: { backgroundColor: WHITE },
                headerShown: false,
            }}>
            <Stack.Screen name={HomeRoutes.HOME} component={HomeScreen} />
            <Stack.Screen name={HomeRoutes.GATHERING_LIST} component={GatheringListScreen} />

            <Stack.Screen name={HomeRoutes.SEARCH} component={HomeSearchScreen} />
            <Stack.Screen name={HomeRoutes.SEARCH_RESULT} component={HomeSearchResultScreen} />
            <Stack.Screen name={HomeRoutes.QUIZ} component={QuizChooseScreen}/>
            <Stack.Screen name={HomeRoutes.CURATION_DETAIL} component={CurationDetailScreen}/>
        </Stack.Navigator>
    );
}

export default HomeStack;
