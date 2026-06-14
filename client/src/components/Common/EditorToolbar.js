//키보드 툴바
import { View, Pressable, Text, StyleSheet, Dimensions } from "react-native";
import React from "react";
import { fontScale } from "../../fontScale";
import { GRAY, BLACK, WHITE } from "../../colors";
import OpenBook from "../../../assets/icons/unfold_book.svg"; //책
import TextMagnify from "../../../assets/icons/text_magnifyingglass.svg"; //맞춤법 검사
import TextCheck from "../../../assets/icons/text_checkmark.svg";//AI교정 교열
import TextViewFinder from "../../../assets/icons/text_viewfinder.svg"; //OCR

// 버튼 정의를 SVG 컴포넌트를 직접 사용하도록 변경
const ALL_BUTTONS = [
    { name: "책", icon: OpenBook },
    { name: "OCR", icon: TextViewFinder },
    { name: "맞춤법 검사", icon: TextMagnify },
    { name: "AI 교정/교열", icon: TextCheck },
];


const EditorToolbar = ({ enabled = [], onToolbarPress}) => {
    const activeButtons = ALL_BUTTONS.filter((btn) => enabled.includes(btn.name));
    const ICON_SIZE = Dimensions.get('window').width * 0.04;
    const ICON_COLOR = BLACK;
    const TOOLBAR_HEIGHT = Dimensions.get('window').height * 0.045;

    return (
            <View
                style={[
                    styles.toolbar,
                    { height: TOOLBAR_HEIGHT },
                    activeButtons.length <= 2
                        ? { justifyContent: "flex-start" }
                        : { justifyContent: "space-around" },
                ]}
            >

                {activeButtons.map((btn, index) => {
                    const SvgIcon = btn.icon;

                    return (
                        <React.Fragment key={btn.name}>
                            <Pressable
                                style={styles.button}
                                onPress={() => onToolbarPress?.(btn.name)} // 부모로 전달
                            >
                                {/* SVG 컴포넌트를 렌더링하고, props로 크기와 색상을 전달 */}
                                <SvgIcon
                                    width={ICON_SIZE}
                                    height={ICON_SIZE}
                                    fill={ICON_COLOR}
                                />
                                <Text style={styles.label}>{btn.name}</Text>
                            </Pressable>

                            {/* 마지막 버튼 전까지만 구분선 */}
                            {index < activeButtons.length - 1 && (
                                <View style={styles.separator} />
                            )}
                        </React.Fragment>
                    );
                })}
            </View>
    );
};

const styles = StyleSheet.create({
    toolbar: {
        flexDirection: "row",
        backgroundColor: WHITE,
        marginLeft: 5,
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        marginLeft: 10,
    },
    label: {
        fontSize: fontScale(15),
        marginHorizontal: 7,
        color: "#333",
    },
    separator: {
        width: 1,
        height: 22,
        backgroundColor: GRAY.DARK,
        alignSelf: "center",
    },
});

export default EditorToolbar;