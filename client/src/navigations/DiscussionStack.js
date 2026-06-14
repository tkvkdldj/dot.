//독서토론 스택
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { DiscussionRoutes } from "./routes";
import { WHITE } from "../colors";
/* 개설 화면 */
import DiscussListScreen from "../screens/Home/discussion/DiscussListScreen";
import MakeBookScreen from "../screens/Home/discussion/MakeBookScreen";
import SetTitleScreen from "../screens/Home/discussion/SetTitleScreen";
import SetOptionScreen from "../screens/Home/discussion/SetOptionScreen";
import SetScopeScreen from "../screens/Home/discussion/SetScopeScreen";
import DiscussCompleteScreen from "../screens/Home/discussion/DiscussCompleteScreen";

import DiscussOutlineScreen from "../screens/Home/discussion/DiscussOutlineScreen";
import DiscussQuizScreen from "../screens/Home/discussion/DiscussQuizScreen";
import DiscussChooseScreen from "../screens/Home/discussion/DiscussChooseScreen";
import DiscussResultScreen from "../screens/Home/discussion/DiscussResultScreen";


const Stack = createNativeStackNavigator();

const DiscussionStack = () => {

    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: { backgroundColor: WHITE },
                headerShown: false,
                animation : "slide_from_right",
            }}>

            <Stack.Screen name={DiscussionRoutes.DISCUSS_LIST} component={DiscussListScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_MAKE} component={MakeBookScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_TITLE} component={SetTitleScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_OPTION} component={SetOptionScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_SCOPE} component={SetScopeScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_COMP} component={DiscussCompleteScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_OUTLINE} component={DiscussOutlineScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_QUIZ} component={DiscussQuizScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_CHOOSE} component={DiscussChooseScreen} />
            <Stack.Screen name={DiscussionRoutes.DISCUSS_RESULT} component={DiscussResultScreen} />
        </Stack.Navigator>
    );

};

export default DiscussionStack;