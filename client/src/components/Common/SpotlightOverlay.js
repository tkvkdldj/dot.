//코치마크 오버레이
import { View, StyleSheet, Pressable, Keyboard } from "react-native";
import Svg, { Rect, Mask, Circle } from "react-native-svg";

const SpotlightOverlay = ({ visible, target, onNext, children }) => {
    if (!visible || !target) return null;

    const { x, y, width, height, type } = target;

    return (
        <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
                Keyboard.dismiss();
            }}
        >
            <Svg width="100%" height="100%">
                <Mask id="mask">
                    <Rect width="100%" height="100%" fill="white" />

                    {type === 'circle' && (
                        <Circle
                            cx={x + width / 2}
                            cy={y + height / 2}
                            r={Math.max(width, height) / 2}
                            fill="black"
                        />
                    )}

                    {type === 'rect' && (
                        <Rect
                            x={x}
                            y={y}
                            width={width}
                            height={height}
                            rx={3}
                            ry={3}
                            fill="black"
                        />
                    )}

                    {type === 'pill' && (
                        <Rect
                            x={x}
                            y={y}
                            width={width}
                            height={height}
                            rx={height / 2}
                            ry={height / 2}
                            fill="black"
                        />
                    )}
                </Mask>

                <Rect
                    width="100%"
                    height="100%"
                    fill="rgba(0,0,0,0.8)"
                    mask="url(#mask)"
                />
            </Svg>

            {children}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    overlayContainer: {
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        zIndex: 9999,
    },
});

export default SpotlightOverlay;