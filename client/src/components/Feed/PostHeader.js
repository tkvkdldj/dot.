//포스트의 프로필, 닉네임, 해시태그 부분
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import PropTypes from 'prop-types';
import { GRAY, BLACK } from '../../colors';
import { fontScale } from "../../fontScale";

const PostHeader = ({ profileUri, nickname, userId }) => {
  // DB에 "cloud" 라고 저장돼 있다면
  const localImageMap = {
    cloud: require('../../../assets/images/cloud.jpg'),
    galaxy: require('../../../assets/images/galaxy.jpg'),
    cute: require('../../../assets/images/cute.jpg'),
    star: require('../../../assets/images/star.jpg'),
    kuchipatchi: require('../../../assets/images/kuchipatchi.jpg'),
    baby: require('../../../assets/images/baby.jpg'),
  };
  const isRemoteUrl = profileUri && profileUri.startsWith('http');

  const resolvedImageSource =
    isRemoteUrl
      ? { uri: profileUri }
      : localImageMap[profileUri] || localImageMap['star'];

  const IMAGE_SIZE = Dimensions.get('window').width * 0.1;

  return (
    <View style={styles.container}>
      {/* 왼쪽: 프로필 이미지 + 닉네임 */}
      <View style={styles.userInfo}>
        <Image
          source={resolvedImageSource}
          style={[styles.profileImage, {width : IMAGE_SIZE, height : IMAGE_SIZE, borderRadius : IMAGE_SIZE * 0.5}]}
        />
        <View>
          <Text style={styles.nickname}>{nickname}</Text>
          <Text style={styles.userId}>@{userId}</Text>
        </View>
      </View>

    </View>
  );
};

PostHeader.propTypes = {
  profileUri: PropTypes.string,
  nickname: PropTypes.string.isRequired,
  userId: PropTypes.string,
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    marginRight: 10,
  },
  nickname: {
    fontSize: fontScale(15),
    fontWeight: '600',
    color: BLACK,
    marginBottom: 5,
  },
  userId: {
    fontSize: fontScale(13),
    color: GRAY.DEFAULT,
    fontWeight: '400'
  },
});

export default PostHeader;