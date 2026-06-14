import { StyleSheet, Text, View, Image, ScrollView, ImageBackground, Pressable } from "react-native";
import { BLACK, WHITE, PRIMARY, GRAY } from "../../colors";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HR from "../../components/Common/HR";
import DotLogoBig from "../../../assets/icons/dot_big.svg";
import DotLogo from "../../../assets/icons/dot._new.svg";
import BellIcon from "../../../assets/icons/bell.svg";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes, HomeRoutes } from "../../navigations/routes";
import { Dimensions } from 'react-native';
import { fontScale } from "../../fontScale";
import { LinearGradient } from "expo-linear-gradient";
import VectorIcon from "../../../assets/icons/Vector.svg";
import SearchIcon from "../../../assets/icons/magnifyingglass.svg";
import ShortCutMenu from "../../components/Home/ShortCutMenu";
import TranscriptBook from "../../components/Home/TranscriptBook";
import Curation from "../../components/Home/Curation";
import { useRef, useState, useEffect } from "react";
import { scale, moderateScale, verticalScale } from "../../scale";
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import CurationBook from "../../components/Home/CurationBook";
import axios from "axios";
import ReadingProgress from "../../components/Home/ReadingProgress";
import { useUserState } from "../../contexts/UserContext";
import DiscussionBlock from "../../components/Home/DiscussionBlock";
import SpotlightOverlay from "../../components/Common/SpotlightOverlay";


