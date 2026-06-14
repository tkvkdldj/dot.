//모임 커버 사진
import { ScrollView, StyleSheet, Text, View, Image, Pressable, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MainRoutes } from "../../../navigations/routes";
import BackButton from '../../../components/Common/BackButton';
import Button from '../../../components/Common/Button';
import SetUpBackButton from "../../../components/Home/SetUpBackButton";
import CameraIcon from "../../../../assets/icons/camera.svg";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRIMARY, GRAY, WHITE, BLACK } from '../../../colors'
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { useCallback, useState } from "react";
import { useGathering } from "../../../contexts/GatheringContext";
import { useScale } from "../../../hooks/useScale";
import AlertModal from "../../../components/Common/AlertModal";
import axios from "axios";

const API_BASE = ""; //주소

// 유틸: 캐시에서 documentDirectory로 복사하고 파일명 반환
async function persistToDocuments(srcUri, prevFilename) {
  // 이전 파일 있으면 정리(선택)
  if (prevFilename) {
    const oldPath = FileSystem.documentDirectory + prevFilename;
    try { await FileSystem.deleteAsync(oldPath, { idempotent: true }); } catch { }
  }

  // 확장자 추출(없으면 jpg 기본)
  const q = srcUri.split('?')[0]; // 쿼리 제거
  const ext = (q.split('.').pop() || 'jpg').toLowerCase();

  const filename = `cover_${Date.now()}.${ext}`;
  const dest = FileSystem.documentDirectory + filename;

  await FileSystem.copyAsync({ from: srcUri, to: dest });
  return { filename, localUri: dest };
}


const SetImageScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const { scale, verticalScale, moderateScale } = useScale();

  const currentStep = 5;

  //권한 설정 알림
  const [modalVisible, setModalVisible] = useState(false);

  // 선택된 커버 사진
  const { form, updateForm } = useGathering(); 
  const coverUri = form.coverUri;            
  const coverFile = form.coverFile; // DB 저장용 파일명


  //image-picker로 사진 선택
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
        else fileType = "application/octet-stream";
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
                    { width: scale(55) },
                    isActive && styles.stepDotActive
                  ]}
                />
              );
            })}
          </View>

          {/* 인트로 멘트 */}
          <View style={[styles.introBox]}>
            <Text style={[styles.introMent, { fontSize : moderateScale(20), lineHeight : verticalScale(30)}]}>{'거의 다 왔어요!\n모임 커버 사진을 선택해 주세요.'}</Text>
            <Text style={[styles.step, { fontSize : moderateScale(20)}]}>Step {currentStep + 1}</Text>
          </View>

          {/* 이미지 선택 */}
          <Pressable style={styles.ImageBox} onPress={pickCover}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={{ width: "100%", height: "100%", borderRadius: 10 }} />
            ) : (
              <View style={styles.CameraBox}>
                <CameraIcon />
              </View>
            )}
          </Pressable>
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
          pointerEvents="box-none">
          <View style={styles.buttonContainer}>
            <SetUpBackButton />
            <Button
              title="다음"
              onPress={() => {
                // 로그 확인: 미리보기 경로 + DB 저장용 파일명
                console.log("coverUri(local):", form.coverUri);
                console.log("coverFile(DB key):", form.coverFile);

                navigation.navigate(MainRoutes.GATHERING_STACK, { screen: 'GatheringComplete' });
              }}
              styles={{ container: { width: '80%' } }}
              disabled={!form.coverUri}
            />
          </View>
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
    marginVertical: 20,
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
  },
  introMent: {
    fontWeight: '300',
  },
  step: {
    color: PRIMARY.LIGHT,
    fontWeight: '600',
    marginBottom: 30,
  },

  //다음 버튼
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
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  //이미지 선택 박스
  ImageBox: {
    backgroundColor: GRAY.BRIGHT,
    borderRadius: 10,
    width: '100%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  CameraBox: {
    backgroundColor: WHITE,
    padding: 14,
    borderRadius: 50,
  }
});

export default SetImageScreen;