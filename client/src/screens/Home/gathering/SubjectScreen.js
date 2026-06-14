//독서 모임 주제 선정
import { StyleSheet, View, Text, ScrollView, Pressable, Dimensions } from 'react-native';
import { useCallback } from 'react';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { MainRoutes } from '../../../navigations/routes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextButton from '../../../components/Common/TextButton';
import Button from '../../../components/Common/Button';
import BackButton from '../../../components/Common/BackButton';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useGathering } from '../../../contexts/GatheringContext'; //데이터 저장
import { fontScale } from '../../../fontScale';

const options = [
  { key: 'book', title: '한 권 모임', desc: '책 한 권을 설정하고 심도 있는 이야기를 공유할래요' },
  { key: 'subject', title: '주제별 모임', desc: '관심 주제를 설정하고 다양한 이야기를 공유할래요' },
  { key: 'time', title: '습관 형성 모임', desc: '이야기 공유보단 습관 형성을 하고 싶어요' },
];

const screenMap = {
  book: { screen: 'GatheringChoose', reset: ['bookIsbn'] },
  subject: { screen: 'GatheringJenre', reset: ['jenre'] },
  time: { screen: 'GatheringSetTime', reset: ['timeMin'] },
};


const SubjectScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();

  const route = useRoute();
  const { form, updateForm, resetForm, resetFields } = useGathering();

  const INTRO_HEIGHT = Dimensions.get('window').height * 0.13;
  const DOT_WIDTH = Dimensions.get('window').width * 0.14;


  useFocusEffect(
    useCallback(() => {
      // 새로운 플로우로 진입한 경우만 초기화
      if (route.params?.isNewFlow) {
        resetForm(); // 전체 초기화
        // 파라미터 제거 (한 번만 실행되게)
        navigation.setParams({ isNewFlow: false });
      }
    }, [route.params?.isNewFlow, updateForm])
  );


  // 현재 진행중인 단계 (0부터 시작)
  const currentStep = 0;

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>

      {/* 상단 헤더 */}
      <View style={styles.header}>
        <BackButton />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
        ]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >

        {/* 단계바 UI */}
        <View style={styles.stepBarContainer}>
          {Array.from({ length: 6 }).map((_, idx) => {
            const isActive = idx <= currentStep; // 현재 단계 이하 모두 채움
            return (
              <View
                key={idx}
                style={[
                  styles.stepDot,
                  {width : DOT_WIDTH},
                  isActive && styles.stepDotActive
                ]}
              />
            );
          })}
        </View>

        {/* 인트로 멘트 */}
        <View style={[styles.introBox, {height : INTRO_HEIGHT}]}>
          <Text style={styles.introMent}>{'어떤 모임을\n만들어 볼까요?'}</Text>
          <Text style={styles.step}>Step {currentStep + 1}</Text>
        </View>


        {/* 카드 선택 버튼들 */}
        <View style={styles.form}>
          {options.map(opt => {
            const isSelected = form.subject === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => updateForm({ subject: opt.key })}
                style={[
                  styles.card,
                  {height : INTRO_HEIGHT * 1.4},
                  isSelected && { backgroundColor: PRIMARY.DEFAULT }
                ]}
              >
                <View style={styles.cardTextBox}>
                  <Text style={[styles.cardTitle]}>
                    {opt.title}
                  </Text>
                  <Text style={[styles.cardDesc]}>
                    {opt.desc}
                  </Text>
                </View>

              </Pressable>
            );
          })}
        </View>

      </ScrollView>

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
          title="다음"
          disabled={!form.subject}
          onPress={() => {
            console.log(form.subject);
            const rule = screenMap[form.subject] || screenMap.book;

            resetFields(rule.reset);

            navigation.navigate(MainRoutes.GATHERING_STACK, { screen: rule.screen });
          }}
          styles={{
            title : {fontSize : fontScale(16)}
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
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
    height: 2,  
    borderRadius: 2,
    backgroundColor: GRAY.LIGHT,
  },
  stepDotActive: {
    backgroundColor: BLACK, 
  },
  introBox: {
    flexDirection: 'row',     
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  introMent: {
    fontWeight: '300',
    fontSize: fontScale(19),
    lineHeight: 32,
  },
  step: {
    color: PRIMARY.LIGHT,
    fontSize: fontScale(19),
    fontWeight: '600',
    marginBottom: 30,
  },
  form: {
    gap: 7,
  },
  card: {
    borderWidth: 1,
    borderColor: GRAY.LIGHT,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: WHITE,
    justifyContent : 'center',
    borderRadius : 2,
  },
  cardTextBox: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: fontScale(16),
    fontWeight: '300',
    color: BLACK,
    marginBottom: 10,
  },
  cardDesc: {
    fontSize: fontScale(12),
    color: BLACK,
  },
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
});

export default SubjectScreen;
