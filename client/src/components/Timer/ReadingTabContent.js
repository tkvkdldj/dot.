//TimerScreen 모달의 '오늘의 독서탭' 콘텐츠
import { View, Text, StyleSheet, Image} from 'react-native';
import Slider from '@react-native-community/slider';
import { BLACK, GRAY } from '../../colors';
import PropTypes from 'prop-types';
import { useScale } from '../../hooks/useScale';

const ReadingTabContent = ({ title, image, author ,page, currentPage, setCurrentPage }) => {

  const { scale, verticalScale, moderateScale } = useScale();

  return (
    <View style={{marginTop : 10, marginBottom : 72}}>
      {/* 책 이미지 + 정보 */}
      <View style={styles.bookInfoContainer}>
        
        <Image
            source={{uri:image}}
            style={[styles.bookImage, {
              width : scale(238), 
              height : verticalScale(316),
              marginBottom : verticalScale(20)
            }]}
        />
        <View style={[styles.bookTextContainer]}>
          <View style={{alignItems : 'center'}}>
            <Text style={[styles.bookTitle, {fontSize: moderateScale(24)}]}>{title}</Text>
            <Text style={[styles.bookAuthor, {fontSize: moderateScale(14)}]}>{author}</Text>
          </View>   
            
            <View style={[styles.pageContainer, {marginTop : verticalScale(16)}]}>
                <Text style={[styles.currentPage, {fontSize: moderateScale(36)}]}>P.{currentPage}</Text>
                <Text style={[styles.totalPage, {fontSize: moderateScale(20)}]}> / {page}</Text>
            </View>
        </View>
      </View>

      {/* 페이지 슬라이더 */}
      <Slider
        trackStyle={{ height: 10 }} // 슬라이더 바 굵기 조절
        minimumValue={0}
        maximumValue={page}
        step={1}
        minimumTrackTintColor="black"
        maximumTrackTintColor="#d3d3d3"
        thumbTintColor="black"
        value={currentPage}
        onValueChange={setCurrentPage}
      />
    </View>
  );
};

ReadingTabContent.propTypes = {
  title : PropTypes.string.isRequired,
  image : PropTypes.string,
  author : PropTypes.string.isRequired,
  page : PropTypes.number.isRequired,
  currentPage: PropTypes.number.isRequired,
  setCurrentPage: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  bookInfoContainer: {
    flexDirection: 'column',
    alignItems : 'center',
  },
  bookImage: {
    resizeMode: 'cover',
    borderRadius: 4,
  },
  bookTextContainer: {
    flexDirection : 'column',
    alignItems : 'center',
  },
  bookTitle: {
    fontWeight: '600',
    paddingBottom : 7,
    flexWrap: 'wrap', 
    textAlign : 'center'
  },
  bookAuthor: {
    color: BLACK,
    fontWeight : '400'
  },
  pageContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  currentPage: {
    fontWeight: '400'
  },
  totalPage: {
    color: GRAY.DARK,
    marginLeft: 4,
  },
});

export default ReadingTabContent;