export const bookImageMap = {
  book1: require("../../../assets/bookCovers/book7.jpg"),
  book2: require("../../../assets/bookCovers/book2.jpeg"),
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const [user] = useUserState();



  //현재 날짜, 요일
  const [todayDate, setTodayDate] = useState('');
  const [weekday, setWeekday] = useState('');

  //사용자 현재 도서
  const [bookData, setBookData] = useState([]);

  useEffect(() => {
    //서버 기준 현재 날짜, 요일 불러오기
    const fetchTodayDate = async () => {
      try {
        const res = await axios.get(`주소/read-stats/date`);
        setTodayDate(res.data.date);
        setWeekday(res.data.weekday);
      } catch (err) {
        console.error('서버 날짜 불러오기 실패:', err);
      }
    };

    //내 서재에 있는 해당 사용자의 모든 도서 데이터 불러오기
    const fetchLibrary = async () => {
      try {
        const response = await axios.get(`주소/library/user/${user.u_idx}`);

        setBookData(response.data.books); // bookList 상태에 데이터 저장
        console.log('도서 데이터 응답 : ', response.data.books.length);
      } catch (error) {
        console.error('도서 불러오기 실패 : ', error);
      }

    };

    fetchTodayDate();
    fetchLibrary();
  }, [user]);

  const [hotDiscussions, setHotDiscussions] = useState([]);

  useEffect(() => {
    const fetchHotDiscussions = async () => {
      try {
        const res = await axios.get(
          '주소/discussion/home/'
        );
        setHotDiscussions(res.data.discussions);
      } catch (err) {
        console.error('뜨거운 토론 불러오기 실패:', err);
      }
    };

    fetchHotDiscussions();
  }, []);


  const { width: screenWidth } = Dimensions.get('window');
  const BOOK_WIDTH = screenWidth * 0.92;
  const BOOK_HEIGHT = BOOK_WIDTH * 1.35;
  const firstMargin = (screenWidth - BOOK_WIDTH) / 2 - 5;

  //스크롤 인디게이터
  const MARGIN_HORIZONTAL = 16;
  const ITEM_WIDTH = BOOK_WIDTH + 16;

  const bookList = [
    { id: 1, key: 'book1' },
    { id: 2, key: 'book2' },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = (e) => {
    const x = e.nativeEvent.contentOffset.x;
    const index = Math.round(x / ITEM_WIDTH);
    setCurrentIndex(index);
  };

  const INDICATOR_TOTAL_WIDTH = screenWidth * 0.75;
  const progressWidth = ((currentIndex + 1) / bookList.length) * INDICATOR_TOTAL_WIDTH;


  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: top + 10 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        backgroundColor={GRAY.BRIGHT}
      >

        {/* 로고 및 알림 */}
        <View style={styles.LogoContainer}>

          <DotLogo width={55} height={18} />

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              onPress={() => navigation.navigate(
                MainRoutes.HOME_STACK, { screen: 'search' }
              )}>
              <SearchIcon width={40} height={22} />
            </Pressable>

            <Pressable onPress={
              () => {
                navigation.navigate(MainRoutes.ALARM);
              }
            }>
              <BellIcon width={40} height={24} />
            </Pressable>
          </View>
        </View>

        {/* 배너 영역 */}
        <Pressable
          onPress={() => {
            navigation.navigate(
              MainRoutes.GATHERING_STACK, {
              screen: 'GatheringDetail',
              params: {
                gs_id: 80,
                coverUri: "", // 서버 이미지
                title: "",
                author: "",
              }
            })
          }
          }
        >
          <ImageBackground
            source={require('../../../assets/images/home_banner.jpg')}
            resizeMode="cover"
            style={[styles.imageBackgroud, { width: BOOK_WIDTH, height: BOOK_HEIGHT }]}
          >
            <LinearGradient
              colors={['transparent', 'rgba(0, 0, 0, 0.6)']}
              style={styles.overlay}
            >
              {/* 상단 텍스트 영역 */}
              <View style={{ alignItems: 'flex-start' }}>
                <Text style={{ color: GRAY.LIGHT, fontSize: 16, fontWeight: '600' }}>
                  {"지금 가장 인기 있는 모임"}
                </Text>
              </View>

              {/* 하단 텍스트 영역 (왼쪽 하단에 위치) */}
              <View>
                <Text style={{ color: WHITE, fontSize: 30, fontWeight: '600', lineHeight: 40 }}>
                  {"오늘부터 1일,\n한국 소설 독파"}
                </Text>

                <Text style={{ color: GRAY.LIGHT, fontSize: 18, fontWeight: '400', marginTop: 10 }}>
                  {"소설 관련 모임"}
                </Text>
              </View>
            </LinearGradient>
          </ImageBackground>
        </Pressable>


        <View style={{ backgroundColor: WHITE, paddingBottom: bottom }}>

          {/* 메뉴 바로가기 */}
          <ScrollView
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              flexDirection: 'row',
              gap: scale(10),
              paddingHorizontal: scale(15),
            }}
          >
            <Pressable
              onPress={() => navigation.navigate(MainRoutes.HOME_STACK, { screen: 'GatheringList' })}
            >
              <ShortCutMenu
                title="독서모임"
                descript="취향따라 독서 모임"
              />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: 'DiscussList' })}
            >
              <ShortCutMenu
                title="독서토론"
                descript="흥미진진한 토론"
              />

            </Pressable>

            <Pressable
              onPress={() => navigation.navigate(MainRoutes.MISSION_STACK, { screen: 'RankingList' })}
            >
              <ShortCutMenu
                title="랭킹"
                descript="이번 주 나의 순위는?"
              />
            </Pressable>
          </ScrollView>

          {/* 오늘의 퀴즈 */}
          <Pressable
            onPress={() => navigation.navigate(MainRoutes.HOME_STACK, { screen: 'Quiz' })}
            style={[styles.quizBox, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <View style={{ flexDirection: 'column' }}>
              <Text style={styles.quizToday}>{todayDate} {weekday}, 오늘의 퀴즈</Text>
              <Text style={styles.quizQues}>{"'벗어지다'와 '벗겨지다' 중\n알맞은 말은?"}</Text>
            </View>
          </Pressable>


          {/* 내가 읽고 있는 책 */}
          {bookData.filter((item) => item.pages_read > 0).length > 0 && (
            <View style={styles.contentsBox}>
              {/* 타이틀 */}
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <View style={{ flexDirection: 'column' }}>
                  <Text style={styles.contentsTitle}>내가 읽고 있는 책</Text>
                  <Text style={styles.explainMent}>꾸준한 독서는 나의 힘</Text>
                </View>
                <Pressable
                  onPress={() => {
                    navigation.navigate(MainRoutes.MYPAGE_STACK, { screen: 'MyLibrary' });
                  }}
                  style={styles.navigateIcon}>
                  <FontAwesome6 name="arrow-right-long" size={15} color={WHITE} />
                </Pressable>
              </View>

              {/* 진도 */}
              <ScrollView
                horizontal
                bounces={false}
                showsHorizontalScrollIndicator={false}
              >
                {bookData.filter((item) => item.pages_read > 0).map((item) => {
                  return (
                    <Pressable
                      key={item.m_idx}
                      onPress={() =>
                        navigation.navigate(MainRoutes.TIMER, {
                          idx: item.m_idx,
                        })
                      }
                    >
                      <ReadingProgress
                        coverUri={item.m_cover}
                        title={item.m_title}
                        author={item.m_author}
                        percentage={item.progress_ratio}
                        totalPage={item.total_pages}
                        currentPage={item.pages_read}
                      />
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* 내가 좋아할 만한 모임 */}
          <View style={[styles.contentsBox,]}>
            {/* 타이틀 */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <View style={{ flexDirection: 'column' }}>
                <Text style={styles.contentsTitle}>내가 좋아할 만한 모임</Text>
                <Text style={styles.explainMent}>내가 좋아하는 키워드에 딱 맞는 모임이에요</Text>
              </View>


            </View>

            {/* 모임 첫번째 줄 */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Pressable
                onPress={() => navigation.navigate(
                  MainRoutes.GATHERING_STACK, {
                  screen: 'GatheringDetail',
                  params: {
                    gs_id: 84,
                    coverUri: "",
                    title: "[눈 맞추는 소설] 읽기",
                    author: "김금희, 장은진, 김종광, 서이제, 임선우, 황정은, 천선란",
                  }
                })}
              >
                <ImageBackground
                  source={require('../../../assets/images/gathering1.jpg')}
                  resizeMode="cover"
                  style={styles.imageContainer}
                >
                  {/* 라벨 */}
                  <View style={[styles.label]}>
                    <Text style={styles.labelText}>
                      {"책 중심"}
                    </Text>
                  </View>
                  {/* 그라디언트 오버레이 */}
                  <LinearGradient
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                    locations={[0, 0.5, 1]}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                    pointerEvents="none" 
                  />
                  {/* 모임 제목 및 주제 */}
                  <View style={styles.textContainer}>
                    <Text style={styles.titleText}>{"[눈 맞추는 소설] 읽기"}</Text>
                    <Text style={styles.secondText}>{"눈 맞추는 소설 | 김금희 ..."}</Text>
                  </View>
                </ImageBackground>
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate(
                  MainRoutes.GATHERING_STACK, {
                  screen: 'GatheringDetail',
                  params: {
                    gs_id: 86,
                    coverUri: "",
                    title: "",
                    author: "",
                  }
                })}
              >
                <ImageBackground
                  source={require('../../../assets/images/gathering2.jpg')}
                  resizeMode="cover"
                  style={styles.imageContainer}
                >
                  <View style={[styles.label]}>
                    <Text style={styles.labelText}>
                      {"주제 중심"}
                    </Text>
                  </View>
                  {/* 그라디언트 오버레이 */}
                  <LinearGradient
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                    locations={[0, 0.6, 1]}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                    pointerEvents="none" 
                  />
                  {/* 모임 제목 및 주제 */}
                  <View style={styles.textContainer}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={styles.titleText}>{"N잡·퇴사·커리어 고민 책으로 풀어보기"}</Text>
                    <Text style={styles.secondText}>{"경제"}</Text>
                  </View>
                </ImageBackground>
              </Pressable>

            </View>

            {/* 모임 두번째 줄 */}
            <View style={{ marginTop: verticalScale(15), flexDirection: 'row', justifyContent: 'space-between' }}>

              <Pressable
                onPress={() => navigation.navigate(
                  MainRoutes.GATHERING_STACK, {
                  screen: 'GatheringDetail',
                  params: {
                    gs_id: 87,
                    coverUri: "",
                    title: "",
                    author: "",
                  }
                })}
              >
                <ImageBackground
                  source={require('../../../assets/images/gathering9.jpg')}
                  resizeMode="cover"
                  style={styles.imageContainer}
                >
                  <View style={[styles.label]}>
                    <Text style={styles.labelText}>
                      {"주제 중심"}
                    </Text>
                  </View>
                  {/* 그라디언트 오버레이 */}
                  <LinearGradient
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                    locations={[0, 0.6, 1]}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                    pointerEvents="none"  
                  />
                  {/* 모임 제목 및 주제 */}
                  <View style={styles.textContainer}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={styles.titleText}>{"인간관계·심리학 책 같이 읽는 모임"}</Text>
                    <Text style={styles.secondText}>{"철학"}</Text>
                  </View>
                </ImageBackground>
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate(
                  MainRoutes.GATHERING_STACK, {
                  screen: 'GatheringDetail',
                  params: {
                    gs_id: 85,
                    coverUri: "",
                    title: "[사랑과 결함] 읽기",
                    author: "예소연",
                  }
                })}
              >
                <ImageBackground
                  source={require('../../../assets/images/gathering10.jpg')}
                  resizeMode="cover"
                  style={styles.imageContainer}
                >
                  <View style={[styles.label]}>
                    <Text style={styles.labelText}>
                      {"책 중심"}
                    </Text>
                  </View>
                  {/* 그라디언트 오버레이 */}
                  <LinearGradient
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.7)']}
                    locations={[0, 0.6, 1]}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                    }}
                    pointerEvents="none" 
                  />
                  {/* 모임 제목 및 주제 */}
                  <View style={styles.textContainer}>
                    <Text style={styles.titleText}>{"[사랑과 결함] 읽기"}</Text>
                    <Text style={styles.secondText}>{"사랑과 결함 | 예소연"}</Text>
                  </View>
                </ImageBackground>
              </Pressable>
            </View>
          </View>



          {/* 당신이라면 좋아할 만한(최근 본 책들을 기반으로 추천) */}
          <View style={styles.contentsBox}>
            <Text style={styles.contentsTitle}>당신이라면 좋아할 만한</Text>
            <Text style={styles.explainMent}>선호 키워드 기반으로 추천할게요</Text>
            <ScrollView
              horizontal
              bounces={false}
              showsHorizontalScrollIndicator={false}
            >

              <TranscriptBook
                imageKey="transcription1"
                bookAuthor="한강"
                bookTitle="서랍에 저녁을 넣어두었다"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788932024639" });
                }}
              />


              <TranscriptBook
                imageKey="transcription7"
                bookAuthor="박은지"
                bookTitle="여름 상설 공연"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788937409080" });
                }}
              />
              <TranscriptBook
                imageKey="transcription2"
                bookAuthor="안희연"
                bookTitle="당근밭 걷기"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9791141600778" });
                }}
              />
              <TranscriptBook
                imageKey="transcription4"
                bookAuthor="박준"
                bookTitle="마중도 배웅도 없이"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788936425166" });
                }}
              />
            </ScrollView>
          </View>


          {/* 뜨거운 토론의 장 */}
          <View style={[styles.contentsBox,]}>
            {/* 타이틀 */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <View style={{ flexDirection: 'column' }}>
                <Text style={styles.contentsTitle}>뜨거운 토론의 장</Text>
                <Text style={styles.explainMent}>열정적인 토론은 곧 독서의 묘미</Text>
              </View>

              <Pressable
                onPress={() => navigation.navigate(MainRoutes.DISCUSSION_STACK, { screen: 'DiscussList' })}
                style={styles.navigateIcon}>
                <FontAwesome6 name="arrow-right-long" size={15} color={WHITE} />
              </Pressable>
            </View>

            {/* 토론 컨텐츠 */}
            <View style={{ flexDirection: 'column', gap: verticalScale(10) }}>
              {hotDiscussions.map(item => (
                <DiscussionBlock
                  key={item.ds_idx}
                  coverUri={item.m_cover}
                  discussName={item.ds_title}
                  title={item.m_title}
                  author={item.m_author}
                  people={item.participant_count}
                  ripple={item.comment_count}
                />
              ))}
            </View>
          </View>

          {/* 큐레이션(편집자 픽 시리즈 추천) */}
          <View style={[styles.contentsBox, { marginTop: verticalScale(25) }]}>
            <Pressable
              onPress={() => navigation.navigate(MainRoutes.HOME_STACK, { screen: 'CurationDetail' })}
            >
              <Curation
                imageKey="curation1"
                title={"이번 봄,\n가장 많이 읽힌 소설 Best5"}
                contents="봄에 어울리는 감성 돋는 시집들로 준비했어요"
              />
            </Pressable>
            <ScrollView
              horizontal
              bounces={false}
              showsHorizontalScrollIndicator={false}
            >
              <CurationBook
                imageKey="transcription9"
                bookAuthor="이은규"
                bookTitle="다정한 호칭"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788954617819" });
                }}
              />
              <CurationBook
                imageKey="transcription10"
                bookAuthor="김금희"
                bookTitle="첫 여름, 완주"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9791197221989" });
                }}
              />
              <CurationBook
                imageKey="transcription11"
                bookAuthor="김기태"
                bookTitle="두 사람의 인터내셔널"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788954697941" });
                }}
              />
               <CurationBook
                imageKey="transcription12"
                bookAuthor="김경미"
                bookTitle="당신의 세계는 아직도 바다와 빗소리"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788937409288" });
                }}
              />
              <CurationBook
                imageKey="transcription13"
                bookAuthor="한강"
                bookTitle="작별하지 않는다"
                onPress={() => {
                  navigation.navigate(MainRoutes.BOOK_DETAIL, { isbn: "9788954682152" });
                }}
              />
            </ScrollView>
          </View>
        </View>

        {/* 푸터 */}
        <View
          style={{
            width: '100%',
            height: verticalScale(191),
            backgroundColor: BLACK,
            paddingTop: scale(25),
            paddingHorizontal: scale(15)
          }}
        >
          <DotLogoBig />
          <View style={{ marginTop: verticalScale(30) }}>
            <Text style={styles.basicText}>서울특별시 노원구 화랑로 621</Text>
            <Text style={styles.basicText}>dotcs@dot.com</Text>
            <Text style={styles.basicText}>+82 2-1234-5757</Text>
          </View>
          <Text style={styles.informationText}>개인정보처리방침 | 이용약관 | 자주 묻는 질문 | 고객센터</Text>
        </View>
      </ScrollView >
    </>
  );
}

