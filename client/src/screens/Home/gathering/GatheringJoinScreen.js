//모임원 리스트
import { View, StyleSheet, Text, TouchableOpacity, Pressable, FlatList } from "react-native";
import BackButton from "../../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { scale, moderateScale, verticalScale } from "../../../scale";
import { BLACK, WHITE, GRAY } from "../../../colors";
import BellIcon from "../../../../assets/icons/bell.svg";
import MemberList from "../../../components/Gathering/MemberList";
import { useUserState } from "../../../contexts/UserContext";
import { useState, useEffect } from "react";
import axios from "axios";
import AlertModal from "../../../components/Common/AlertModal";


const API_BASE = ''; //주소

const GatheringJoinScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    const route = useRoute();
    const [user] = useUserState();

    const [joinData, setJoinData] = useState(null);

    const { gs_id, gs_name } = route.params || {};

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await axios.get(
                    `${API_BASE}/gathering/${gs_id}/members`,
                    {
                        params: { userId: user.u_idx },
                    }
                );

                setJoinData(res.data);
                console.log(res.data);
            } catch (err) {
                console.error('모임원 조회 실패:', err);
                setJoinData({
                    isHead: false,
                    joinPeoples: [],
                });
            }
        };

        fetchMembers();
    }, [gs_id, user.u_idx]);



    // 멤버 렌더링 함수
    const renderMemberItem = ({ item }) => (
        <MemberList
            nicknm={item.nickname}
            customId={item.customId}
            isHead={joinData?.isHead} // 모임장이고 본인일 때
            profileUri={item.profileUri}
            readingTime={item.readingTime}
        />
    );


    return (
        <>
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                {/* 상단 */}
                <View style={styles.backHeader}>
                    <BackButton />
                    <View style={{ flexDirection: 'column', gap: 5, alignItems: 'center' }}>
                        <Text style={{
                            fontSize: moderateScale(16),
                            color: BLACK,
                            fontWeight: '600'
                        }}>모임원</Text>
                        <Text style={{
                            fontSize: moderateScale(12),
                            color: GRAY.DEFAULT
                        }}>{gs_name}</Text>
                    </View>
                    <Pressable
                        onPress={() => { }}
                    >
                        <BellIcon />
                    </Pressable>
                </View>

                {/* 모임원 인원수 */}
                <View style={{ marginHorizontal: scale(15), marginTop: verticalScale(20) }}>
                    <Text style={styles.joinNumber}>모임원 {joinData?.joinPeoples.length}명</Text>
                </View>

                {/* 멤버 */}
                <FlatList
                    data={joinData?.joinPeoples ?? []}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderMemberItem}
                    contentContainerStyle={{
                        paddingBottom: bottom + verticalScale(20), // 하단 여백
                    }}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </>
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
    },
    joinNumber: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: BLACK
    },
});

export default GatheringJoinScreen;