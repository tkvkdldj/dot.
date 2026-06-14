//투표 결과 박스
import { View, Text, StyleSheet } from 'react-native';
import { GRAY, PRIMARY, BLACK } from '../../colors';
import Entypo from '@expo/vector-icons/Entypo';
import { useScale } from '../../hooks/useScale';

// 비율별 색상 박스 컴포넌트
const PercentageBox = ({
    percentage, // 0.0 ~ 1.0 사이 값 (현재 옵션의 비율)
    displayRatio,    // 높이 계산용 비율
    isMaxRatio, // 가장 높은 비율인지 여부
    text, // 옵션 텍스트
    width = '92%',
    isChecked,
    hideCheck = false, 
}) => {

    //크기
    const { scale, verticalScale, moderateScale } = useScale();

    // Math.round(percentage * 100)는 옵션 자체의 비율을 보여주기 위한 값으로 사용
    const percentageText = `${Math.round(percentage * 100)}%`;

    // 이 컴포넌트가 차지할 높이 (전체 높이 * 자신의 비율)
    const MIN_HEIGHT = verticalScale(100);
    const MAX_HEIGHT = verticalScale(470); 


    // 높이는 displayRatio로 계산
    const componentHeight =
        MIN_HEIGHT + (MAX_HEIGHT - MIN_HEIGHT) * (displayRatio ?? percentage);

    // fontSize도 displayRatio 기준으로 (높이에 맞춰서)
    const ratioForFontSize = displayRatio ?? percentage;

    // 비율(percentage)에 따라 fontSize를 결정
    let percentageFontSize;

    if (ratioForFontSize >= 0.5) {
        percentageFontSize = moderateScale(128); // 50% 이상
    } else if (ratioForFontSize >= 0.4) {
        percentageFontSize = moderateScale(100); // 40% 이상
    } else if (ratioForFontSize >= 0.3) { // 30% 이상
        percentageFontSize = moderateScale(80);
    } else if (ratioForFontSize >= 0.2) { // 20% 이상
        percentageFontSize = moderateScale(60);
    } else {
        percentageFontSize = moderateScale(35);
    }

    return (
        <View
            style={[
                styles.container,
                {
                    width: width,
                    height: componentHeight, // 비율에 따라 높이 설정
                    backgroundColor: isMaxRatio ? PRIMARY.DEFAULT : GRAY.BRIGHT,
                    padding: scale(20),
                    borderRadius: 2,
                }
            ]}
        >
            {/* 왼쪽 상단 wrapper 자체를 absolute로 */}
            <View
                style={{
                    position: 'absolute',
                    top: scale(20),
                    left: scale(20),
                    flexDirection: 'row',
                    alignItems: 'center',

                }}
            >
                {isChecked && !hideCheck && (
                    <Entypo
                        name="check"
                        size={scale(27)}
                        color={BLACK}
                        style={{ marginRight: scale(5) }}
                    />
                )}

                <Text style={[styles.textTopLeft, { fontSize: moderateScale(20), }]} numberOfLines={1}>
                    {text}
                </Text>
            </View>


            {/* 비율 텍스트 (오른쪽 하단) */}
            <Text
                style={[
                    styles.textBottomRight,
                    {
                        fontSize: percentageFontSize,
                        bottom: scale(10),
                        right: scale(10),
                    }
                ]}
            >
                {percentageText}
            </Text>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 2,
        alignSelf: 'center',
        overflow: 'hidden',
        position: 'relative',

        flexDirection: 'column',
    },
    textTopLeft: {
        fontWeight: '600',
        color: BLACK,

    },

    textBottomRight: {
        position: 'absolute',

        fontWeight: '400',
        color: BLACK,
    },

});

export default PercentageBox;
