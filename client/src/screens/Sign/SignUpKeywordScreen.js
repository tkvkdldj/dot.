//회원가입 키워드 선택
import { StyleSheet, View, Text, ScrollView, Pressable, Keyboard } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TextButton from '../../components/Common/TextButton';
import Button from '../../components/Common/Button';
import { PRIMARY, GRAY, WHITE } from '../../colors';
import { AuthRoutes } from '../../navigations/routes';
import BackButton from '../../components/Common/BackButton';
import SignForm from '../../components/Sign/SignForm';
import { scale, moderateScale, verticalScale } from '../../scale';
import { useSignUp } from '../../contexts/SignUpContext';

const KEYWORDS = [
  '소설', '시', '에세이', '가정', '요리', '건강', '취미', '스포츠',
  '경제', '예술', '과학', '여행', '컴퓨터', '정치', '역사', '사회', 'SF', '철학'
];

const SignUpKeywordScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const { form, updateForm, resetFields } = useSignUp();


  const selectedKeywords = Array.isArray(form.keyword)
    ? form.keyword.filter(Boolean)
    : [];

  const toggleKeyword = (kw) => {
    const exists = selectedKeywords.includes(kw);

    if (exists) {
      // 이미 선택된 키워드면 제거
      const next = selectedKeywords.filter(k => k !== kw);
      updateForm({ keyword: next });
    } else {
      // 새로 선택하는 경우 5개 제한 체크
      if (selectedKeywords.length >= 5) {
        return;
      }
      const next = [...selectedKeywords, kw];
      updateForm({ keyword: next });
    }
  };

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <View style={styles.header}>
        <BackButton />
      </View>

      {/* 인트로 멘트 */}
      <SignForm
        currentStep={6}
        introMent={"좋아하는 독서 키워드를 선택해 주세요."}
        explain={"최대 5개까지 고를 수 있어요."}
      />

      {/* 키워드 선택 버튼들 */}
      <View style={[styles.form, { paddingBottom: bottom }]}>
        {KEYWORDS.map((kw) => (
          <TextButton
            key={kw}
            title={kw}
            onPress={() => toggleKeyword(kw)}
            selected={selectedKeywords.includes(kw)}
            keywordStyle={true}
          />
        ))}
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
          title="다음"
          onPress={() => {
            console.log('선택된 키워드:', selectedKeywords);
            console.log('form: ', form.keyword);
            navigation.navigate(AuthRoutes.SIGN_UP_TIMER);
          }}
          disabled={selectedKeywords.length === 0}
          styles={{
            title: { fontSize: moderateScale(16) }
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
    paddingHorizontal: scale(15)
  },
  header: {
    paddingHorizontal: 5,
  },
  backButton: {
    fontSize: 24,
    color: GRAY.DARK,
  },
  content: {

  },
  statusBar: {
    flexDirection: 'row',
    width: '85%',
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 20,
    marginBottom: 50,
  },
  statusBarFill: {
    flex: 1,
    backgroundColor: PRIMARY.DEFAULT,
  },
  statusBarEmpty: {
    flex: 1,
    backgroundColor: PRIMARY.LIGHT,
  },
  introMent: {
    fontWeight: '500',
    fontSize: 25,
    lineHeight: 32,
    marginBottom: 20,
  },
  form: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    rowGap: 0,
    justifyContent: 'flex-start',
    marginTop : verticalScale(25)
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

export default SignUpKeywordScreen;
