import { StatusBar } from 'expo-status-bar';
import Navigation from './navigations/Navigation';
import { UserProvider, useUserState } from './contexts/UserContext';
import { TimerProvider } from './contexts/TimerContext';
import { DiscussionProvider } from './contexts/DiscussionContext';
import { GatheringProvider } from './contexts/GatheringContext';
import { SignUpProvider } from './contexts/SignUpContext';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Toast from 'react-native-toast-message';
import PointToast from './components/Common/PointToast';
import WarningToast from './components/Common/WarningToast';
import { PortalProvider, PortalHost } from '@gorhom/portal';
import { setupAxiosInterceptors } from './api/setupAxios'; //자동 로그아웃
import { useEffect } from 'react';
import CustomTooltip from "./components/Common/CustomTooltip";
import { useFonts } from 'expo-font';
import { ActivityIndicator } from 'react-native';

// 내부용 컴포넌트 (UserProvider 안에서만 실행됨)
const AppContent = () => {
    return (
        <>
            <StatusBar style="dark" />
            <Navigation />
            <Toast config={{
                customPoint: ({ text1, text2 }) => <PointToast text1={text1} point={text2} />,
                customWarning: ({ text1 }) => <WarningToast text1={text1} />
            }} />
        </>
    );
};


const App = () => {
    const [fontsLoaded] = useFonts({
        'MaruBuri-Regular': require("../assets/fonts/MaruBuri-Regular.otf")
    });

    if (!fontsLoaded) {
        return <ActivityIndicator size="large" />;
    }
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <BottomSheetModalProvider>
                <SignUpProvider>
                    <PaperProvider>
                        <PortalProvider>
                            <UserProvider>
                                <TimerProvider>
                                    <GatheringProvider>
                                        <DiscussionProvider>
                                            <AppContent />
                                        </DiscussionProvider>
                                    </GatheringProvider>
                                </TimerProvider>
                            </UserProvider>
                        </PortalProvider>
                    </PaperProvider>
                </SignUpProvider>
            </BottomSheetModalProvider>
        </GestureHandlerRootView>

    );
};

export default App;