//독서시간 설정
//독서 모임 도서 선택
import {
  ScrollView, StyleSheet, Text, View,
  Pressable, TextInput, Dimensions
} from "react-native";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import Button from '../../../components/Common/Button';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useGathering } from "../../../contexts/GatheringContext";
import { useScale } from "../../../hooks/useScale";

const SetTimeScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const { scale, verticalScale, moderateScale } = useScale();

  const currentStep = 1;

  //데이터 저장
  const { form, updateForm, resetFields } = useGathering();

  // 컨텍스트 초기값을 UI에 반영
  const initMin = Number.isInteger(form.timeMin) ? form.timeMin : 30; // 기본 30분 가정
  const initHour = Math.floor(initMin / 60);
  const initMinute = initMin % 60;

  /* 타이머 관련 상태변수 */
  const [hour, setHour] = useState(initHour); //실제 의미값(시)
  const [minute, setMinute] = useState(initMinute);  //실제 의미값(분)

  //TextInput에 바인딩되는 문자열
  //텍스트 편집이 끝날 때만 최종값으로 반영
  const [tempHour, setTempHour] = useState(initHour);
  const [tempMinute, setTempMinute] = useState(initMinute);

  const [editing, setEditing] = useState(null); //어느 필드를 편집 중인지
  //텍스트 선택 범위 제어
  const [hourSelection, setHourSelection] = useState(null);
  const [minuteSelection, setMinuteSelection] = useState(null);

  /* 타이머 관련 함수 */
  //입력 텍스트를 최종 숫자로 확정
  const applyTempToFinal = (type) => {

    const tempValue = type === 'hour' ? tempHour : tempMinute;

    const setter = type === 'hour' ? setHour : setMinute;
    const tempSetter = type === 'hour' ? setTempHour : setTempMinute;

    //NaN이면 0처리
    const current = parseInt(tempValue);
    const max = type === 'minute' ? 59 : 99;
    const valid = isNaN(current) ? 0 : Math.min(current, max);
    setter(valid);
    tempSetter(valid.toString());
  };

  //증가 버튼
  const handleIncrement = (type) => {
    applyTempToFinal(type);

    if (type === 'hour') {
      const newVal = Math.min(parseInt(tempHour || '0') + 1, 99);
      setHour(newVal);
      setTempHour(newVal.toString());
    } else {
      const newVal = Math.min(parseInt(tempMinute || '0') + 10, 59);
      setMinute(newVal);
      setTempMinute(newVal.toString());
    }
  };

  //감소 버튼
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

  //입력필드 렌더
  const renderTimeField = (type, value) => {
    const tempValue = type === 'hour' ? tempHour : tempMinute;
    const tempSetter = type === 'hour' ? setTempHour : setTempMinute;
    const selection = type === 'hour' ? hourSelection : minuteSelection;
    const setSelection = type === 'hour' ? setHourSelection : setMinuteSelection;

    return editing === type ? (
      <TextInput
        style={[styles.timeInput, {fontSize: moderateScale(72)}]}
        value={tempValue}
        keyboardType="number-pad"
        selection={selection}
        onFocus={() => {
          setSelection({ start: 0, end: tempValue.length });
        }}
        onChangeText={(text) => {
          // 숫자만, 최대 2자리
          const digits = text.replace(/\D/g, '').slice(0, 2);
          tempSetter(digits);
        }}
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
        maxLength={2}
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
        <Text style={[styles.timeDisplay, {fontSize: moderateScale(72),}]}>{value}</Text>
      </Pressable>
    );
  };

  const totalMin = hour * 60 + minute;
  const canProceed = totalMin > 0; // 0분은 비활성화

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
      <View style={styles.header}>
        <BackButton />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* 단계바 UI */}
        <View style={styles.stepBarContainer}>
          {Array.from({ length: 6 }).map((_, idx) => {
            const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
            return (
              <View
                key={idx}
                style={[
                  styles.stepDot,
                  {width: scale(55)},
                  isActive && styles.stepDotActive
                ]}
              />
            );
          })}
        </View>

        {/* 인트로 멘트 */}
        <View style={[styles.introBox, 
          {height : verticalScale(70)}
        ]}>
          <Text style={[styles.introMent, {fontSize: moderateScale(20)}]}>{'우리 모임의 기준이 될\n최소 독서 시간을 정해 볼까요?'}</Text>
          <Text style={[styles.step, {fontSize: moderateScale(20)}]}>Step {currentStep + 1}</Text>
        </View>

        {/* 타이머 ui */}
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

          <Text style={[styles.colon, {fontSize: moderateScale(72),}]}>:</Text>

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
      </ScrollView>


      {/* 다음 버튼 */}
      {/* 하단 고정 버튼 */}
      <View
        style={[
          styles.stickyButtonWrap,
          {
            paddingBottom: Math.max(bottom, 8),
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.buttonContainer}>
          <SetUpBackButton />
          <Button
            title="다음"
            disabled={!canProceed}
            onPress={() => {
              // 컨텍스트에 '분'으로 단일 저장
              updateForm({ timeMin: totalMin });
              console.log(`최소 독서 시간(분): ${totalMin}`);
              resetFields(['name', 'ment']);
              navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GetheringSetName' });
            }}
            styles={{
              container: { width: '80%' }
            }}
          />
        </View>
      </View>
    </View>
  );

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  stepBarContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: 20,
    marginBottom : 15,
    gap: 5,
  },
  stepDot: {
    width: 58,      
    height: 2,    
    borderRadius: 2,
    backgroundColor: GRAY.LIGHT,
  },
  stepDotActive: {
    backgroundColor: BLACK, 
  },
  introBox: {
    flexDirection: 'row',    
    alignItems: 'center',  
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 5
  },
  introMent: {
    fontWeight: '300',
    lineHeight: 30,
  },
  step: {
    color: PRIMARY.LIGHT,
    fontWeight: '600',
    marginBottom: 30,
  },

  //타이머
  timerWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    marginVertical: 70,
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
    marginTop: -7,
    fontSize: 40,
    fontWeight: '300',
  },
  timeDisplay: {
    fontWeight: 'regular',
  },
  timeInput: {
    fontWeight: 'regular',
    textAlign: 'center',
    width: 100,
    borderBottomWidth: 1,
    borderColor: GRAY.LIGHT,
  },
  colon: {
    
    fontWeight: 'semibold',
    paddingHorizontal: 5,
    color: PRIMARY.LIGHT,
  },

  //다음버튼
  stickyButtonWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: WHITE,
    paddingHorizontal: 20, 
    paddingTop: 20,
    // 상단 그림자 효과
    shadowColor: BLACK,
    shadowOffset: {
      width: 0,
      height: -1, 
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },

  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }
});

export default SetTimeScreen;