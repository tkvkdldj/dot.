//독서토론 리스트 화면
import { Pressable, StyleSheet, Text, View, FlatList, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useState, useMemo, useEffect, useRef } from "react";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainRoutes, ContentRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import BellIcon from "../../../../assets/icons/bell.svg";
import DiscussionItem from "../../../components/Discussion/DiscussionItem";
import FilterButton from "../../../components/Common/FilterButton";
import FilterModal from "../../../components/Feed/FilterModal";
import InputFAB from "../../../components/Common/InputFAB";
import CheckIcon from "../../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import { GRAY, PRIMARY, WHITE, BLACK } from "../../../colors";
import axios from "axios";
import { scale, verticalScale, moderateScale } from "../../../scale";


const DiscussListScreen = () => {

    const { top, bottom } = useSafeAreaInsets();
    const navigation = useNavigation();

    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['50%'], []);
    const [filterType, setFilterType] = useState(null); // 'sort' 또는 'scope'


    const [categoryTab, setCategoryTab] = useState(''); // 초기 탭
    // 각 필터의 선택된 값들을 관리하는 상태 추가(실제 적용)
    const [selectedSort, setSelectedSort] = useState('최신순'); // 초기값 설정
    const [selectedScope, setSelectedScope] = useState('전체'); // 초기값 설정

    // 임시 선택값들 (모달 안에서만 사용)
    const [tempSelectedSort, setTempSelectedSort] = useState('최신순');
    const [tempSelectedScope, settempSelectedScope] = useState('전체');

    //백엔드 데이터
    const [discussions, setDiscussions] = useState([]);
    const [loading, setLoading] = useState(false);

    const sortMap = {
        '최신순': 'latest',
        '인기순(참여자 많은 순)': 'popular',
        '댓글 많은 순': 'comment',
    };

    const scopeMap = {
        '전체': '전체',
        '누구나 참여': 'all',
        '읽은 사람만 참여': 'readOnly',
    };

    const fetchDiscussions = async () => {
        try {
            setLoading(true);
            const res = await axios.get("주소/discussion/list", {
                params: {
                    sort: sortMap[selectedSort],
                    scope: scopeMap[selectedScope] !== '전체' ? scopeMap[selectedScope] : undefined,
                },
            });
            setDiscussions(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDiscussions();
    }, [selectedSort, selectedScope]);

    const renderItem = ({ item }) => (
        <Pressable
            onPress={() => navigation.navigate(
                MainRoutes.DISCUSSION_STACK, {
                screen: 'DiscussOutline', params: {
                    id: item.ds_idx,
                    userId: item.ds_u_idx,
                    title: item.ds_title,
                    content: item.ds_content,
                    bookTitle: item.m_title,
                    author: item.m_author,
                    publisher: item.m_publisher,
                    cover: item.m_cover,
                    scope: item.ds_scope,
                }
            }
            )}
        >
            <DiscussionItem
                coverUri={item.m_cover}
                discussionName={item.ds_title}
                joinPeople={item.joinPeople}
                commentNumber={item.commentNumber}
                bookTitle={item.m_title}
                author={item.m_author}
                scope={item.ds_scope}
            />
        </Pressable>
    );

    // 필터 타입과 탭 이름 매핑
    const filterTypeToTab = {
        'sort': '정렬',
        'scope': '참여자 범위'
    };

    // 필터 모달 열기
    const openFilterModal = (filterCategory) => {
        setFilterType(filterCategory);
        const initialTab = filterTypeToTab[filterCategory];
        setCategoryTab(initialTab);

        // 현재 실제값을 임시값에 복사
        setTempSelectedSort(selectedSort);
        settempSelectedScope(selectedScope);

        sheetRef.current?.expand();
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSort(selectedSort);
        settempSelectedScope(selectedScope);
        sheetRef.current?.close();
        setCategoryTab('');
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSort(tempSelectedSort);
        setSelectedScope(tempSelectedScope);

        // 여기서 실제 정렬/필터링 로직 실행
        console.log('정렬 확정:', tempSelectedSort);
        console.log('참여자 범위 확정:', tempSelectedScope);

        sheetRef.current?.close();
        setCategoryTab('');
    };

    // 임시 선택 변경 핸들러들 (바로 반영 안됨)
    const handleTempSortChange = (selectedValue) => {
        setTempSelectedSort(selectedValue);
    };

    const handleTempScopeChange = (selectedValue) => {
        settempSelectedScope(selectedValue);
    };


    const renderTabContents = () => {

        const sortOptions = ['최신순', '인기순(참여자 많은 순)', '댓글 많은 순'];
        const scopeOptions = ['전체', '누구나 참여', '읽은 사람만 참여'];

        const renderContent = {
            '정렬': (
                <FilterModal
                    options={sortOptions}
                    defaultSelected={tempSelectedSort} // 임시값 사용
                    onSelectionChange={handleTempSortChange} // 임시 핸들러 사용
                />
            ),
            '참여자 범위': (
                <FilterModal
                    options={scopeOptions}
                    defaultSelected={tempSelectedScope} // 임시값 사용
                    onSelectionChange={handleTempScopeChange} // 임시 핸들러 사용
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
                    {['정렬', '참여자 범위'].map((tab) => {
                        const isActive = categoryTab === tab;
                        const underlineWidthMap = {
                            '정렬': 40,
                            '참여자 범위': 90,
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
        <>
            <View style={[styles.container, { paddingTop: top }]}>
                {/* 고정된 헤더 */}
                <View style={styles.header}>
                    <BackButton
                        onPress={() => navigation.navigate(MainRoutes.CONTENT_TAB, {
                            screen: ContentRoutes.MAIN_HOME,
                        })}
                    />
                    <Text style={{ fontSize: 18, fontWeight: '600', }}>독서 토론</Text>
                    <Pressable onPress={
                        () => {
                            navigation.navigate(MainRoutes.ALARM);
                        }
                    }>
                        <BellIcon width={40} height={24} />
                    </Pressable>
                </View>

                <View style={{ paddingLeft: 16 }}>
                    <View style={{ flexDirection: 'row', marginVertical: 15, }}>
                        <FilterButton
                            title={selectedSort} // 동적 라벨
                            defaultValue={"최신순"}
                            onPress={() => openFilterModal('sort')}
                        />
                        <FilterButton
                            title={selectedScope} // 동적 라벨
                            defaultValue={"전체"}
                            onPress={() => openFilterModal('scope')}
                        />
                    </View>

                    <FlatList
                        data={discussions}
                        keyExtractor={(item) => item.ds_idx.toString()}
                        renderItem={renderItem}
                        numColumns={2}
                        columnWrapperStyle={{ justifyContent: "flex-start", gap: 16, marginBottom: verticalScale(15) }}
                        contentContainerStyle={{
                            paddingBottom: bottom + verticalScale(80),
                        }}
                        ListEmptyComponent={() =>
                            loading ? (
                                <ActivityIndicator size="small" color={GRAY.DEFAULT} style={{ marginTop: 30 }} />
                            ) : (
                                <Text style={{ marginTop: 30 }}>토론이 없습니다.</Text>
                            )
                        }
                        bounces={false}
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

            {/* 플로팅 버튼 */}
            <InputFAB
                onPress={() => navigation.navigate(
                    MainRoutes.DISCUSSION_STACK, {
                    screen: 'DiscussMake',
                    params: { isNewFlow: true } // 새로운 플로우임을 표시
                }
                )}
            />

        </>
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


export default DiscussListScreen;