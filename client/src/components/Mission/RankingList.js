// components/RankingItem.js
import { View, Text, StyleSheet } from 'react-native';
import PropTypes from 'prop-types';
import { BLACK, GRAY } from '../../colors';
import { fontScale } from '../../fontScale';
import { scale, moderateScale, height } from '../../scale';

const RankingList = ({ rank, name, percentage }) => {
  const isTop = rank === 1;

  return (
    <View style={[styles.container, isTop && styles.topContainer]}>
      <View style={styles.leftBox}>
        <Text style={[styles.rankText, {paddingBottom : 0},isTop && styles.topRankText, {paddingTop : 0}]}>{rank}</Text>
        <Text style={[styles.nameText, isTop && styles.topNameText]}>{name}</Text>
      </View>
      <Text style={[styles.percentText, isTop && styles.topPercentText]}>{percentage}P</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  leftBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankText: {
    fontSize: fontScale(26),
    fontWeight: '400',
    marginRight: 10,
    color: BLACK,
  },
  nameText: {
    fontSize: moderateScale(24),
    fontWeight: '400',
    color: BLACK,
  },
  percentText: {
    fontSize: moderateScale(24),
    fontWeight: '400',
    color: BLACK,
  },
  // 강조 스타일
  topContainer: {
    //backgroundColor: '#f4f4f4',
    //borderRadius: 6,
  },
  topRankText: {
    fontSize: moderateScale(44),
    fontWeight: '400',
    marginRight : 15,
  },
  topNameText: {
    fontSize: moderateScale(44),
    fontWeight: '400',
  },
  topPercentText: {
    fontSize: moderateScale(44),
    fontWeight: '400',
  },
});

RankingList.propTypes = {
  rank: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
  percentage: PropTypes.number.isRequired,
};

export default RankingList;
