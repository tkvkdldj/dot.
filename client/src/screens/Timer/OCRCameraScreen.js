//툴바 OCR 눌렀을 시
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import axios from "axios";

const API_BASE = ''; //주소

const OCRCameraScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const cameraRef = useRef(null);
   
    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],  
            quality: 0.3,
            base64: true,         
            skipProcessing: true,
        });

        if (result.canceled) {
            navigation.goBack();
            return;
        }

        try {
            const base64 = result.assets[0].base64;

            const res = await axios.post(`${API_BASE}/ocr`, {
                base64,
            });

            const text = res.data.text;

            console.log('OCR RESULT:', text.slice(0, 100));

            navigation.goBack();
        } catch (err) {
            console.log('OCR ERROR FULL:', err);
            navigation.goBack();
        }
    };

    return (
        <View style={styles.container}>
            <Pressable onPress={pickImage} style={styles.button}>
                <Text style={styles.text}>갤러리에서 이미지 선택</Text>
            </Pressable>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    button: {
        paddingVertical: 14,
        paddingHorizontal: 24,
        backgroundColor: "#000",
        borderRadius: 8,
    },
    text: {
        color: "#fff",
        fontSize: 16,
    },
});

export default OCRCameraScreen;