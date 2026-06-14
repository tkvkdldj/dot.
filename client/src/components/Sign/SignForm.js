//회원가입 폼 공통 컴포넌트
import { View, StyleSheet, Text } from "react-native";
import { scale, moderateScale, verticalScale } from "../../scale";
import { GRAY, BLACK, WHITE, PRIMARY} from "../../colors";

const SignForm = ({
    currentStep, //현재 단계수, 
    introMent,
    explain, //약관 동의 경우에만
}) => {

    return (
        <View style={styles.container}>
            {/* 단계바 UI */}
            <View style={styles.stepBarContainer}>
                {Array.from({ length: 8 }).map((_, idx) => {
                    const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
                    return (
                        <View
                            key={idx}
                            style={[
                                styles.stepDot,
                                { width: scale(42) },
                                isActive && styles.stepDotActive
                            ]}
                        />
                    );
                })}
            </View>

            {/* 인트로 멘트 */}
            <View style={[styles.introBox, { height: verticalScale(60) }]}>
                <Text style={styles.introMent}>{introMent}</Text>
                {explain && <Text style={styles.introExplain}>{explain}</Text>}
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginTop : verticalScale(20),
    },
     stepBarContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginTop: verticalScale(20),
        marginBottom : verticalScale(30),
        gap: 5,
      },
      stepDot: {
        height: 2,      
        borderRadius: 2,
        backgroundColor: GRAY.LIGHT,
      },
      stepDotActive: {
        backgroundColor: BLACK,
      },
      introBox: {
        flexDirection: 'column',   
        gap : verticalScale(10),
        marginBottom: verticalScale(20),
      },
      introMent: {
        fontWeight: '400',
        fontSize: moderateScale(20),
        lineHeight: verticalScale(30),
      },
      introExplain : {
        fontSize : moderateScale(14),
        fontWeight : '400',
        lineHeight : verticalScale(22),
      },
      step: {
        color: PRIMARY.LIGHT,
        fontSize: moderateScale(19),
        fontWeight: '600',
        marginBottom: 30,
      },
});

export default SignForm;