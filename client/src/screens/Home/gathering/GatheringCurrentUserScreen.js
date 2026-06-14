// 내가 좋아요한 모임 or 내가 참여한 모임
import { View, StyleSheet, Text, FlatList, Pressable, useWindowDimensions } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRef, useState, useMemo, useEffect } from 'react';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BackButton from '../../../components/Common/BackButton';
import BellIcon from "../../../../assets/icons/bell.svg";
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import { GRAY, WHITE, BLACK, PRIMARY } from "../../../colors";
import FilterButton from "../../../components/Common/FilterButton";
import GatheringItem from "../../../components/Gathering/GatheringItem";
import FilterModal from "../../../components/Feed/FilterModal";
import axios from "axios";
import * as FileSystem from "expo-file-system/legacy";
import { MainRoutes } from "../../../navigations/routes";
import { useUserState } from "../../../contexts/UserContext";


const textMap = {
    good: '내가 좋아요한 모임',
    join: '내가 참여한 모임',
};

const API_BASE = '';

/* 모달에서 고른 한글 라벨을 백엔드 파라미터로 변환 */
const mapSortToQuery = (label) => {
    // '최신순' | '인기순(좋아요 많은 순)'
    if (label.startsWith('인기순')) return 'popular';
    return 'newest';
};
const mapTypeToQuery = (label) => {
    // '전체' | '모집 중' | '모집 마감'
    if (label === '한 권 중심 모임') return 'book';
    if (label === '주제별 모임') return 'subject';
    if (label === '습관 형성 모임') return 'time';
    return 'all';
};


async function fetchGatherings({ current, userId, sortLabel, typeLabel, page = 1 }) {
    const sort = mapSortToQuery(sortLabel);
    const type = mapTypeToQuery(typeLabel);

    const res = await axios.get(`${API_BASE}/gathering/user-list`, {
        params: {
            current,      // good | join
            user_id: userId,
            sort,
            type,
            page
        }
    });

    return res.data.data.map(item => ({
        ...item,
        coverUri: item.gs_cover_url
    }));
}

const GatheringCurrentUserScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute();

    const { current } = route.params; //good, join
    const [user] = useUserState(); //사용자 정보 불러오기

    // 상태
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['50%'], []);
    const [filterType, setFilterType] = useState(null); // 'sort' 또는 'type'


    const [categoryTab, setCategoryTab] = useState(''); // 초기 탭
    // 각 필터의 선택된 값들을 관리하는 상태 추가(실제 적용)
    const [selectedSort, setSelectedSort] = useState('최신순'); 
    const [selectedType, setSelectedType] = useState('전체');

    // 임시 선택값들 (모달 안에서만 사용)
    const [tempSelectedSort, setTempSelectedSort] = useState('최신순');
    const [tempSelectedType, setTempSelectedType] = useState('전체');



    // 리스트 호출
    const fetchList = async (nextPage = 1) => {
        setLoading(true);
        try {
            const rows = await fetchGatherings({
                current,
                userId: user.u_idx,
                sortLabel: selectedSort,
                typeLabel: selectedType,
                page: nextPage,
                limit: 20,
            });
            setItems(prev => nextPage === 1 ? rows : [...prev, ...rows]);
            setPage(nextPage);
        } catch (e) {
            console.error('list error', e?.response?.data || e.message);
        } finally {
            setLoading(false);
        }
    };

    // type, 정렬, 마감상태 변경 시 1페이지부터 다시
    useEffect(() => { fetchList(1); }, [current, selectedSort, selectedType]);


    // 필터 타입과 탭 이름 매핑
    const filterTypeToTab = {
        'sort': '정렬',
        'type': '모임 종류'
    };

    // 필터 모달 열기
    const openFilterModal = (filterCategory) => {
        setFilterType(filterCategory);
        const initialTab = filterTypeToTab[filterCategory];
        setCategoryTab(initialTab);

        // 현재 실제값을 임시값에 복사
        setTempSelectedSort(selectedSort);
        setTempSelectedType(selectedType);

        sheetRef.current?.expand();
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSort(selectedSort);
        setTempSelectedType(selectedType);
        sheetRef.current?.close();
        setCategoryTab('');
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSort(tempSelectedSort);
        setSelectedType(tempSelectedType);

        // 여기서 실제 정렬/필터링 로직 실행
        console.log('정렬 확정:', tempSelectedSort);
        console.log('종류 확정:', tempSelectedType);

        sheetRef.current?.close();
        setCategoryTab('');
    };

    // 임시 선택 변경 핸들러들 (바로 반영 안됨)
    const handleTempSortChange = (selectedValue) => {
        setTempSelectedSort(selectedValue);
    };

    const handleTempTypeChange = (selectedValue) => {
        setTempSelectedType(selectedValue);
    };

    const renderTabContents = () => {

        const sortOptions = ['최신순', '인기순(좋아요 많은 순)'];
        const TypeOptions = ['전체', '한 권 중심 모임', '주제별 모임', '습관 형성 모임'];

        const renderContent = {
            '정렬': (
                <FilterModal
                    options={sortOptions}
                    defaultSelected={tempSelectedSort} // 임시값 사용
                    onSelectionChange={handleTempSortChange} // 임시 핸들러 사용
                />
            ),
            '모임 종류': (
                <FilterModal
                    options={TypeOptions}
                    defaultSelected={tempSelectedType} // 임시값 사용
                    onSelectionChange={handleTempTypeChange} // 임시 핸들러 사용
                />
            ),
        };

        return (
            <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
                    <Pressable onPress={handleCancel}>
                        <Feather name="x" size={24} color="black" />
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
                    {['정렬', '모임 종류'].map((tab) => {
                        const isActive = categoryTab === tab;
                        const underlineWidthMap = {
                            '정렬': 40,
                            '모임 종류': 80,
                        };

                        return (
                            <Pressable
                                key={tab}
                                onPress={() => setCategoryTab(tab)}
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
                    {renderContent[categoryTab] ?? <Text>잘못된 탭</Text>}
                </View>
            </View>
        );
    };

    // Backdrop 렌더링 함수 추가
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0} 
            disappearsOnIndex={-1}
        />
    );

    return (
        <View style={[styles.container]}>
            <View style={{
                paddingTop: top, 
                flex: 1
            }}>
                {/* 고정된 헤더 */}
                <View style={styles.header}>
                    <BackButton
                        onPress={() => navigation.navigate(MainRoutes.HOME_STACK, { screen: 'GatheringList' })}
                    />
                    <Text style={{ fontSize: 18, fontWeight: '600', }}>{textMap[current]}</Text>
                    <Pressable onPress={
                        () => {
                            navigation.navigate(MainRoutes.ALARM);
                        }
                    }>
                        <BellIcon width={40} height={24} />
                    </Pressable>
                </View>

                {/* 필터 버튼 */}
                <View style={{ paddingLeft: 20, marginVertical: 10, flexDirection: 'row', gap: 5 }}>
                    <FilterButton
                        title={selectedSort} // 동적 라벨
                        defaultValue={"최신순"}
                        onPress={() => openFilterModal('sort')}
                    />
                    <FilterButton
                        title={selectedType} // 동적 라벨
                        defaultValue={"전체"}
                        onPress={() => openFilterModal('type')}
                    />
                </View>

                {/* 리스트 */}
                <FlatList
                    data={items}
                    keyExtractor={item => String(item.id)}
                    renderItem={({ item }) => (
                        <Pressable
                            onPress={() => navigation.navigate(
                                MainRoutes.GATHERING_STACK, {
                                screen: 'GatheringDetail',
                                params: {
                                    gs_id: item.id,
                                    coverUri: item.coverUri,
                                    title: item.title,
                                    author: item.author,
                                }
                            }
                            )}
                        >
                            <GatheringItem
                                type={item.gs_type}
                                gatheringName={item.gs_name}
                                maxPeople={item.gs_people}
                                joinPeople={item.join_count}
                                coverUri={item.coverUri}
                                title={item.title}
                                author={item.author}
                                time={item.gs_time}
                                subject={item.gs_subject}
                            />
                        </Pressable>
                    )}
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: "flex-start", gap: 15, marginBottom: 10 }}
                    contentContainerStyle={{
                        marginTop: 15,
                        paddingHorizontal: 20,
                        paddingBottom: bottom
                    }}
                    bounces={false}
                    onEndReachedThreshold={0.5}
                    onEndReached={() => { if (!loading) fetchList(page + 1); }}
                />
            </View>

            {/* BottomSheet */}
            <BottomSheet
                ref={sheetRef}
                index={-1} 
                snapPoints={snapPoints}
                enablePanDownToClose={true}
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
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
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
export default GatheringCurrentUserScreen;