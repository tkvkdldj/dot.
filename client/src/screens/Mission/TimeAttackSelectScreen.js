//타임어택 시간 선택 화면
import { StyleSheet, Text, View, Pressable, Dimensions } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BellIcon from "../../../assets/icons/bell.svg";
import { PRIMARY, GRAY, BLACK, WHITE } from "../../colors";
import Button from '../../components/Common/Button';
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../navigations/routes";
import { fontScale } from "../../fontScale";
import { useState } from "react";

const options = [
    { key: '5', title: '5분' },
    { key: '10', title: '10분' },
    { key: '30', title: '30분' },
    { key: '60', title: '60분' },
];

const TimeAttackSelectScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    const BOX_HEIGHT = Dimensions.get('window').height * 0.08;
    
    //시간 저장
    const [seletedTime, setSelectedTime] = useState(null);

    return (
        <View style={[styles.container, { paddingTop: top + 5 }]}>
            {/* 상단 영역 */}
            <View style={styles.backHeader}>
                <BackButton />
            </View>

            {/* 코멘트 영역 */}
            <View style={styles.wordContainer}>
                <Text style={styles.wordStyle}>미루는 건 이제 그만,</Text>
                <Text style={styles.wordStyle}>제한시간 내에 글을 써 볼까요?</Text>
            </View>


            {/* 시간 선택지 영역*/}
            <View style={{ flexDirection: 'column', gap: 10, marginTop: BOX_HEIGHT * 3.8 }}>
                {options.map(opt => {
                    const isSelected = seletedTime === opt.key;
                    return (
                        <Pressable
                            key={opt.key}
                            onPress={() => setSelectedTime(opt.key)}
                            style={[
                                styles.optionInput,
                                {height : BOX_HEIGHT},
                                isSelected && { backgroundColor: PRIMARY.DEFAULT }
                            ]}
                        >
                            <Text style={styles.optionText}>{opt.title}</Text>
                        </Pressable>
                    );
                })}
            </View>

            {/* 다음 버튼 */}
            {/* 하단 고정 버튼 */}
            <View
                style={[
                    styles.stickyButtonWrap,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
                pointerEvents="box-none"
            >
                <View style={styles.buttonContainer}>
                    <Button
                        title="도전하기"
                        onPress={() => navigation.navigate(
                            MainRoutes.MISSION_STACK, { screen : 'TimeattackWrite', params : {time : seletedTime}}
                        )}
                        styles={{
                            container: { width: '100%' }
                        }}
                    />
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
    wordContainer: {
        marginLeft: 5,
        marginTop: 20,
    },
    wordStyle: {
        marginTop: 7,
        fontSize: 22,
        fontWeight: '400',
    },
    //시간 선택
    optionInput: {
        borderWidth: 1,
        borderColor: GRAY.DARK,
        paddingLeft: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius : 2,
    },
    optionText: {
        fontSize: fontScale(16),
        color: BLACK,
    },

    //하단 버튼
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 20, 
        paddingTop: 20,
        // 상단 그림자 효과
        shadowColor: BLACK,
        shadowOffset: {
            width: 0,
            height: -1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },

    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    }
});

export default TimeAttackSelectScreen;