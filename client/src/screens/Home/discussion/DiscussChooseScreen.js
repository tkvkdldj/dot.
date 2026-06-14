//독서토론 입장 후 선택 화면
import { StyleSheet, Text, View, Dimensions, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import { GRAY, BLACK, WHITE, PRIMARY } from "../../../colors";
import Button from "../../../components/Common/Button";
import { useUserState } from "../../../contexts/UserContext";
import axios from "axios";
import { useScale } from "../../../hooks/useScale";


const DiscussChooseScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute();
    const [user] = useUserState(); //사용자 정보 불러오기
    const { scale, verticalScale, moderateScale } = useScale();

    const { id } = route.params || {};

    const TOTAL_HEIGHT = Dimensions.get('window').height * 0.8;
    const TEXT_WIDTH = Dimensions.get('window').width * 0.6;


    // API 데이터 상태
    const [optionsData, setOptionsData] = useState([]);
    const [loading, setLoading] = useState(false);

    // 선택된 옵션 상태
    const [selectedOption, setSelectedOption] = useState(null);

    // 데이터 불러오기
    useEffect(() => {
        const fetchOptions = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`주소/discussion/options/${id}`);
                setOptionsData(res.data.options || []);
            } catch (err) {
                console.error("선택지 불러오기 실패:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOptions();
    }, [id]);

    if (loading) return <Text>로딩 중...</Text>;
    if (!optionsData.length) return <Text>선택지를 불러올 수 없습니다.</Text>;

    const sortedOptions = optionsData.slice().sort((a, b) => a.do_order - b.do_order);

    // 동적 높이 계산
    const optionCount = sortedOptions.length;
    const marginBetween = 15; // choiceBox 사이의 마진
    const containerPadding = 30; // choicesContainer의 상하 패딩 (paddingVertical: 15 * 2)
    const totalMargin = (optionCount - 1) * marginBetween; // 전체 마진 합계
    const availableHeight = TOTAL_HEIGHT - totalMargin - containerPadding; // 패딩도 제외
    const dynamicHeight = availableHeight / optionCount; // 각 박스의 높이


    const handleOptionPress = (option) => {
        setSelectedOption(option.do_idx);
    };

    //투표 제출
    const handleSubmit = async () => {
        try {
            const res = await axios.post("주소/discussion/options/pick", {
                dp_ds_id: id,
                dp_u_id: user.u_idx,
                dp_do_id: selectedOption
            });
           
            navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: "DiscussResult",
                params : {id : id}
            });
        } catch (err) {
            console.error("투표 저장 실패:", err);
        }
    };


    return (
        <View style={[styles.container, { paddingTop: top }]}>
            {/* 고정된 헤더 */}
            <View style={styles.header}>
                <BackButton />
            </View>

            {/* 선택지 영역 */}
            <View style={[styles.choicesContainer, { height: TOTAL_HEIGHT }]}>
                {sortedOptions.map((option, index) => {
                    const isSelected = selectedOption === option.do_idx;

                    return (
                        <Pressable
                            key={option.do_idx}
                            style={[
                                styles.choiceBox,
                                {
                                    height: verticalScale(320),
                                    marginTop: index === 0 ? 0 : marginBetween,
                                    backgroundColor: isSelected ? PRIMARY.DEFAULT : GRAY.BRIGHT,

                                }
                            ]}
                            onPress={() => handleOptionPress(option)}
                        >
                            <Text style={[
                                styles.choiceText,
                                {
                                    // 텍스트가 긴 경우를 위한 폰트 크기 조정
                                    fontSize: dynamicHeight < 150 ? 28 : 33,
                                    lineHeight: dynamicHeight < 150 ? 40 : 45,
                                    width: TEXT_WIDTH,
                                }
                            ]}>
                                {option.do_options}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>


            <View
                style={[
                    styles.stickyButtonBox,
                    {
                        paddingBottom: Math.max(bottom, 8),
                    },
                ]}
            >
                <Button
                    title={"입장 선택 완료"}
                    styles={{
                        container: {
                            width: '92%',
                            alignSelf: 'center',
                        }
                    }}
                    onPress={() => { handleSubmit() }}
                    disabled={!selectedOption}
                />
            </View>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
    },

    choicesContainer: {
        width: '92%',
        alignSelf: 'center',
        paddingVertical: 15,
    },
    choiceBox: {
        borderRadius: 5,
        width: '100%',
    },
    choiceText: {
        fontWeight: '600',
        padding: 25,
    },

    stickyButtonBox: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: 10, 
        paddingTop: 20,
    },
});

export default DiscussChooseScreen;