const styles = StyleSheet.create({
  LogoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  //배너
  imageBackgroud: {
    marginVertical: 20,
    backgroundColor: GRAY.DEFAULT,
    alignSelf: 'center',
    borderRadius: 5,
    overflow: 'hidden', 
  },
  overlay: {
    flex: 1,
    borderRadius: 5,
    justifyContent: 'space-between',
    padding: 20,
  },
  bookContainer: {
    paddingTop: 20,
    alignItems: 'center',
  },
  imageBorder: {
    borderRadius: 4,
  },
  percent: {
    color: WHITE,
    fontSize: fontScale(74),
    fontWeight: '400',
  },
  quizBox: {
    marginTop: verticalScale(25),
    marginHorizontal: scale(15),
    backgroundColor: GRAY.BRIGHT,
    paddingHorizontal: 10,
    paddingBottom: verticalScale(15),
  },
  quizToday: {
    paddingTop: verticalScale(15),
    paddingBottom: verticalScale(5),
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: GRAY.DEFAULT,
  },
  quizQues: {
    fontSize: moderateScale(20),
    fontWeight: '400',
    color: BLACK,
    lineHeight: verticalScale(30),
  },
  bookClubBox: {
    paddingTop: 5,
    paddingLeft: 15,
  },
  contentsTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: BLACK,
    marginTop: verticalScale(25),
    marginBottom: verticalScale(10),
  },
  contentsBox: {
    paddingHorizontal: scale(15),
    marginVertical: verticalScale(7),
  },
  explainMent: {
    fontSize: moderateScale(16),
    fontWeight: '300',
    marginBottom: 20,
  },
  iconAlign: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  //인디게이터
  indicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },

  //이동 아이콘
  navigateIcon: {
    backgroundColor: PRIMARY.DEFAULT,
    height: scale(35),
    width: scale(35),
    borderRadius: scale(35) * 0.5,
    alignItems: 'center',
    justifyContent: 'center'
  },

  //독서모임
  imageContainer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    width: scale(179),
    height: verticalScale(245),
    padding: scale(10),
  },
  label: {
    backgroundColor: PRIMARY.DEFAULT,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(25),
    alignSelf: 'flex-start',
    paddingLeft: scale(6),
    paddingRight: scale(8)
  },
  labelText: {
    fontSize: moderateScale(12),
    fontWeight: '400',
  },
  textContainer: {
    flexDirection: 'column',
    gap: verticalScale(5),
    marginBottom: verticalScale(5),
  },
  titleText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: WHITE,
  },
  secondText: {
    fontSize: moderateScale(13),
    fontWeight: '400',
    color: WHITE
  },
  //푸터
  basicText: {
    fontSize: moderateScale(12),
    fontWeight: '400',
    color: GRAY.BRIGHT,
  },
  informationText: {
    marginTop: verticalScale(25),
    fontSize: moderateScale(12),
    fontWeight: '500',
    color: GRAY.BRIGHT,
  }
});
