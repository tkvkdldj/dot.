import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { WHITE } from "../colors";
import { MissionRoutes } from "./routes";
import MissionScreen from "../screens/Mission/MissionScreen"; //미션홈
import RandomWordScreen from "../screens/Mission/RandomWordScreen"; //랜덤어휘미션
import MissionCompleteScreen from "../screens/Mission/MissionCompleteScreen"; //미션 종료
import HundredDaysScreen from "../screens/Mission/HundredDaysScreen";
import HundredCompleteScreen from "../screens/Mission/HundredCompleteScreen";
import CalendarScreen from "../screens/Mission/CalendarScreen";
import CalendarDetailScreen from "../screens/Mission/CalendarDetailScreen";
import SentenceScreen from "../screens/Mission/SentenceScreen";
import TimeAttackSelectScreen from "../screens/Mission/TimeAttackSelectScreen";
import TimeAttackWriteScreen from "../screens/Mission/TimeAttackWriteScreen";

import RelayListScreen from "../screens/Mission/Relay/RelayListScreen";
import RelayDetailScreen from "../screens/Mission/Relay/RelayDetailScreen";
import RelaySetScreen from "../screens/Mission/Relay/RelaySetScreen";
import RelayJoinExpandScreen from "../screens/Mission/Relay/RelayJoinExpandScreen";

import RankingListScreen from "../screens/Mission/RankingListScreen";


const Stack = createNativeStackNavigator();

const MissionStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: { backgroundColor: WHITE },
                headerShown: false,
            }}
        >
            <Stack.Screen name={MissionRoutes.MISSION} component={MissionScreen} />
            <Stack.Screen name={MissionRoutes.RANDOM_WORD} component={RandomWordScreen} />
            <Stack.Screen name={MissionRoutes.MISSION_COMP} component={MissionCompleteScreen} />
            <Stack.Screen name={MissionRoutes.HUNDRED_DAYS} component={HundredDaysScreen} />
            <Stack.Screen name={MissionRoutes.HUNDRED_COMP} component={HundredCompleteScreen} />
            <Stack.Screen name={MissionRoutes.CALENDAR} component={CalendarScreen} />

            <Stack.Screen name={MissionRoutes.CALENDAR_DETAIL} component={CalendarDetailScreen} />
            <Stack.Screen name={MissionRoutes.SENTENCE} component={SentenceScreen} />
            <Stack.Screen name={MissionRoutes.TIMEATTACK_SELECT} component={TimeAttackSelectScreen} />
            <Stack.Screen name={MissionRoutes.TIMEATTACK_WRITE} component={TimeAttackWriteScreen} />
            <Stack.Screen name={MissionRoutes.RELAY_LIST} component={RelayListScreen} />
            <Stack.Screen name={MissionRoutes.RELAY_DETAIL} component={RelayDetailScreen} />
            <Stack.Screen
                name={MissionRoutes.RELAY_SET}
                component={RelaySetScreen}
                options={{
                    presentation: 'fullScreenModal'
                }}
            />
            <Stack.Screen name={MissionRoutes.RANKING_LIST} component={RankingListScreen} />
            <Stack.Screen
                name={MissionRoutes.RELAY_EXPAND}
                component={RelayJoinExpandScreen}
                options={{
                    presentation: 'fullScreenModal'
                }}
            />
        </Stack.Navigator>
    );
};

export default MissionStack;