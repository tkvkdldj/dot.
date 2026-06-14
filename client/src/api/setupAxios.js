//자동 로그아웃
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "./api"; // api.js에서 만든 axios 인스턴스 import

export const setupAxiosInterceptors = (setUser) => {
  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      if (error.response?.status === 401) {
        await AsyncStorage.removeItem("jwt_token"); // 토큰 삭제
        setUser(null); // Context 초기화 -> Navigation이 AuthStack으로 전환
        Alert.alert("세션 만료", "다시 로그인해주세요.");
      }
      return Promise.reject(error);
    }
  );
};