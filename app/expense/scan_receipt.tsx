import { AppColors } from '@/constants/Colors';
import { MaterialIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// NOTE: In a real app, the API key should be in environment variables
const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"; // Placeholder

export default function ScanReceiptScreen() {
    const router = useRouter();
    const [permission, requestPermission] = useCameraPermissions();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const cameraRef = useRef<any>(null);

    if (!permission) {
        return <View className="flex-1 bg-darkGreen items-center justify-center"><ActivityIndicator color={AppColors.neonGreen} /></View>;
    }

    if (!permission.granted) {
        return (
            <View className="flex-1 bg-darkGreen items-center justify-center p-6">
                <MaterialIcons name="camera-alt" size={64} color={AppColors.textSecondary} />
                <Text className="text-textPrimary text-xl font-bold mt-4 text-center">Camera Access Required</Text>
                <Text className="text-textSecondary text-center mt-2 mb-8">We need camera permission to scan your receipts.</Text>
                <TouchableOpacity
                    onPress={requestPermission}
                    className="bg-neonGreen px-8 py-4 rounded-2xl"
                >
                    <Text className="text-black font-bold">Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const takePicture = async () => {
        if (!cameraRef.current || isAnalyzing) return;

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const photo = await cameraRef.current.takePictureAsync({ base64: true });
        setCapturedImage(photo.uri);
        analyzeReceipt(photo.base64);
    };

    const analyzeReceipt = async (base64: string) => {
        setIsAnalyzing(true);
        try {
            // Mock AI processing for now since we don't have a real key here
            // Logic for real Gemini:
            /*
            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });
            const prompt = "Extract the Merchant Name, Total Amount, and Date from this receipt. Return as JSON: { merchant: string, amount: number, date: ISOString }";
            const result = await model.generateContent([prompt, { inlineData: { data: base64, mimeType: "image/jpeg" } }]);
            const data = JSON.parse(result.response.text());
            */

            // Simulating analysis delay
            await new Promise(resolve => setTimeout(resolve, 2500));

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            // Navigate to add expense with pre-filled data (Mocked)
            // router.replace({ pathname: '/expense/add', params: { amount: '1250', payee: 'Carrefour' } });
            router.back();
        } catch (error) {
            console.error(error);
            setIsAnalyzing(false);
        }
    };

    return (
        <View className="flex-1 bg-black">
            <Stack.Screen options={{ title: 'Scan Receipt', headerTransparent: true, headerTintColor: 'white' }} />

            {!capturedImage ? (
                <CameraView
                    style={StyleSheet.absoluteFill}
                    ref={cameraRef}
                    facing="back"
                />
            ) : (
                <Image source={{ uri: capturedImage }} style={StyleSheet.absoluteFill} />
            )}

            {/* Overlay */}
            <View className="flex-1 justify-between p-10">
                <View className="items-center mt-20">
                    <View className="w-72 h-96 border-2 border-neonGreen/50 rounded-3xl border-dashed items-center justify-center">
                        {isAnalyzing && (
                            <View className="bg-black/60 p-6 rounded-3xl items-center border border-neonGreen/30">
                                <ActivityIndicator color={AppColors.neonGreen} size="large" />
                                <Text className="text-neonGreen font-bold mt-4">Analyzing Receipt...</Text>
                            </View>
                        )}
                    </View>
                    {!isAnalyzing && (
                        <Text className="text-white/70 mt-6 text-center font-medium">
                            Align the receipt within the frame{"\n"}to scan automatically
                        </Text>
                    )}
                </View>

                {!isAnalyzing && (
                    <View className="items-center mb-10">
                        <TouchableOpacity
                            onPress={takePicture}
                            className="w-20 h-20 rounded-full bg-white items-center justify-center border-4 border-neonGreen/50"
                        >
                            <View className="w-14 h-14 rounded-full bg-white border-2 border-gray-300" />
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );
}
