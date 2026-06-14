//오늘의 기록 탭
// TodayRecordTabContent.js
import { View, TextInput, StyleSheet, Text, } from 'react-native';
import { forwardRef } from "react";
import { BLACK, GRAY, PRIMARY } from '../../colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PropTypes from 'prop-types';
import { useScale } from '../../hooks/useScale';

const TodayRecordTabContent = forwardRef(({ onSave, recordText, setRecordText }, inputRef) => {
  const { bottom } = useSafeAreaInsets();

  const { verticalScale, moderateScale } = useScale();

  const handleSave = () => {
    if (recordText.trim()) {
      onSave(recordText);
    }
  };

  return (
    <View style={{ paddingBottom: bottom }}>
      {/* 텍스트 필드 */}
      <TextInput
        ref={inputRef}
        style={[styles.textarea,
        {
          paddingTop: verticalScale(16),
          minHeight: verticalScale(160),
          lineHeight: moderateScale(16) * 1.5,
          letterSpacing: moderateScale(16) * (-0.02),
        }
        ]}
        placeholder="오늘의 독서 기록을 해볼까요?"
        keyboardType='default'
        placeholderTextColor={GRAY.DARK}
        value={recordText}
        onChangeText={setRecordText}
        multiline={true}
        numberOfLines={6}
        textAlignVertical="top"
        fontSize={moderateScale(16)}
        borderWidth={0}

        scrollEnabled={true}
        submitBehavior="newline"
      />
    </View>
  );
});

TodayRecordTabContent.propTypes = {
  onSave: PropTypes.func,
  recordText: PropTypes.string,
  setRecordText: PropTypes.func,
};

const styles = StyleSheet.create({
  actionButtonsWrapper: {
    flexDirection: 'row',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  textarea: {

  },
});

export default TodayRecordTabContent;


