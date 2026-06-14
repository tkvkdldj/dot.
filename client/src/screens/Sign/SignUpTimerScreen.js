//회원가입 시간 설정
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput } from 'react-native';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextButton from '../../components/Common/TextButton';
import Button from '../../components/Common/Button';
import { BLACK, PRIMARY, GRAY, WHITE } from '../../colors';
import { AuthRoutes } from '../../navigations/routes';
import BackButton from '../../components/Common/BackButton';
import { scale, verticalScale, moderateScale } from '../../scale';
import { useScale } from '../../hooks/useScale';
import SignForm from '../../components/Sign/SignForm';
import { useSignUp } from '../../contexts/SignUpContext';
import axios from 'axios';


const SignUpTimerScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const { form, updateForm } = useSignUp();

  const [hour, setHour] = useState(0);
  const [minute, setMinute] = useState(0);
  const [tempHour, setTempHour] = useState('0');
  const [tempMinute, setTempMinute] = useState('0');

  const [editing, setEditing] = useState(null);
  const [hourSelection, setHourSelection] = useState(null);
  const [minuteSelection, setMinuteSelection] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false); //가입 로딩

  const applyTempToFinal = (type) => {
    const tempValue = type === 'hour' ? tempHour : tempMinute;
    const setter = type === 'hour' ? setHour : setMinute;
    const tempSetter = type === 'hour' ? setTempHour : setTempMinute;
    const current = parseInt(tempValue);
    const max = type === 'minute' ? 50 : 90;
    const valid = isNaN(current) ? 0 : Math.min(current, max);
    setter(valid);
    tempSetter(valid.toString());
  };

  const handleIncrement = (type) => {
    applyTempToFinal(type);
    if (type === 'hour') {
      const newVal = Math.min(parseInt(tempHour || '0') + 1, 90);
      setHour(newVal);
      setTempHour(newVal.toString());
    } else {
      const newVal = Math.min(parseInt(tempMinute || '0') + 10, 50);
      setMinute(newVal);
      setTempMinute(newVal.toString());
    }
  };

  const handleDecrement = (type) => {
    applyTempToFinal(type);
    if (type === 'hour') {
      const newVal = Math.max(parseInt(tempHour || '0') - 1, 0);
      setHour(newVal);
      setTempHour(newVal.toString());
    } else {
      const newVal = Math.max(parseInt(tempMinute || '0') - 10, 0);
      setMinute(newVal);
      setTempMinute(newVal.toString());
    }
  };

  const renderTimeField = (type, value) => {
    const tempValue = type === 'hour' ? tempHour : tempMinute;
    const tempSetter = type === 'hour' ? setTempHour : setTempMinute;
    const selection = type === 'hour' ? hourSelection : minuteSelection;
    const setSelection = type === 'hour' ? setHourSelection : setMinuteSelection;

    return editing === type ? (
      <TextInput
        style={styles.timeInput}
        value={tempValue}
        keyboardType="number-pad"
        selection={selection}
        onFocus={() => {
          setSelection({ start: 0, end: tempValue.length });
        }}
        onChangeText={(text) => tempSetter(text)}
        onSubmitEditing={() => {
          applyTempToFinal(type);
          setEditing(null);
          setSelection(null);
        }}
        onBlur={() => {
          applyTempToFinal(type);
          setEditing(null);
          setSelection(null);
        }}
        autoFocus
        maxLength={type === 'minute' ? 2 : 2}
        returnKeyType="done"
      />
    ) : (
      <Pressable
        onPress={() => {
          applyTempToFinal(editing); // 이전 값 먼저 저장
          setEditing(type);
          setTimeout(() => {
            const currentValue = type === 'hour' ? tempHour : tempMinute;
            const currentLength = currentValue.length;
            setSelection({ start: 0, end: currentLength });
          }, 0);
        }}
      >
        <Text style={styles.timeDisplay}>{value}</Text>
      </Pressable>
    );
  };

  // 회원가입 완료 처리
  const handleSignUp = async () => {
    try {
      setIsSubmitting(true);

      // 시간을 분 단위로 변환
      const totalMinutes = hour * 60 + minute;

      // Context에 저장
      updateForm({ time: totalMinutes });


      const signUpData = {
        email: form.email,
        nickname: form.nickname,
        customId: form.id,
        password: form.password,
        profileImage: form.coverFile,
        keywords: form.keyword.filter(Boolean), // 빈 값 제거
        weekTime: totalMinutes, // 분 단위로 변환
      };

      const response = await axios.post(
        '주소/auth/signup',
        signUpData
      );

      if (response.data.success) {
        navigation.navigate(AuthRoutes.SIGN_UP_SUCCESS);
      } else {
        alert(response.data.message || '회원가입에 실패했습니다');
      }

    } catch (error) {
      console.error('회원가입 오류:', error);

      if (error.response) {
        // 서버에서 응답은 왔지만 에러인 경우
        alert(error.response.data.message || '회원가입에 실패했습니다');
      } else if (error.request) {
        // 요청은 보냈지만 응답이 없는 경우
        alert('서버와 연결할 수 없습니다');
      } else {
        // 요청 설정 중 에러
        alert('오류가 발생했습니다');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <View style={styles.header}>
        <BackButton />
      </View>

      {/* 인트로 멘트 */}
      <SignForm
        currentStep={7}
        introMent={"이제 마지막이에요!\n한 주의 목표 독서 시간을 정해 볼까요?"}
      />

      {/* 시간 설정 */}
      <View style={styles.timerWrapper}>
        <View style={styles.timerColumn}>
          <Pressable style={styles.circleButton} onPress={() => handleIncrement('hour')}>
            <Text style={styles.circleButtonText}>+</Text>
          </Pressable>
          {renderTimeField('hour', hour)}
          <Pressable style={styles.circleButton} onPress={() => handleDecrement('hour')}>
            <Text style={styles.circleButtonText}>−</Text>
          </Pressable>
        </View>

        <Text style={styles.colon}>:</Text>

        <View style={styles.timerColumn}>
          <Pressable style={styles.circleButton} onPress={() => handleIncrement('minute')}>
            <Text style={styles.circleButtonText}>+</Text>
          </Pressable>
          {renderTimeField('minute', minute)}
          <Pressable style={styles.circleButton} onPress={() => handleDecrement('minute')}>
            <Text style={styles.circleButtonText}>−</Text>
          </Pressable>
        </View>
      </View>

      {/* 다음 버튼 */}
      <View
        style={[
          styles.stickyButtonWrap,
          {
            paddingBottom: Math.max(bottom, 8),
          },
        ]}
        pointerEvents="box-none"
      >
        <Button
          title="가입하기"
          onPress={handleSignUp}
          disabled={hour === 0 && minute === 0}
          styles={{
            title: { fontSize: moderateScale(16) }
          }}
        />
      </View>

      {isSubmitting && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
          }}
        />
      )}

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
    paddingHorizontal: scale(15),
  },
  header: { paddingHorizontal: 5 },
  backButton: { fontSize: 24, color: GRAY.DARK },
  content: { paddingHorizontal: 30, paddingBottom: 40 },
  statusBar: {
    flexDirection: 'row',
    width: '85%',
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 20,
    marginBottom: 50,
  },
  statusBarFill: { flex: 1, backgroundColor: PRIMARY.DEFAULT },
  statusBarEmpty: { flex: 0, backgroundColor: PRIMARY.LIGHT },

  introWrapper: {
    alignSelf: 'flex-start',
    marginTop: 10,
    marginBottom: 70,
  },
  introMent: {
    fontWeight: '500',
    fontSize: 25,
    lineHeight: 32,
    textAlign: 'left',
  },
  timerWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginBottom: 40,
    marginVertical : verticalScale(25)
  },
  timerColumn: {
    alignItems: 'center',
    gap: 8,
  },
  circleButton: {
    width: 90,
    height: 40,
    backgroundColor: GRAY.BRIGHT,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
  },
  circleButtonText: {
    marginTop: -5,
    fontSize: 40,
    fontWeight: '300',
  },
  timeDisplay: {
    fontSize: 80,
    fontWeight: 'regular',
  },
  timeInput: {
    fontSize: 80,
    fontWeight: 'regular',
    textAlign: 'center',
    width: 100,
    borderBottomWidth: 1,
    borderColor: GRAY.LIGHT,
  },
  colon: {
    fontSize: 65,
    fontWeight: 'semibold',
    paddingHorizontal: 5,
    color: PRIMARY.LIGHT,
  },
  stickyButtonWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: WHITE,
    paddingHorizontal: scale(20),
  },
});

export default SignUpTimerScreen;