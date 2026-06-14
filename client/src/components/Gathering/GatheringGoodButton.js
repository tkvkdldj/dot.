//독서모임 좋아요 버튼
import { Pressable, StyleSheet, View, Dimensions } from 'react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import PropTypes from 'prop-types';
import { GRAY } from '../../colors';
import { scale, moderateScale, verticalScale } from '../../scale';
import HeartActiveIcon from "../../../assets/icons/gather_good_active.svg";
import HeartInActiveIcon from "../../../assets/icons/gather_good_inactive.svg";

const API_BASE = '';

const GatheringGoodButton = ({
  gsId,
  userId,
  initialLiked,    // 있으면 우선 적용
  initialCount,    // 있으면 우선 적용
  onChange, // (liked, count) => void

}) => {

  const [liked, setLiked] = useState(!!initialLiked);
  const [count, setCount] = useState(Number.isFinite(initialCount) ? initialCount : 0);
  const [busy, setBusy] = useState(false);

  const BUTTON_HEIGHT = Dimensions.get('window').height * 0.065;

  useEffect(() => {
    let cancel = false;
    const fetchStatus = async () => {
      if (!gsId || !userId) return;
      try {
        const res = await axios.get(`${API_BASE}/gathering/${gsId}/good`, {
          params: { u_id: userId },
          timeout: 8000,
        });
        if (!cancel) {
          if (typeof initialLiked === 'undefined') setLiked(!!res.data?.liked);
          if (typeof initialCount === 'undefined') setCount(res.data?.good_count ?? 0);
        }
      } catch (e) {
        // 조회 실패는 조용히 무시 (네트워크 일시 문제 등)
      }
    };
    fetchStatus();
    return () => { cancel = true; };
  }, [gsId, userId]);

  const toggle = async () => {

    if (busy || !gsId || !userId) return;
    setBusy(true);

    const nextLiked = !liked;
    const nextCount = count + (nextLiked ? 1 : -1);

    // 낙관적 반영
    setLiked(nextLiked);
    setCount(nextCount);
    onChange && onChange(nextLiked, nextCount);

    try {
      if (nextLiked) {
        // 좋아요
        await axios.post(`${API_BASE}/gathering/${gsId}/good`, { u_id: userId }, { timeout: 8000 });
      } else {
        // 좋아요 취소
        await axios.delete(`${API_BASE}/gathering/${gsId}/good`, {
          data: { u_id: userId },
          timeout: 8000,
        });
      }
    } catch (e) {
      // 실패 -> 롤백
      setLiked(!nextLiked);
      setCount(count);
      onChange && onChange(!nextLiked, count);
      console.error('good toggle error', e?.response?.data || e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
     <Pressable onPress={toggle} disabled={busy} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      <View style={[styles.buttonBox, {height : BUTTON_HEIGHT}]}>
        {liked ? (<HeartActiveIcon width={20} height={20}/>) : (<HeartInActiveIcon width={20} height={20}/>)}
      </View>
    </Pressable>
  );
};


GatheringGoodButton.propTypes = {
  gsId: PropTypes.number.isRequired,
  userId: PropTypes.number.isRequired,
  initialLiked: PropTypes.bool,
  initialCount: PropTypes.number,
  onChange: PropTypes.func,
};

const styles = StyleSheet.create({
  buttonBox: {
    borderWidth: 1,
    borderColor: GRAY.DARK,
    borderRadius: 3,
    paddingHorizontal: scale(19),
    paddingTop : scale(19)
  },
});

export default GatheringGoodButton;