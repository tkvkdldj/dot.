//활동 관리
//리스트형 
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useScale } from "../../hooks/useScale";
import { Feather } from '@expo/vector-icons';
import { BLACK, WHITE, GRAY } from "../../colors";

const ActivityScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            <View style={styles.backHeader}>
                <BackButton />
            </View>

            {/* 자유 포스트 */}
            <View>
                {/* 제목 */}
                <Text style={[styles.title, {marginTop : verticalScale(30)}]}>자유 포스트</Text>
                <View style={styles.menuAlign}>
                    <Text>포스트</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>

                <View style={styles.menuAlign}>
                    <Text>좋아요</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>
            </View>

            {/* 자유 포스트 */}
            <View>
                {/* 미션 */}
                <Text style={styles.title}>미션</Text>
                <View style={styles.menuAlign}>
                    <Text>내 릴레이</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>

                <View style={styles.menuAlign}>
                    <Text>참여한 릴레이</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>

                <View style={styles.menuAlign}>
                    <Text>100일 글쓰기</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>

                <View style={styles.menuAlign}>
                    <Text>타임어택 글쓰기</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>

                <View style={styles.menuAlign}>
                    <Text>고전문장 / 랜덤 어휘</Text>
                    <Feather name="chevron-right" size={scale(25)} color={BLACK} />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    menuAlign: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    title : {
        fontWeight : '600',
    },
});

export default ActivityScreen;