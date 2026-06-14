//장르 선택
import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { MainRoutes } from "../../../navigations/routes";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../../../components/Common/Button';
import BackButton from '../../../components/Common/BackButton';
import SetUpBackButton from '../../../components/Home/SetUpBackButton';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import { useGathering } from '../../../contexts/GatheringContext';
import { useScale } from '../../../hooks/useScale';

const options = [
  { key: 'romance', title: '로맨스' },
  { key: 'horror', title: '공포' },
  { key: 'mistery', title: '추리/미스테리' },
  { key: 'history', title: '역사' },
  { key: 'fantasy', title: '판타지' },
  { key: 'sf', title: 'SF' },
  { key: 'heroic', title: '무협' },
  { key: 'economic', title: '경제' },
  { key: 'classic', title: '고전' },
  { key: 'philasophy', title: '철학' },
  { key: 'etc', title: '기타' },
];


const JenreScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const { scale, verticalScale, moderateScale } = useScale();

  const { form, updateForm, resetFields } = useGathering();

  // 현재 진행중인 단계 (0부터 시작)
  const currentStep = 1;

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
                  {width : scale(55)},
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
          <Text style={[styles.introMent, { fontSize : moderateScale(20)}]}>{'함께 공유하고 싶은 주제는\n무엇인가요?'}</Text>
          <Text style={[styles.step, { fontSize : moderateScale(20)}]}>Step {currentStep + 1}</Text>
        </View>


        {/* 그리드: 2열 × 5행 + 마지막 '기타' 전체폭 */}
        <View style={styles.form}>
          {options.map(opt => {
            const isSelected = form.jenre === opt.title;
            const isFullWidth = opt.key === 'etc';
            return (
              <Pressable
                key={opt.key}
                onPress={() => updateForm({ jenre: opt.title })}
                style={[
                  styles.card,
                  {height : verticalScale(56)},
                  isFullWidth ? styles.cardFull : styles.cardHalf,
                  isSelected && styles.cardSelected,
                ]}
              >
                <View style={styles.cardTextBox}>
                  <Text style={[styles.cardTitle, {fontSize : moderateScale(16) }, isSelected && styles.cardTitleSelected]}>
                    {opt.title}
                  </Text>
                </View>
              </Pressable>
            );
          })}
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
            onPress={() => {
              console.log('선택된 옵션:', form.jenre);
              resetFields(['name', 'ment']);
              navigation.navigate(
                MainRoutes.GATHERING_STACK, { screen: 'GetheringSetName' }
              );

            }}
            styles={{
              container: { width: '80%' }
            }}
            disabled={!form.jenre}
          />
        </View>
      </View>
    </View>
  );
};

const CARD_GAP = 8;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: WHITE,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backButton: {
    fontSize: 24,
    color: GRAY.DARK,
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
    lineHeight: 30,
  },
  step: {
    color: PRIMARY.LIGHT,
    fontWeight: '600',
    marginBottom: 30,
  },

  form: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between', 
  },
  // 카드 기본
  card: {
    borderWidth: 1,
    borderColor: GRAY.LIGHT,
    backgroundColor: WHITE,
    borderRadius: 3,
    marginBottom: CARD_GAP,
    alignItems : 'center',
    justifyContent : 'center',
  },
  // 2열(반폭) 카드
  cardHalf: {
    width: '49%',     
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  // 마지막 '기타' 전체폭 카드
  cardFull: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  // 선택 상태
  cardSelected: {
    backgroundColor: PRIMARY.DEFAULT,
    borderColor: PRIMARY.DEFAULT,
  },

  // 카드 내부 정렬
  cardTextBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { 
    fontWeight: '400', 
    color: GRAY.DARK },
    
  cardTitleSelected: { color: BLACK },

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

export default JenreScreen;