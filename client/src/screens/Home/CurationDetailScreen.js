//큐레이션 상세페이지
import { View, StyleSheet, Text, TouchableOpacity, Pressable, Image, ScrollView } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { scale, moderateScale, verticalScale } from "../../scale";
import { GRAY, BLACK, PRIMARY } from "../../colors";
import Button from "../../components/Common/Button";
import CurationDetailCard from "../../components/Home/CurationDetailCard";


const CurationDetailScreen = () => {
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

            {/* 이미지 + 설명 */}
            <ScrollView
            bounces={false}
            >
                <View>
                    <Image
                        source={require("../../../assets/images/curation1.png")}
                        style={{
                            backgroundColor: GRAY.LIGHT,
                            alignSelf : 'center'
                        }}
                        resizeMode="cover"
                    />
                    <View style={{padding : scale(16)}}>
                        <Text style={{
                            fontSize: moderateScale(12),
                            fontWeight: '600',
                            color: BLACK
                        }}>이달의 큐레이션</Text>
                        <Text style={{
                            marginTop: verticalScale(5),
                            fontSize: moderateScale(20),
                            fontWeight: '400',
                            color: BLACK
                        }}>닷 유저들이 뽑은 이번 봄 문학 BEST 5</Text>
                    </View>
                </View>

                {/* 구분선 */}
                <View
                    style={{
                        height: 1,
                        width: '100%',
                        backgroundColor: GRAY.LIGHT,
                        marginBottom: verticalScale(16)
                    }}
                />
                <View>
                    <Button
                        title="+ 전권 내 서재에 담기"
                        onPress={() => { }}
                        disabled={true}
                        styles={{
                            container: { width: '92%', alignSelf: 'center' }
                        }}
                    />
                </View>

                {/* 큐레이션 */}
                <CurationDetailCard
                    rank={5}
                    title={"다정한 호칭, 이은규"}
                    imageKey={"curation1"}
                    explain={"이은규 시인은 자연을 주요 소재로 삼은 상상력을 운동과 관계를 중심으로 한 역동적 상상력으로 확장하고자 시도합니다. 이를 통해 사라진 것과 지나간 것에 대한 연민을 포착한 아름다운 파동을 유도하는 ‘바람의 지문’, ‘아름다운 약관’, ‘모란을 헛딛다’, ‘바늘구멍 사진기’, ‘아침 꽃을 저녁에 줍다’, ‘역방향으로 흐르는 책’ 등의 시편이 모두 4편으로 나누어 수록되어 있습니다."}
                />

                 <CurationDetailCard
                    rank={4}
                    title={"첫 여름, 완주, 김금희"}
                    imageKey={"curation2"}
                    explain={"이은규 시인은 자연을 주요 소재로 삼은 상상력을 운동과 관계를 중심 으로 한 역동적 상상력으로 확장하고자 시도합니다. 이를 통해 사라진 것과 지나간 것에 대한 연민을 포착한 아름다운 파동을 유도하는 '바람 의 지문, '아름다운 약관', '모란을 헛딛다, 바늘구멍 사진기' '아침 꽃을 저녁에 줍다, '역방향으로 흐르는 책'등의 시편이 모두 4편으로 나누어 수록되어 있습니다."}
                />

                 <CurationDetailCard
                    rank={3}
                    title={"두 사람의 인터내셔널, 김기태"}
                    imageKey={"curation3"}
                    explain={"이은규 시인은 자연을 주요 소재로 삼은 상상력을 운동과 관계를 중심으로 한 역동적 상상력으로 확장하고자 시도합니다. 이를 통해 사라진 것과 지나간 것에 대한 연민을 포착한 아름다운 파동을 유도하는 ‘바람의 지문’, ‘아름다운 약관’, ‘모란을 헛딛다’, ‘바늘구멍 사진기’, ‘아침 꽃을 저녁에 줍다’, ‘역방향으로 흐르는 책’ 등의 시편이 모두 4편으로 나누어 수록되어 있습니다."}
                />

                 <CurationDetailCard
                    rank={2}
                    title={"당신의 세계는 아직도 바다와 빗소리와 작약을 취급하는지, 김경미"}
                    imageKey={"curation4"}
                    explain={"이은규 시인은 자연을 주요 소재로 삼은 상상력을 운동과 관계를 중심으로 한 역동적 상상력으로 확장하고자 시도합니다. 이를 통해 사라진 것과 지나간 것에 대한 연민을 포착한 아름다운 파동을 유도하는 ‘바람의 지문’, ‘아름다운 약관’, ‘모란을 헛딛다’, ‘바늘구멍 사진기’, ‘아침 꽃을 저녁에 줍다’, ‘역방향으로 흐르는 책’ 등의 시편이 모두 4편으로 나누어 수록되어 있습니다."}
                />
                 <CurationDetailCard
                    rank={1}
                    title={"작별하지 않는다, 한강"}
                    imageKey={"curation5"}
                    explain={"이은규 시인은 자연을 주요 소재로 삼은 상상력을 운동과 관계를 중심으로 한 역동적 상상력으로 확장하고자 시도합니다. 이를 통해 사라진 것과 지나간 것에 대한 연민을 포착한 아름다운 파동을 유도하는 ‘바람의 지문’, ‘아름다운 약관’, ‘모란을 헛딛다’, ‘바늘구멍 사진기’, ‘아침 꽃을 저녁에 줍다’, ‘역방향으로 흐르는 책’ 등의 시편이 모두 4편으로 나누어 수록되어 있습니다."}
                />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-between',
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingBottom: verticalScale(15),
    },
});

export default CurationDetailScreen;