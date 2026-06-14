// RecordScreen.js
import { useNavigation } from '@react-navigation/native';
import { useState, useEffect } from 'react';
import { useUserState } from '../../contexts/UserContext';
import axios from 'axios';
import { Image, View, Text, StyleSheet, TextInput, FlatList, Keyboard, Pressable, ImageBackground } from 'react-native';
import { WHITE, GRAY, PRIMARY, BLACK } from '../../colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HR from '../../components/Common/HR';
import SearchIcon from '../../../assets/icons/magnifyingglass.svg';
import DotLogo from "../../../assets/icons/dot._new.svg";
import BellIcon from "../../../assets/icons/bell.svg";
import { MainRoutes } from "../../navigations/routes";
import SearchField from "../../components/Feed/SearchField";
import { useScale } from '../../hooks/useScale';
import { LinearGradient } from "expo-linear-gradient";
import ProgressBar from '../../components/Common/ProgressBar';

const RecordScreen = () => {
  const { scale, verticalScale, moderateScale } = useScale();

  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();

  const [user] = useUserState();

  const [bookData, setBookData] = useState([]);

  //누적시간 관리
  const [todayDuration, setTodayDuration] = useState(0);

  //현재 날짜, 요일
  const [todayDate, setTodayDate] = useState('');
  const [weekday, setWeekday] = useState('');


  useEffect(() => {
    if (!user?.u_idx) return;

    //내 서재에 있는 해당 사용자의 모든 도서 데이터 불러오기
    const fetchLibrary = async () => {
      try {
        const response = await axios.get(`주소/library/user/${user.u_idx}`);

        setBookData(response.data.books); // bookList 상태에 데이터 저장
  
      } catch (error) {
        console.error('도서 불러오기 실패 : ', error);
      }

    };

    //독서 로그에 있는 시간 총합 불러오기
    const fetchTodayDuration = async () => {
      try {
        const response = await axios.get(`주소/read-stats/duration?u_idx=${user.u_idx}`);
        setTodayDuration(response.data.totalDuration || 0);
       
      } catch (error) {
        console.error('누적 시간 불러오기 실패:', error);
      }
    };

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

    fetchLibrary();
    fetchTodayDuration();
    fetchTodayDate();

  }, [user]);

  //누적시간 포맷 변환 함수
  const formatTime = (seconds) => {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };


  const renderBookItem = ({ item }) => {
    const percent = Math.floor(parseFloat(item.progress_ratio) * 100);

    return (
      <View style={{ flexDirection: 'column' }}>
        <Pressable
          onPress={() =>
            navigation.navigate(MainRoutes.TIMER, {
              title: item.m_title,
              author: item.m_author,
              image: item.m_cover,
              idx: item.m_idx,
            })
          }
          style={[styles.bookBox, {
            width: scale(116),
            height: verticalScale(158),
            borderRadius: 4,
            overflow: 'hidden',
          }]}
        >
          <ImageBackground
            source={{ uri: item.m_cover }}
            style={[styles.bookImage, { borderRadius: 4 }]}
            resizeMode='cover'
          >
            {/* 그라디언트 오버레이 */}
            <LinearGradient
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              colors={['rgba(0, 0, 0, 0)', 'transparent', 'rgba(0, 0, 0, 0.4)']}
              locations={[0, 0, 1]}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 4,
              }}
              pointerEvents="none" 
            />
            <Text style={[styles.percentText, {
              fontSize: moderateScale(24),
              marginRight: scale(10)
            }]}>
              {percent + "%"}
            </Text>
            <ProgressBar
              value={item.pages_read}
              total={item.total_pages}
              height={verticalScale(3)}
              showLabel={false}
              newStyles={{
                container: {
                  marginVertical: verticalScale(7),
                  marginHorizontal: scale(10)
                },
              }}
              trackColor={WHITE}
              fillColor={BLACK}
            />

          </ImageBackground>

        </Pressable>

        <Text
          numberOfLines={1}
          ellipsizeMode='tail'
          style={{
            marginTop: 10,
            fontSize: moderateScale(14),
            fontWeight: '400',
            width: scale(116),
            color: BLACK
          }}>
          {item.m_title}
        </Text>
        <Text
          numberOfLines={1}
          ellipsizeMode='tail'
          style={{
            marginTop: 5,
            fontSize: moderateScale(14),
            fontWeight: '300',
            width: scale(116),
            color: BLACK
          }}
        >
          {item.m_author}
        </Text>
      </View>
    );
  }

  return (


    <View style={[styles.container, { paddingTop: top, paddingHorizontal: scale(16) }]}>

      {/* 로고 및 알림*/}
      <View style={[styles.LogoContainer, { paddingBottom: verticalScale(15) }]}>
        <DotLogo width={55} height={18} />
        <BellIcon width={40} height={24} />
      </View>

      <Pressable
        onPress={() => {
          Keyboard.dismiss();
        }}
        style={{
          backgroundColor: GRAY.BRIGHT,
          borderRadius: 4,
          alignItems: 'center',
          justifyContent: 'center',
          marginVertical: verticalScale(15),
        }}>
        {/* 1. 타이틀 영역 */}
        <View style={styles.header}>
          <Text style={[styles.date, { fontSize: moderateScale(20) }]}>
            {todayDate} {weekday}, 오늘의 독서 시간
          </Text>
        </View>

        {/* 2. 타이머 영역 */}
        <View style={[styles.timerBox, { marginBottom: verticalScale(verticalScale(20)) }]}>
          <Text style={[styles.timerText, { fontSize: moderateScale(72), }]}>{formatTime(todayDuration)}</Text>
        </View>
      </Pressable>

      {/* 3. 검색창 영역 */}
      <View style={{ marginBottom: 15 }}>
        <SearchField
          styles={{
            searchBox: {
              width: scale(370),
              alignSelf: 'center',
            }
          }}
        />
      </View>

      {/* 4. 책 표지 영역 */}
      <FlatList
        data={[...bookData]}  
        keyExtractor={(item) => (item.id || item.m_idx).toString()}
        renderItem={renderBookItem} 
        numColumns={3} 
        columnWrapperStyle={{ justifyContent: 'flex-start', gap: scale(11), marginBottom: 20, }} // 한 행 스타일
        contentContainerStyle={{ 
          paddingBottom: bottom,

        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" 
        bounces={false}
        keyboardDismissMode="on-drag"
      />

    </View>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
  },
  header: {
    marginTop: 30,
    marginBottom: 10,
  },
  LogoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

  },
  date: {
    fontWeight: '600',
    color: BLACK,
  },
  timerBox: {
    //marginBottom: 25,
  },
  timerText: {

    fontWeight: '400',
    color: BLACK,
  },
  searchBox: {
    flexDirection: 'row',      
    alignItems: 'center',       
    borderBottomWidth: 1,
    borderColor: GRAY.LIGHT,
    marginBottom: 20,
    justifyContent: 'space-between', 
  },
  icon: {
    padding: 4,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    paddingLeft: 5,
    color: 'black',
  },
  bookBox: {
    backgroundColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: {
    fontSize: '50',
    color: WHITE,
  },
  bookImage: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: GRAY.DEFAULT,
    justifyContent: 'flex-end',
    alignItems: 'center'
  },
  percentText: {
    fontWeight: '400',
    color: WHITE,
    alignSelf: 'flex-end',

  },
});

export default RecordScreen;
