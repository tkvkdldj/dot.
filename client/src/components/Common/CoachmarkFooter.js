import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useScale } from "../../hooks/useScale";
import { BLACK, WHITE } from "../../colors";
const CoachmarkFooter = ({ stepIndex, total, onPrev, onNext, onClose }) => {

    const { scale, moderateScale } = useScale();

    return (
        <View style={coachStyles.footer}>
            <Pressable
                onPress={onPrev}
                disabled={stepIndex === 0}
                style={{ opacity: stepIndex === 0 ? 0.3 : 1 }}
            >
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: scale(8),
                }}>
                    <Feather name="chevron-left" size={28} color={WHITE} />
                    <Text style={{
                        fontSize: moderateScale(16),
                        fontWeight: '400',
                        letterSpacing: moderateScale(16) * (-0.02),
                        color: WHITE
                    }}>이전</Text>
                </View>
            </Pressable>

            <Pressable
                style={{
                    width: scale(48),
                    height: scale(48),
                    borderRadius: scale(48) * 0.5,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: WHITE,
                    marginHorizontal : scale(50),
                }}
                onPress={onClose}>
                <Feather name="x" size={28} color={BLACK} />
            </Pressable>

            <Pressable
                onPress={onNext}
                disabled={stepIndex === total - 1}
                style={{ opacity: stepIndex === total - 1 ? 0.3 : 1 }}
            >
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: scale(8),
                }}>
                    <Text style={{
                        fontSize: moderateScale(16),
                        fontWeight: '400',
                        letterSpacing: moderateScale(16) * (-0.02),
                        color: WHITE
                    }}>다음</Text>

                    <Feather name="chevron-right" size={28} color={WHITE} />
                </View>
            </Pressable>
        </View>
    );
};

const coachStyles = StyleSheet.create({
    footer: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 48,
    },
});

export default CoachmarkFooter;