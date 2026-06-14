//모임 내 포스트 
import { View, StyleSheet, Text, TouchableOpacity, Pressable, FlatList, ActivityIndicator } from "react-native";
import BackButton from "../../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import { scale, moderateScale, verticalScale } from "../../../scale";
import { BLACK, WHITE, GRAY, PRIMARY } from "../../../colors";
import BellIcon from "../../../../assets/icons/bell.svg";
import PostCard from "../../../components/Feed/PostCard";
import FilterButton from "../../../components/Common/FilterButton";
import FilterModal from "../../../components/Feed/FilterModal";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useRef, useMemo, useState, useCallback } from "react";
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import { MainRoutes } from "../../../navigations/routes";


const GatheringPostLisScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();

    const route = useRoute();
    const { gs_id, gs_name } = route.params || {};

    // 로딩/에러 상태
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    //최신순/인기순 정렬
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['50%'], []);
    const [filterType, setFilterType] = useState(null); //

    const [freeCategoryTab, setFreeCategoryTab] = useState(''); // 필터 초기 탭
    const [gatheringPosts, setGatheringPosts] = useState([]); // 실제 데이터 상태

    // 각 필터의 선택된 값들을 관리하는 상태 추가
    const [selectedSort, setSelectedSort] = useState('최신순'); // 초기값 설정
    const [tempSelectedSort, setTempSelectedSort] = useState('최신순');

    const sortMap = {
        '최신순': 'latest',
        '인기순(조회순)': 'popular',
    };

    // 필터 타입과 탭 이름 매핑
    const filterTypeToTab = {
        'sort': '정렬',
    };

    useFocusEffect(
        useCallback(() => {
            const fetchPosts = async () => {
                try {
                    setLoading(true);
                    setError(null);

                    const queryParams = new URLSearchParams({
                        gs_id: gs_id,
                        sort: sortMap[selectedSort],
                    });

                    const response = await fetch(`주소/gathering/get-post?${queryParams}`);
                    const data = await response.json();

                    if (data.success) {
                        console.log(data.posts);
                        setGatheringPosts(data.posts);
                    } else {
                        setError("게시글을 불러오지 못했습니다.");
                    }
                } catch (err) {
                    console.error("API 오류:", err);
                    setError("서버에 연결할 수 없습니다.");
                } finally {
                    setLoading(false);
                }
            };

            fetchPosts();
        }, [selectedSort])
    );




    // 자유 필터 모달 열기
    const openFilterModal = (filterCategory) => {
        setFilterType(filterCategory);
        const initialTab = filterTypeToTab[filterCategory];
        setFreeCategoryTab(initialTab);

        // 현재 실제값을 임시값에 복사
        setTempSelectedSort(selectedSort);
        sheetRef.current?.expand();
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSort(selectedSort);
        sheetRef.current?.close();

        setFreeCategoryTab('');
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSort(tempSelectedSort);

        // 여기서 실제 정렬/필터링 로직 실행
        console.log('정렬 확정:', tempSelectedSort);

        sheetRef.current?.close();
        setFreeCategoryTab('');
    };

    // 임시 선택 변경 핸들러들 (바로 반영 안됨)
    const handleTempSortChange = (selectedValue) => {
        setTempSelectedSort(selectedValue);
    };

    // Backdrop 렌더링 함수 추가 (바텀시트 공통)
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0} 
            disappearsOnIndex={-1}
        />
    );

    const renderTabContents = () => {
        const sortOptions = ['최신순', '인기순(조회순)'];

        const renderContent = {

            '정렬': (
                <FilterModal
                    options={sortOptions}
                    defaultSelected={tempSelectedSort} // 임시값 사용
                    onSelectionChange={handleTempSortChange} // 임시 핸들러 사용
                />
            ),
        };

        return (
            <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
                    <Pressable onPress={handleCancel}>
                        <Feather name="x" size={24} color={BLACK} />
                    </Pressable>
                    <Pressable onPress={handleConfirm}>
                        <CheckIcon />
                    </Pressable>
                </View>
                {/* 탭 컨텐츠영역 */}
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        marginTop: 15,
                        marginBottom: 10,
                        paddingHorizontal: 20,
                    }}
                >
                    {['정렬'].map((tab) => {
                        const isActive = freeCategoryTab === tab;
                        const underlineWidthMap = {
                            '정렬': 40,
                        };

                        return (
                            <Pressable
                                key={tab}
                                onPress={() => setFreeCategoryTab(tab)}
                                style={{
                                    marginRight: 20,
                                    alignItems: 'center',
                                    width: underlineWidthMap[tab]
                                }}
                            >
                                <View style={{ alignItems: 'center' }}>
                                    <Text
                                        numberOfLines={1}
                                        style={{
                                            color: isActive ? BLACK : PRIMARY.LIGHT,
                                            fontWeight: '600',
                                            fontSize: 16,
                                            marginBottom: 3,
                                            lineHeight: 18,

                                        }}
                                    >
                                        {tab}
                                    </Text>
                                    <View
                                        style={{
                                            height: 2,
                                            width: underlineWidthMap[tab],
                                            backgroundColor: isActive ? BLACK : PRIMARY.LIGHT,
                                            marginTop: 4,
                                        }}
                                    />
                                </View>
                            </Pressable>
                        );
                    })}
                </View>

                {/* 조건부 렌더링 */}
                <View style={{ paddingHorizontal: 20 }}>
                    {renderContent[freeCategoryTab] ?? <Text>잘못된 탭</Text>}
                </View>
            </View>
        );
    };


    return (
        <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
            {/* 상단 */}
            <View style={styles.backHeader}>
                <BackButton/>
                <View style={{ flexDirection: 'column', gap: 5, alignItems: 'center' }}>
                    <Text style={{
                        fontSize: moderateScale(16),
                        color: BLACK,
                        fontWeight: '600'
                    }}>모임 내 포스트</Text>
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

            {/* 모임 포스트 수 */}
            <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginHorizontal: scale(15),
                marginTop: verticalScale(20)
            }}>
                <Text style={styles.postNumber}>포스트 {gatheringPosts.length}개</Text>
                <FilterButton
                    title={selectedSort} // 동적 라벨
                    defaultValue={"최신순"}
                    onPress={() => {
                        openFilterModal('sort');
                    }}
                />
            </View>

            {/* 포스트 */}
            <View style={{ flex: 1, marginTop: verticalScale(20) }}>
                {/* 로딩 & 에러 상태 처리 */}
                {loading ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 }}>
                        <ActivityIndicator size="small" color={GRAY.DEFAULT} />

                    </View>
                ) : error ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 }}>
                        <Text style={{ color: GRAY.DARK }}>{error}</Text>
                        <Pressable
                            onPress={() => {
                                setError(null);
                                setLoading(true);
                                setFreePosts([]);
                            }}
                            style={{
                                marginTop: 15,
                                paddingVertical: 8,
                                paddingHorizontal: 16,
                                backgroundColor: PRIMARY.DEFAULT,
                                borderRadius: 8,
                            }}
                        >
                            <Text style={{ color: WHITE, fontWeight: "600" }}>다시 시도</Text>
                        </Pressable>
                    </View>
                ) : (

                    <FlatList
                        data={gatheringPosts}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <PostCard
                                profileUri={item.profileUri}
                                nickname={item.nickname}
                                userId={item.userId}
                                title={item.title}
                                text={item.text}
                                heart={item.heart}
                                comment={item.comment}
                                hits={item.hits}
                                time={item.time}
                                books={item.imageUrls}
                                onPress={() => {
                                    navigation.navigate(MainRoutes.GATHERING_STACK, {
                                        screen: 'GatheringPostDetail',
                                        params: {
                                            postId: item.id,
                                            profileUri: item.profileUri,
                                            nickname: item.nickname,
                                            userId: item.userId,
                                        }
                                    })
                                }}
                            />
                        )}

                        contentContainerStyle={{
                            paddingHorizontal: 15,
                            paddingBottom: bottom,


                        }}
                        showsVerticalScrollIndicator={false}
                        bounces={false}
                    />

                )}
            </View>


            {/* 자유 필터 BottomSheet */}
            <BottomSheet
                ref={sheetRef}
                index={-1}
                snapPoints={snapPoints}
                enablePanDownToClose={true}
                stackBehavior="above"
                containerStyle={{ zIndex: 100 }}
                backgroundStyle={styles.bottomSheetBackground}
                handleIndicatorStyle={styles.handleIndicator}
                backdropComponent={renderBackdrop}
            >
                <BottomSheetView style={styles.bottomSheetContent}>
                    {renderTabContents()}
                </BottomSheetView>
            </BottomSheet>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-between',
        flex: 1,
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: scale(20),
    },
    postNumber: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: BLACK
    },
    // BottomSheet 관련 스타일
    bottomSheetBackground: {
        backgroundColor: WHITE,        
        borderTopLeftRadius: 15,      
        borderTopRightRadius: 15,
        shadowColor: BLACK,           
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    handleIndicator: {
        backgroundColor: GRAY.LIGHT,
        marginTop: 5,
        width: '40%',
        height: 5,
    },
    bottomSheetContent: {
        flex: 1,
        paddingVertical: 10,
    },
});

export default GatheringPostLisScreen;