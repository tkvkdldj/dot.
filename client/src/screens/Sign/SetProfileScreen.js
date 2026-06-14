//프로필 사진
import { View, StyleSheet, Text, TouchableOpacity, Pressable, ScrollView, Image } from "react-native";
import BackButton from "../../components/Common/BackButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { scale, moderateScale, verticalScale } from "../../scale";
import SignForm from "../../components/Sign/SignForm";
import { AuthRoutes } from "../../navigations/routes";
import Button from "../../components/Common/Button";
import Input, { ReturnKeyTypes, InputTypes } from "../../components/Common/Input";
import { useCallback, useState } from "react";
import { GRAY, BLACK, WHITE, PRIMARY } from "../../colors";
import CameraIcon from "../../../assets/icons/camera.svg";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { useSignUp } from "../../contexts/SignUpContext";
import AlertModal from "../../components/Common/AlertModal";
import axios from "axios";

const API_BASE = ""; //주소

const SetProfileScreen = () => {
    const navigation = useNavigation();
    const { top, bottom } = useSafeAreaInsets();
    const { form, updateForm, resetFields } = useSignUp();

    const coverUri = form.coverUri;             
    const coverFile = form.coverFile; // DB 저장용 파일명

    //권한 설정 알림
    const [modalVisible, setModalVisible] = useState(false);


    const pickCover = useCallback(async () => {
        // 권한 사전 요청
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
            setModalVisible(true);
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: 'images',   // 'all', 'images', 'videos' 가능
            allowsEditing: true,     
            aspect: [1, 1],          
            quality: 0.9,
        });

        if (!result.canceled) {
            const asset = result.assets[0];
            if (!asset) return;

            const uri = asset.uri;

            const ext = uri.split(".").pop(); // 확장자 추출
            let fileType = asset.mimeType;

            if (!fileType) {
                const lower = ext.toLowerCase();
                if (lower === "png") fileType = "image/png";
                else if (lower === "jpg" || lower === "jpeg") fileType = "image/jpeg";
                else if (lower === "heic") fileType = "image/heic";
                else if (lower === "webp") fileType = "image/webp";
                else fileType = "application/octet-stream"; // fallback
            }

            const fileName = asset.fileName || `cover_${Date.now()}.${ext || 'jpg'}`;

            const formData = new FormData();
            formData.append("image", {
                uri,
                type: fileType,
                name: fileName,
            });
            if (coverFile) {
                formData.append("oldFile", coverFile); // 기존 파일명 전달 -> 확정되지 않는 미리보기 사진은 삭제되게끔
            }

            try {
                const res = await axios.post(`${API_BASE}/upload/image`, formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });

                const { filename, url } = res.data;

                updateForm({
                    coverUri: url,     // 서버 이미지 URL (미리보기용)
                    coverFile: filename, // DB 저장용
                });
                console.log("coverUri : ", url);
                console.log("coverFile : ", filename);

            } catch (err) {
                console.error("Upload failed:", err);
            }
        }
    }, [updateForm, coverFile]);

    return (
        <>
            <View style={[styles.container, { paddingTop: top }]}>
                <View style={styles.backHeader}>
                    <BackButton />
                </View>

                {/* 인트로 */}
                <SignForm
                    currentStep={5}
                    introMent={"프로필 사진을 등록해 주세요."}
                />

                {/* 이미지 선택 */}
                <Pressable
                    style={styles.ImageBox}
                    onPress={pickCover}
                >

                    {coverUri ? (
                        <Image source={{ uri: coverUri }} style={{ width: "100%", height: "100%", borderRadius: 10 }} />
                    ) : (
                        <View style={styles.CameraBox}>
                            <CameraIcon />
                        </View>
                    )}

                </Pressable>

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
                        disabled={!form.coverUri}
                        onPress={() => {
                            resetFields(['keyword']);
                            navigation.navigate(AuthRoutes.SIGN_UP_KEYWORD);
                        }}
                        styles={{
                            title: { fontSize: moderateScale(16) }
                        }}
                    />
                </View>

            </View>
            <AlertModal
                visible={modalVisible}
                title={"권한 요청"}
                message={"사진 보관함 접근 권한이 필요합니다."}
                showCancelButton={false}
                onConfirm={() => {
                    setModalVisible(false);
                }}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: scale(15),
    },
    backHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 5,
    },
    stickyButtonWrap: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: WHITE,
        paddingHorizontal: scale(20),
    },
    //이미지 선택 박스
    ImageBox: {
        backgroundColor: GRAY.LIGHT,
        borderRadius: 10,
        width: '100%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    CameraBox: {
        backgroundColor: WHITE,
        padding: 14,
        width: scale(54),
        height: scale(54),
        borderRadius: scale(54) * 0.5,
        alignItems: 'center',
        justifyContent: 'center'
    }
});

export default SetProfileScreen;