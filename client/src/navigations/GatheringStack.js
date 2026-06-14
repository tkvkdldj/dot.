//독서 모임 스택
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GatheringRoutes } from "./routes";
import { WHITE } from "../colors";
/* 개설 화면 */
import SubjectScreen from "../screens/Home/gathering/SubjectScreen";
import ChooseBookScreen from "../screens/Home/gathering/ChooseBookScreen";
import JenreScreen from "../screens/Home/gathering/JenreScreen";
import SetTimeScreen from "../screens/Home/gathering/SetTimeScreen";
import SetNameScreen from "../screens/Home/gathering/SetNameScreen";
import SetPeopleScreen from "../screens/Home/gathering/SetPeopleScreen";
import KeywordScreen from "../screens/Home/gathering/KeywordScreen";
import SetImageScreen from "../screens/Home/gathering/SetImageScreen";
import SetCompleteScreen from "../screens/Home/gathering/SetCompleteScreen";
/* 리스트 화면 */
import GatheringTypeScreen from "../screens/Home/gathering/GatheringTypeScreen";
import GatheringDetailScreen from "../screens/Home/gathering/GatheringDetailScreen";
import GatheringWriteScreen from "../screens/Home/gathering/GatheringWriteScreen";
import GatheringPostLisScreen from "../screens/Home/gathering/GatheringPostListScreen"; //포스트 리스트
import GatheringPostDetailScreen from "../screens/Home/gathering/GatheringPostDetailScreen";
import GatheringJoinScreen from "../screens/Home/gathering/GatheringJoinScreen"; //모임원 리스트
import GatheringCurrentUserScreen from "../screens/Home/gathering/GatheringCurrentUserScreen";



const Stack = createNativeStackNavigator();

const GatheringStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: { backgroundColor: WHITE },
                headerShown: false,
            }}>
            <Stack.Screen name={GatheringRoutes.GATHERING_TYPE} component={GatheringTypeScreen} />

            <Stack.Screen name={GatheringRoutes.GATHERING_SUBJ} component={SubjectScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_CHOOSE} component={ChooseBookScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_JENRE} component={JenreScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_SET_TIME} component={SetTimeScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_SET_NAME} component={SetNameScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_SET_PEOPLE} component={SetPeopleScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_KEYWORD} component={KeywordScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_IMAGE} component={SetImageScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_COMP} component={SetCompleteScreen} />
            <Stack.Screen name={GatheringRoutes.GATHERING_DETAIL} component={GatheringDetailScreen}/>
            <Stack.Screen name={GatheringRoutes.GATHERING_POST_LIST} component={GatheringPostLisScreen}/>
            <Stack.Screen name={GatheringRoutes.GATHERING_WRITE} component={GatheringWriteScreen}/>
            <Stack.Screen name={GatheringRoutes.GATHERING_POST_DETAIL} component={GatheringPostDetailScreen}/>
            <Stack.Screen name={GatheringRoutes.GATHERING_JOIN} component={GatheringJoinScreen}/>
            <Stack.Screen name={GatheringRoutes.GATHERING_CURRENT} component={GatheringCurrentUserScreen}/>
        </Stack.Navigator>
    );
};

export default GatheringStack;