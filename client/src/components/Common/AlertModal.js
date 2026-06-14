//알림창
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { useEffect } from "react";
import PropTypes from "prop-types";
import { BLACK, WHITE, GRAY } from "../../colors";
import { useScale } from "../../hooks/useScale";

const AlertModal = ({
    visible,
    onClose,
    title,
    message,
    //버튼이 있는지, 단순 알림인지
    isButton,
    // 단일 버튼 옵션 (기존 호환성 유지)
    buttonText = '확인',
    onButtonPress,
    // 다중 버튼 옵션
    showCancelButton = false,
    confirmText = '확인',
    cancelText = '취소',
    onConfirm,
    onCancel,
    // 자동 닫기 옵션
    autoClose = false,
    autoCloseDuration = 2000,
    // 커스터마이징 옵션
    overlayStyle,
    animationType = 'none',
}) => {

    //크기
    const { scale, verticalScale, moderateScale } = useScale();

    // 자동 닫기 기능
    useEffect(() => {
        if (visible && autoClose) {
            const timer = setTimeout(() => {
                if (onClose) {
                    onClose();
                } else if (onConfirm) {
                    onConfirm();
                }
            }, autoCloseDuration);

            return () => clearTimeout(timer);
        }
    }, [visible, autoClose, autoCloseDuration, onClose, onConfirm]);

    const handleConfirmPress = () => {
        if (onConfirm) {
            onConfirm();
        } else if (onButtonPress) {
            onButtonPress();
        } else {
            onClose();
        }
    };

    const handleCancelPress = () => {
        if (onCancel) {
            onCancel();
        } else {
            onClose();
        }
    };
    return (
        <Modal
            animationType={animationType}
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={[styles.overlay, overlayStyle]}>
                <View style={[styles.modalContainer,
                {
                    width: scale(300),
                    paddingTop: verticalScale(24),
                    paddingHorizontal: scale(12),

                }]}>
                    {title && (
                        <Text style={[styles.title, {
                            fontSize: moderateScale(16),
                            marginBottom: verticalScale(10),
                            lineHeight: verticalScale(25)
                        }]}>
                            {title}
                        </Text>
                    )}

                    {message && (
                        <Text style={[styles.message, {
                            fontSize: moderateScale(14),
                            lineHeight: verticalScale(25),
                        }]}>
                            {message}
                        </Text>
                    )}

                    {/* 버튼 영역 */}
                    {!autoClose && (
                        <View style={showCancelButton ? styles.buttonContainer : null}>
                            {showCancelButton && (
                                <Pressable
                                    style={[styles.button, styles.cancelButton, { width: scale(134), paddingVertical: verticalScale(14), }]}
                                    onPress={handleCancelPress}
                                >
                                    <Text style={[styles.buttonText, styles.cancelButtonText, {fontSize: moderateScale(14),}]}>
                                        {cancelText}
                                    </Text>
                                </Pressable>
                            )}

                            <Pressable
                                style={[
                                    styles.button,
                                    showCancelButton ? styles.confirmButton : null,
                                    { width: scale(134), paddingVertical: verticalScale(14), }
                                ]}
                                onPress={handleConfirmPress}
                            >
                                <Text style={[
                                    styles.buttonText,
                                    {fontSize: moderateScale(14)}
                                ]}>
                                    {showCancelButton ? confirmText : buttonText}
                                </Text>
                            </Pressable>
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
};

AlertModal.propTypes = {
    visible: PropTypes.bool,
    onClose: PropTypes.func,
    title: PropTypes.string,
    message: PropTypes.string,
    isButton: PropTypes.bool,
    buttonText: PropTypes.string,
    onButtonPress: PropTypes.func,

    //다중버튼
    showCancelButton: PropTypes.bool,
    confirmText: PropTypes.string,
    cancelText: PropTypes.string,
    onConfirm: PropTypes.func,
    onCancel: PropTypes.func,

    // 자동 닫기
    autoClose: PropTypes.bool,
    autoCloseDuration: PropTypes.number,


    // 커스터마이징 옵션들
    modalStyle: PropTypes.object,
    overlayStyle: PropTypes.object,
    animationType: PropTypes.string,
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: WHITE,
        borderRadius: 4,
        paddingBottom: 12,
        alignItems: 'center',
    },
    title: {
        fontWeight: '600',
        textAlign: 'center',
        color: BLACK,
    },
    message: {
        fontWeight: '400',
        textAlign: 'center',
        marginBottom: 20,
        color: BLACK,
    },
    button: {
        backgroundColor: BLACK,
        borderRadius: 2,
    },
    buttonText: {
        color: WHITE,
        fontWeight: '600',
        textAlign: 'center',
    },
    // 다중 버튼 스타일
    buttonContainer: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'center',
        alignSelf : 'center'
    },
    cancelButton: {
        backgroundColor: WHITE,
        borderWidth: 1,
        borderRadius: 2,
        borderColor: GRAY.LIGHT,
    },
    cancelButtonText: {
        color: GRAY.DARK,  
        fontWeight: '400',
        textAlign: 'center'
    },
});

export default AlertModal;