//리스트형 => 삭제
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { fontScale } from "../../fontScale";


const HundredListScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
                <Pressable
                    onPress={() => {
                        
                    }}
                >
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        //alignItems : 'center',
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        //marginLeft : 5,
        paddingHorizontal: 5,
    },
});

export default HundredListScreen;