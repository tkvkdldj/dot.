//피드 화면
import {
    StyleSheet, Text, View, Pressable, ScrollView,
    FlatList, ActivityIndicator, useWindowDimensions
} from "react-native";
import SearchField from "../../components/Feed/SearchField";
import { WHITE, PRIMARY, BLACK, GRAY } from "../../colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { useNavigation, useRoute } from "@react-navigation/native";
import FilterButton from "../../components/Common/FilterButton";
import FilterModal from "../../components/Feed/FilterModal";
import FilterFollowers from "../../components/Feed/FilterFollowers";
import ArrayPost from "../../components/Feed/ArrayPost";
import PostCard from "../../components/Feed/PostCard";
import InputFAB from "../../components/Common/InputFAB";
import { MainRoutes } from "../../navigations/routes";
import axios from "axios";
import TextButton from "../../components/Common/TextButton";
import { TabView, SceneMap, TabBar } from "react-native-tab-view"; //탭뷰 전환
import CheckIcon from "../../../assets/icons/checkmark.svg";
import Feather from '@expo/vector-icons/Feather';
import { useUserState } from "../../contexts/UserContext";
import { useScale } from "../../hooks/useScale";

const FeedScreen = () => {
    const { top, bottom } = useSafeAreaInsets();
    const { scale, verticalScale, moderateScale } = useScale();

    const [user] = useUserState(); //사용자 정보 불러오기

    const layout = useWindowDimensions();

    const route = useRoute();
    //미션 컴플릿 후 이동
    const { type } = route.params || {};
    // -> type이 있으면 미션 피드 탭으로 이동, 카테고리도 해당 카테고리로

    const navigation = useNavigation();


    /* ---------- 자유 피드 관련 필터 시작 ------------- */
    // BottomSheet 관련 상태
    const sheetRef = useRef(null);
    const snapPoints = useMemo(() => ['55%'], []);
    const [filterType, setFilterType] = useState(null); //

    const [freeCategoryTab, setFreeCategoryTab] = useState(''); // 자유 필터 초기 탭
    const [freePosts, setFreePosts] = useState([]); // 실제 데이터 상태

    // 로딩/에러 상태
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 각 필터의 선택된 값들을 관리하는 상태 추가(실제 적용)
    const [selectedSort, setSelectedSort] = useState('최신순'); // 초기값 설정
    const [selectedSubject, setSelectedSubject] = useState('전체'); // 
    const [selectedWriter, setSelectedWriter] = useState('전체'); // 
    const [selectedPeriod, setSelectedPeriod] = useState('전체'); // 

    // 임시 선택값들 (모달 안에서만 사용)
    const [tempSelectedSort, setTempSelectedSort] = useState('최신순');
    const [tempSelectedSubject, setTempSelectedSubject] = useState('전체'); // 
    const [tempSelectedWriter, setTempSelectedWriter] = useState('전체'); // 
    const [tempSelectedPeriod, setTempSelectedPeriod] = useState('전체'); // 

    const sortMap = {
        '최신순': 'latest',
        '인기순(조회순)': 'popular',
    };

    const subjectMap = {
        '전체': '전체', //전체의 경우 카테고리 이름을 변경해야함 '말머리'
        '책 추천': 'recommend',
        '질문': 'question',
        '잡담': 'talk',
        '서점 / 도서관': 'environment',
        '기타': 'etc',
    };

    const writerMap = {
        '전체': '전체', //'작성자'
        '나를 팔로우하는 사람만': 'follower',
        '내가 팔로잉하는 사람만': 'following'
    };

    const periodMap = {
        '전체': '전체', //'작성 시기'
        '오늘': 'today',
        '이번 주': 'week',
        '이번 달': 'month',
        '이번 년도': 'year',
    };

    // 필터 타입과 탭 이름 매핑
    const filterTypeToTab = {
        'sort': '정렬',
        'subject': '말머리',
        'writer': '작성자',
        'period': '작성 시기'
    };

    // 자유 필터 모달 열기
    const openFilterModal = (filterCategory) => {
        setFilterType(filterCategory);
        const initialTab = filterTypeToTab[filterCategory];
        setFreeCategoryTab(initialTab);

        // 현재 실제값을 임시값에 복사
        setTempSelectedSort(selectedSort);
        setTempSelectedSubject(selectedSubject);
        setTempSelectedWriter(selectedWriter);
        setTempSelectedPeriod(selectedPeriod);

        sheetRef.current?.expand();
    };

    // X 버튼: 취소
    const handleCancel = () => {
        // 임시값을 원래값으로 되돌리기
        setTempSelectedSort(selectedSort);
        setTempSelectedSubject(selectedSubject);
        setTempSelectedWriter(selectedWriter);
        setTempSelectedPeriod(selectedPeriod);

        sheetRef.current?.close();

        setFreeCategoryTab('');
    };

    // 체크 버튼: 확인
    const handleConfirm = () => {
        // 임시값을 실제값에 반영
        setSelectedSort(tempSelectedSort);
        setSelectedSubject(tempSelectedSubject);
        setSelectedWriter(tempSelectedWriter);
        setSelectedPeriod(tempSelectedPeriod);

        // 여기서 실제 정렬/필터링 로직 실행
        console.log('정렬 확정:', tempSelectedSort);

        sheetRef.current?.close();
        setFreeCategoryTab('');
    };

    // 임시 선택 변경 핸들러들 (바로 반영 안됨)
    const handleTempSortChange = (selectedValue) => {
        setTempSelectedSort(selectedValue);
    };

    const handleTempSubjectChange = (selectedValue) => {
        setTempSelectedSubject(selectedValue);
    };

    const handleTempWriterChange = (selectedValue) => {
        setTempSelectedWriter(selectedValue);
    };

    const handleTempPeriodChange = (selectedValue) => {
        setTempSelectedPeriod(selectedValue);
    };


    const renderTabContents = () => {
        const sortOptions = ['최신순', '인기순(조회순)'];
        const subjectOptions = ['전체', '책 추천', '질문', '잡담', '서점 / 도서관', '기타'];
        const writerOptions = ['전체', '나를 팔로우하는 사람만', '내가 팔로잉하는 사람만'];
        const periodOptions = ['전체', '오늘', '이번 주', '이번 달', '이번 년도'];


        const renderContent = {

            '정렬': (
                <FilterModal
                    options={sortOptions}
                    defaultSelected={tempSelectedSort} // 임시값 사용
                    onSelectionChange={handleTempSortChange} // 임시 핸들러 사용
                />
            ),
            '말머리': (
                <FilterModal
                    options={subjectOptions}
                    defaultSelected={tempSelectedSubject} // 임시값 사용
                    onSelectionChange={handleTempSubjectChange} // 임시 핸들러 사용
                />
            ),
            '작성자': (
                <FilterModal
                    options={writerOptions}
                    defaultSelected={tempSelectedWriter} // 임시값 사용
                    onSelectionChange={handleTempWriterChange} // 임시 핸들러 사용
                />
            ),
            '작성 시기': (
                <FilterModal
                    options={periodOptions}
                    defaultSelected={tempSelectedPeriod} // 임시값 사용
                    onSelectionChange={handleTempPeriodChange} // 임시 핸들러 사용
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
                    {['정렬', '말머리', '작성자', '작성 시기'].map((tab) => {
                        const isActive = freeCategoryTab === tab;
                        const underlineWidthMap = {
                            '정렬': 40,
                            '말머리': 50,
                            '작성자': 50,
                            '작성 시기': 70,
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

    // FilterButton의 title을 동적으로 결정하는 헬퍼 함수 추가
    const getFilterButtonTitle = (value, filterType) => {
        // '전체'인 경우 필터 타입 이름을 보여주기
        if (value === '전체') {
            const typeNameMap = {
                'subject': '말머리',
                'writer': '작성자',
                'period': '작성 시기'
            };
            return typeNameMap[filterType] || value;
        }
        return value; // '전체'가 아니면 그 값 그대로 보여주기
    };

    /* ---------- 자유 피드 관련 필터 끝 ------------- */

    /* ---------- 자유 피드 API 연동 ---------- */
    useFocusEffect(
        useCallback(() => {
            if (!user) return;
            //console.log(navigation.getParent());
            const fetchPosts = async () => {
                try {
                    setLoading(true);
                    setError(null);

                    const queryParams = new URLSearchParams({
                        sort: sortMap[selectedSort],
                        subject: subjectMap[selectedSubject],
                        writer: writerMap[selectedWriter],
                        period: periodMap[selectedPeriod],
                        userId: user?.u_idx || "",
                    });

                    const response = await fetch(`주소/free/post?${queryParams}`);
                    const data = await response.json();

                    if (data.success) {
                        setFreePosts(data.posts);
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
        }, [selectedSort, selectedSubject, selectedWriter, selectedPeriod, user])
    );

    /* ---------- 미션 피드 관련 필터 시작 ------------ */
    //데이터
    const [missionPosts, setMissionPosts] = useState([]);
    // 로딩/에러 상태
    const [missionLoading, setMissionLoading] = useState(false);
    const [missionError, setMissionError] = useState(null);

    // BottomSheet 관련 상태
    const missionSheetRef = useRef(null);
    const missionSnapPoints = useMemo(() => ['55%'], []);
    const [missionFilterType, setMissionFilterType] = useState(null);
    const [missionCategoryTab, setMissionCategoryTab] = useState('');

    // 각 필터의 선택된 값들을 관리하는 상태 추가(실제 적용)
    const [missionSelectedSort, setMissionSelectedSort] = useState('최신순');
    const [missionSelectedCategory, setMissionSelectedCategory] = useState('전체');
    const [missionSelectedGenre, setMissionSelectedGenre] = useState('전체');
    const [missionSelectedWriter, setMissionSelectedWriter] = useState('전체');
    const [missionSelectedPeriod, setMissionSelectedPeriod] = useState('전체');

    // 임시 선택값들 (모달 안에서만 사용)
    const [missionTempSelectedSort, setMissionTempSelectedSort] = useState('최신순');
    const [missionTempSelectedCategory, setMissionTempSelectedCategory] = useState('전체');
    const [missionTempSelectedGenre, setMissionTempSelectedGenre] = useState('전체');
    const [missionTempSelectedWriter, setMissionTempSelectedWriter] = useState('전체');
    const [missionTempSelectedPeriod, setMissionTempSelectedPeriod] = useState('전체');

    const missionFilterTypeToTab = {
        'sort': '정렬',
        'category': '카테고리',
        'genre': '장르',
        'writer': '작성자',
        'period': '작성 시기'
    };

    // 미션 필터 모달 열기
    const openMissionFilterModal = (filterCategory) => {
        setMissionFilterType(filterCategory);
        const initialTab = missionFilterTypeToTab[filterCategory];
        setMissionCategoryTab(initialTab);

        // 현재 실제값을 임시값에 복사
        setMissionTempSelectedSort(missionSelectedSort);
        setMissionTempSelectedCategory(missionSelectedCategory);
        setMissionTempSelectedGenre(missionSelectedGenre);
        setMissionTempSelectedWriter(missionSelectedWriter);
        setMissionTempSelectedPeriod(missionSelectedPeriod);

        missionSheetRef.current?.expand();
    };

    // X 버튼: 취소
    const handleMissionCancel = () => {
        setMissionTempSelectedSort(missionSelectedSort);
        setMissionTempSelectedCategory(missionSelectedCategory);
        setMissionTempSelectedGenre(missionSelectedGenre);
        setMissionTempSelectedWriter(missionSelectedWriter);
        setMissionTempSelectedPeriod(missionSelectedPeriod);

        missionSheetRef.current?.close();
        setMissionCategoryTab('');
    };

    // 체크 버튼: 확인
    const handleMissionConfirm = () => {
        setMissionSelectedSort(missionTempSelectedSort);
        setMissionSelectedCategory(missionTempSelectedCategory);
        setMissionSelectedGenre(missionTempSelectedGenre);
        setMissionSelectedWriter(missionTempSelectedWriter);
        setMissionSelectedPeriod(missionTempSelectedPeriod);

        console.log('미션 필터 적용:', {
            sort: missionTempSelectedSort,
            category: missionTempSelectedCategory,
            genre: missionTempSelectedGenre,
            writer: missionTempSelectedWriter,
            period: missionTempSelectedPeriod
        });

        missionSheetRef.current?.close();
        setMissionCategoryTab('');
    };

    // 임시 선택 변경 핸들러들
    const handleMissionTempSortChange = (selectedValue) => {
        setMissionTempSelectedSort(selectedValue);
    };

    const handleMissionTempCategoryChange = (selectedValue) => {
        setMissionTempSelectedCategory(selectedValue);
    };

    const handleMissionTempGenreChange = (selectedValue) => {
        setMissionTempSelectedGenre(selectedValue);
    };

    const handleMissionTempWriterChange = (selectedValue) => {
        setMissionTempSelectedWriter(selectedValue);
    };

    const handleMissionTempPeriodChange = (selectedValue) => {
        setMissionTempSelectedPeriod(selectedValue);
    };

    // FilterButton 타이틀 결정 (전체 -> 탭 이름)
    const getMissionFilterButtonTitle = (value, key) => {
        if (value === '전체') {
            const typeNameMap = {
                'category': '카테고리',
                'genre': '장르',
                'writer': '작성자',
                'period': '작성 시기'
            };
            return typeNameMap[key] || value;
        }
        return value;
    };

    const renderMissionTabContents = () => {
        const sortOptions = ['최신순', '인기순(조회순)'];
        const categoryOptions = ['전체', '100일 글쓰기', '타임어택 글쓰기', '랜덤 어휘 글쓰기', '고전 문장 글쓰기'];
        const genreOptions = ['전체', '시', '에세이 / 수필', '비평문 / 감상문', '일기', '희곡', '시나리오'];
        const writerOptions = ['전체', '나를 팔로우하는 사람만', '내가 팔로잉하는 사람만'];
        const periodOptions = ['전체', '오늘', '이번 주', '이번 달', '이번 년도'];

        const renderContent = {
            '정렬': (
                <FilterModal
                    options={sortOptions}
                    defaultSelected={missionTempSelectedSort}
                    onSelectionChange={handleMissionTempSortChange}
                />
            ),
            '카테고리': (
                <FilterModal
                    options={categoryOptions}
                    defaultSelected={missionTempSelectedCategory}
                    onSelectionChange={handleMissionTempCategoryChange}
                />
            ),
            '장르': (
                <FilterModal
                    options={genreOptions}
                    defaultSelected={missionTempSelectedGenre}
                    onSelectionChange={handleMissionTempGenreChange}
                />
            ),
            '작성자': (
                <FilterModal
                    options={writerOptions}
                    defaultSelected={missionTempSelectedWriter}
                    onSelectionChange={handleMissionTempWriterChange}
                />
            ),
            '작성 시기': (
                <FilterModal
                    options={periodOptions}
                    defaultSelected={missionTempSelectedPeriod}
                    onSelectionChange={handleMissionTempPeriodChange}
                />
            ),
        };

        return (
            <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 }}>
                    <Pressable onPress={handleMissionCancel}>
                        <Feather name="x" size={24} color={BLACK} />
                    </Pressable>
                    <Pressable onPress={handleMissionConfirm}>
                        <CheckIcon />
                    </Pressable>
                </View>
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
                    {['정렬', '카테고리', '장르', '작성자', '작성 시기'].map((tab) => {
                        const isActive = missionCategoryTab === tab;
                        const underlineWidthMap = {
                            '정렬': 40,
                            '카테고리': 70,
                            '장르': 40,
                            '작성자': 50,
                            '작성 시기': 70,
                        };

                        return (
                            <Pressable
                                key={tab}
                                onPress={() => setMissionCategoryTab(tab)}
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
                                            fontSize: moderateScale(14),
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

                <View style={{ paddingHorizontal: 20 }}>
                    {renderContent[missionCategoryTab] ?? <Text>잘못된 탭</Text>}
                </View>
            </View>
        );
    };
    /* ---------- 미션 피드 관련 필터 끝 ------------- */

    /* ---------- 미션 피드 API 연동 ---------- */
    useFocusEffect(
        useCallback(() => {
            if (!user) return;
            const fetchMissionPosts = async () => {
                try {
                    setMissionLoading(true);
                    setMissionError(null);

                    const queryParams = new URLSearchParams({
                        sort: missionSelectedSort === '인기순(조회순)' ? 'popular' : 'latest',
                        category: missionSelectedCategory,
                        genre: missionSelectedGenre,
                        writer: missionSelectedWriter === '전체' ? '전체' :
                            missionSelectedWriter === '나를 팔로우하는 사람만' ? 'follower' : 'following',
                        period: missionSelectedPeriod === '전체' ? '전체' :
                            missionSelectedPeriod === '오늘' ? 'today' :
                                missionSelectedPeriod === '이번 주' ? 'week' :
                                    missionSelectedPeriod === '이번 달' ? 'month' : 'year',
                        userId: user?.u_idx || "",
                    });

                    const response = await fetch(`주소/mission-post/post?${queryParams}`);
                    const data = await response.json();

                    if (data.success) {
                        setMissionPosts(data.posts);
                        console.log(data.posts);
                    } else {
                        setMissionError("게시글을 불러오지 못했습니다.");
                    }
                } catch (err) {
                    console.error("API 오류:", err);
                    setMissionError("서버에 연결할 수 없습니다.");
                } finally {
                    setMissionLoading(false);
                }
            };

            fetchMissionPosts();
        }, [
            missionSelectedSort,
            missionSelectedCategory,
            missionSelectedGenre,
            missionSelectedWriter,
            missionSelectedPeriod,
            user
        ])
    );
    /* ---------- 미션 피드 API 끝 ---------- */

    // Backdrop 렌더링 함수 추가 (바텀시트 공통)
    const renderBackdrop = (props) => (
        <BottomSheetBackdrop
            {...props}
            pressBehavior="close"
            appearsOnIndex={0}
            disappearsOnIndex={-1}
        />
    );

    /* ---------- 자유/미션 탭 ---------- */
    const initialIndex = useMemo(
        () => (route.params?.type !== undefined ? 1 : 0),
        [route.params?.type] // 첫 진입에서만 의미 있음
    );

    const [index, setIndex] = useState(initialIndex);

    // 초기 진입 시 route.params.type 값에 따라 자동 카테고리 적용
    useEffect(() => {
        if (route.params?.type) {
            setMissionSelectedCategory(route.params.type);
            setMissionTempSelectedCategory(route.params.type);
            console.log(`자동 필터 적용됨: ${route.params.type}`);
        }
    }, [route.params?.type]);

    const [routes] = useState([
        { key: "free", title: "자유" },
        { key: "mission", title: "미션" },
    ]);

    //탭화면
    const FreeTab = () => {
        return (
            <View style={{ paddingBottom: bottom + scale(30) }}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    bounces={false}
                    contentContainerStyle={{
                        alignItems: 'flex-start',
                        marginTop: scale(15),
                        marginLeft: scale(15),
                        marginBottom: scale(15),
                    }}>
                    <FilterButton
                        title={selectedSort} // 동적 라벨
                        defaultValue={"최신순"}
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openFilterModal('sort');
                        }}
                    />
                    <FilterButton
                        title={getFilterButtonTitle(selectedSubject, 'subject')} // 동적 라벨
                        defaultValue={"말머리"}
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openFilterModal('subject');
                        }}
                    />
                    <FilterButton
                        title={getFilterButtonTitle(selectedWriter, 'writer')} // 동적 라벨
                        defaultValue={"작성자"}
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openFilterModal('writer');
                        }}
                    />
                    <FilterButton
                        title={getFilterButtonTitle(selectedPeriod, 'period')} // 동적 라벨
                        defaultValue={"작성 시기"}
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            })
                            openFilterModal('period');
                        }
                        }
                    />
                </ScrollView>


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
                        data={freePosts}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <PostCard
                                profileUri={item.profileUri}
                                nickname={item.nickname}
                                userId={item.userId}
                                title={item.title}
                                keyword={item.keyword}
                                text={item.text}
                                heart={item.heart}
                                comment={item.comment}
                                hits={item.hits}
                                time={item.time}
                                books={item.imageUrls}
                                onPress={() =>
                                    navigation.navigate(MainRoutes.FEED_STACK, {
                                        screen: "FeedDetail",
                                        params:
                                        {
                                            postId: item.id,
                                            profileUri: item.profileUri,
                                            nickname: item.nickname,
                                            userId: item.userId,
                                        }
                                    })
                                }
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
        );
    }

    const MissionTab = () => {
        return (
            <View style={{ paddingBottom: bottom + scale(30) }}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    bounces={false}
                    contentContainerStyle={{
                        alignItems: 'flex-start',
                        marginTop: scale(15),
                        marginLeft: scale(15),
                        marginBottom: scale(15),
                    }}>
                    <FilterButton
                        title={missionSelectedSort}
                        defaultValue={"최신순"}
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openMissionFilterModal('sort');
                        }}
                    />
                    <FilterButton
                        title={getMissionFilterButtonTitle(missionSelectedCategory, 'category')}
                        defaultValue="카테고리"
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openMissionFilterModal('category');
                        }}
                    />
                    <FilterButton
                        title={getMissionFilterButtonTitle(missionSelectedGenre, 'genre')}
                        defaultValue="장르"
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openMissionFilterModal('genre');
                        }}
                    />
                    <FilterButton
                        title={getMissionFilterButtonTitle(missionSelectedWriter, 'writer')}
                        defaultValue="작성자"
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openMissionFilterModal('writer');
                        }}
                    />
                    <FilterButton
                        title={getMissionFilterButtonTitle(missionSelectedPeriod, 'period')}
                        defaultValue="작성 시기"
                        onPress={() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: { display: 'none' } // 탭바 숨기기
                            });
                            openMissionFilterModal('period');
                        }}
                    />
                </ScrollView>

                {/* 로딩 & 에러 상태 처리 */}
                {missionLoading ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 }}>
                        <ActivityIndicator size="small" color={GRAY.DEFAULT} />

                    </View>
                ) : missionError ? (
                    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 100 }}>
                        <Text style={{ color: GRAY.DARK }}>{missionError}</Text>
                        <Pressable
                            onPress={() => {
                                setMissionError(null);
                                setMissionLoading(true);
                                setMissionPosts([]);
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
                        data={missionPosts}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <PostCard
                                profileUri={item.profileUri}
                                nickname={item.nickname}
                                userId={item.userId}
                                title={item.title}
                                type={item.type}
                                jenre={item.jenre}
                                text={item.lastText ?? item.text}
                                heart={item.heart}
                                comment={item.comment}
                                hits={item.hits}
                                time={item.time}
                                onPress={() => {
                                    navigation.navigate(MainRoutes.FEED_STACK,
                                        {
                                            screen: 'MissionDetail',
                                            params:
                                            {
                                                postId: item.id,
                                            }
                                        }
                                    )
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
        );
    }

    //자유탭 & 피드탭
    const renderScene = SceneMap({
        free: FreeTab,
        mission: MissionTab,
    });

    return (
        <>
            <View style={[styles.container, { paddingTop: top }]}>

                {/* 검색 영역 */}
                <View style={{ marginBottom: 20, paddingHorizontal: 15 }}>
                    <SearchField
                        styles={{
                            searchBox: {
                                width: scale(370),
                                alignSelf: 'center'
                            }
                        }}
                    />
                </View>

                {/* 탭 영역  */}
                <TabView
                    navigationState={{ index, routes }}
                    renderScene={renderScene}
                    onIndexChange={setIndex}
                    initialLayout={{ width: layout.width }}
                    commonOptions={{
                        labelStyle: {
                            fontSize: 16,
                            fontWeight: '600',
                        }
                    }}
                    renderTabBar={(props) => (
                        <TabBar
                            {...props}
                            indicatorStyle={{
                                backgroundColor: BLACK,
                                height: 2,
                                marginBottom: -2,
                            }}

                            style={{
                                backgroundColor: WHITE,
                                borderBottomColor: GRAY.LIGHT,
                                borderBottomWidth: 2,
                                width: '92%',
                                alignSelf: 'center',
                            }}

                            inactiveColor={GRAY.LIGHT}
                            activeColor={BLACK}
                        />
                    )}
                />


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
                    onClose={() => {
                        setTimeout(() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: {
                                    display: 'flex',
                                    height: verticalScale(90),
                                    paddingTop: verticalScale(10),
                                }
                            });
                        }, 100);
                    }}
                >
                    <BottomSheetView style={styles.bottomSheetContent}>
                        {renderTabContents()}
                    </BottomSheetView>
                </BottomSheet>

                {/* 미션 필터 BottomSheet */}
                <BottomSheet
                    ref={missionSheetRef}
                    index={-1}
                    snapPoints={missionSnapPoints}
                    enablePanDownToClose={true}
                    stackBehavior="above"
                    containerStyle={{ zIndex: 100 }}
                    backgroundStyle={styles.bottomSheetBackground}
                    handleIndicatorStyle={styles.handleIndicator}
                    backdropComponent={renderBackdrop}
                    onClose={() => {
                        setTimeout(() => {
                            navigation.getParent()?.setOptions({
                                tabBarStyle: {
                                    display: 'flex',
                                    height: verticalScale(90),
                                    paddingTop: verticalScale(10),
                                }
                            });
                        }, 100);
                    }}
                >
                    <BottomSheetView style={styles.bottomSheetContent}>
                        {renderMissionTabContents()}
                    </BottomSheetView>
                </BottomSheet>

            </View>
            {/* 플로팅 버튼 -> 바텀시트 뒤로 */}
            {<View style={{ marginBottom: -50 }}>
                <InputFAB
                    onPress={() => navigation.navigate(
                        MainRoutes.FEED_STACK, { screen: 'FeedWrite' }
                    )}
                />
            </View>}
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WHITE,
    },
    postOrder: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 5,
        width: '100%',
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

export default FeedScreen;