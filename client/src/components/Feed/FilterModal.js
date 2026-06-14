//필터링 카테고리 모달 컨텐츠
import { View, Text, StyleSheet, Pressable } from "react-native";
import PropTypes from 'prop-types';
import { BLACK, WHITE, GRAY, PRIMARY } from '../../colors';
import { useState, useEffect } from "react";
import { useScale } from "../../hooks/useScale";

const FilterModal = ({
  options,
  defaultSelected = null,
  onSelectionChange = null // 선택 변경 콜백 함수
}) => {

  const { moderateScale }= useScale();

  const [selected, setSelected] = useState(defaultSelected);

  useEffect(() => {
    if (selected !== defaultSelected) {
      setSelected(defaultSelected);
    }
  }, [defaultSelected]);

  const handleSelect = (item) => {
    setSelected(item);
    // 부모 컴포넌트에 선택 변경 알림
    if (onSelectionChange) {
      onSelectionChange(item);
    }
  };

  return (
    <View style={{ marginBottom: 15 }}>
      {options.map((item) => (
        <Pressable
          key={item}
          onPress={() => handleSelect(item)}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 10,
          }}
        >
          <Text style={{ fontSize: moderateScale(14), fontWeight: '400' }}>{item}</Text>
          <View
            style={{
              width: 20,
              height: 20,
              borderWidth: 1,
              borderRadius: 2,
              borderColor: '#aaa',
              backgroundColor: selected === item ? GRAY.DARK : WHITE,
            }}
          />
        </Pressable>
      ))}
    </View>
  );
}

FilterModal.propTypes = {
  options: PropTypes.arrayOf(PropTypes.string).isRequired,
  defaultSelected: PropTypes.arrayOf(PropTypes.string),
}

export default FilterModal;
