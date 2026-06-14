import { View, StyleSheet, Text, FlatList, Pressable, useWindowDimensions } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRef, useState, useMemo, useEffect } from 'react';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet'; // BottomSheetBackdrop 추가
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
import { useScale } from "../../../hooks/useScale";


const textMap = {
    book: '한 권 모임',
    time: '습관 형성 모임',
    subject: '주제별 모임'
};

const API_BASE = '';

/* 모달에서 고른 한글 라벨을 백엔드 파라미터로 변환 */
const mapSortToQuery = (label) => {
    // '최신순' | '인기순(좋아요 많은 순)'
    if (label.startsWith('인기순')) return 'popular';
    return 'newest';
};
const mapDeadlineToQuery = (label) => {
    // '전체' | '모집 중' | '모집 마감'
    if (label === '모집 중') return 'open';
    if (label === '모집 마감') return 'closed';
    return 'all';
};


async function fetchGatherings({ type, sortLabel, deadlineLabel, page = 1, limit = 20 }) {
    const sort = mapSortToQuery(sortLabel);
    const deadline = mapDeadlineToQuery(deadlineLabel);

    const res = await axios.get(`${API_BASE}/gathering/list`, {
        params: { type, sort, deadline, page, limit },
        timeout: 8000,
    });

    const { data } = res.data; // [{ id, gs_cover, cover_is_url, ... }]
    console.log(data);

    // 커버 URI 정규화
    return data.map(item => ({
        ...item,
        coverUri: item.gs_cover_url,
    }));
}

const GatheringTypeScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const navigation = useNavigation();
    const route = useRoute();

    const { type } = route.params; //book, subject, time

    // 상태
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['50%'], []);
    const [filterType, setFilterType] = useState(null); // 'sort' 또는 'deadline'


    const [categoryTab, setCategoryTab] = useState(''); // 초기 탭
    // 각 필터의 선택된 값들을 관리하는 상태 추가(실제 적용)
    const [selectedSort, setSelectedSort] = useState('최신순');
    const [selectedDeadline, setSelectedDeadline] = useState('전체');

    // 임시 선택값들 (모달 안에서만 사용)
    const [tempSelectedSort, setTempSelectedSort] = useState('최신순');
    const [tempSelectedDeadline, setTempSelectedDeadline] = useState('전체');


    // 리스트 호출
    const fetchList = async (nextPage = 1) => {
        setLoading(true);
        try {
            const rows = await fetchGatherings({
                type,
                sortLabel: selectedSort,
                deadlineLabel: selectedDeadline,
                page: nextPage,
                limit: 20,
            });
            
            setItems(prev => {
                const merged = nextPage === 1 ? rows : [...prev, ...rows];
                const uniqMap = new Map();
                merged.forEach(item => {
                    uniqMap.set(item.id, item);
                });
                return Array.from(uniqMap.values());
            });
            setPage(nextPage);
        } catch (e) {
            console.error('list error', e?.response?.data || e.message);
        } finally {
            setLoading(false);
        }
    };

    // type, 정렬, 마감상태 변경 시 1페이지부터 다시
    useEffect(() => { fetchList(1); }, [type, selectedSort, selectedDeadline]);


    // 필터 타입과 탭 이름 매핑
    const filterTypeToTab = {
        'sort': '정렬',
        'deadline': '모집 마감 여부'
    };

    // 필터 모달 열기
    const openFilterModal = (filterCategory) => {
        setFilterType(filterCategory);
        const initialTab = filterTypeToTab[filterCategory];
        setCategoryTab(initialTab);

        // 현재 실제값을 임시값에 복사
        setTempSelectedSort(selectedSort);
        setTempSelectedDeadline(selectedDeadline);

        sheetRef.current?.expand();
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSort(selectedSort);
        setTempSelectedDeadline(selectedDeadline);
        sheetRef.current?.close();
        setCategoryTab('');
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSort(tempSelectedSort);
        setSelectedDeadline(tempSelectedDeadline);

        // 여기서 실제 정렬/필터링 로직 실행
        console.log('정렬 확정:', tempSelectedSort);
        console.log('마감여부 확정:', tempSelectedDeadline);

        sheetRef.current?.close();
        setCategoryTab('');
    };

    // 임시 선택 변경 핸들러들 (바로 반영 안됨)
    const handleTempSortChange = (selectedValue) => {
        setTempSelectedSort(selectedValue);
    };

    const handleTempDeadlineChange = (selectedValue) => {
        setTempSelectedDeadline(selectedValue);
    };

    const renderTabContents = () => {

        const sortOptions = ['최신순', '인기순(좋아요 많은 순)'];
        const deadlineOptions = ['전체', '모집 중', '모집 마감'];

        const renderContent = {
            '정렬': (
                <FilterModal
                    options={sortOptions}
                    defaultSelected={tempSelectedSort} // 임시값 사용
                    onSelectionChange={handleTempSortChange} // 임시 핸들러 사용
                />
            ),
            '모집 마감 여부': (
                <FilterModal
                    options={deadlineOptions}
                    defaultSelected={tempSelectedDeadline} // 임시값 사용
                    onSelectionChange={handleTempDeadlineChange} // 임시 핸들러 사용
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
                    {['정렬', '모집 마감 여부'].map((tab) => {
                        const isActive = categoryTab === tab;
                        const underlineWidthMap = {
                            '정렬': 40,
                            '모집 마감 여부': 110,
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
                    <Text style={{ fontSize: 18, fontWeight: '600', }}>{textMap[type]}</Text>
                    <BellIcon />
                </View>

                {/* 필터 버튼 */}
                <View style={{ paddingLeft: 20, marginTop: 10, flexDirection: 'row', gap: 5 }}>
                    <FilterButton
                        title={selectedSort} // 동적 라벨
                        defaultValue={"최신순"}
                        onPress={() => openFilterModal('sort')}
                    />
                    <FilterButton
                        title={selectedDeadline} // 동적 라벨
                        defaultValue={"전체"}
                        onPress={() => openFilterModal('deadline')}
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
                    columnWrapperStyle={{ justifyContent: "flex-start", gap: scale(12), marginBottom: 10 }}
                    contentContainerStyle={{
                        marginTop: 0,
                        paddingHorizontal: verticalScale(20), //강제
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
export default GatheringTypeScreen;