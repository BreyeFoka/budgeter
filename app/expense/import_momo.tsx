import { AppColors } from '@/constants/Colors';
import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ImportMomoScreen() {
    const router = useRouter();
    const [smsText, setSmsText] = useState('');
    const [parsingResult, setParsingResult] = useState<{ amount: string, artist: string } | null>(null);

    const handlePaste = async () => {
        const text = await Clipboard.getStringAsync();
        setSmsText(text);
        parseSms(text);
    };

    const parseSms = (text: string) => {
        // Basic MoMo Regex example (Kenya MPESA/Ghana MoMo style)
        // Example: "Payment made for 250.00 to Jumia" or "KSh250.00 paid to..."
        const amountRegex = /(?:KES|KSh|GHS|Amount:?\s?|Paid\s?|for\s?)\s?([\d,]+\.?\d{0,2})/i;
        const merchantRegex = /(?:to|at|paid\sto)\s?([A-Z\s]+)(?:on|at|\d)/i;

        const amountMatch = text.match(amountRegex);
        const merchantMatch = text.match(merchantRegex);

        if (amountMatch) {
            setParsingResult({
                amount: amountMatch[1].replace(',', ''),
                artist: merchantMatch ? merchantMatch[1].trim() : 'Unknown Merchant'
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-darkGreen">
            <Stack.Screen options={{ title: 'Import from MoMo', headerTintColor: 'white', headerStyle: { backgroundColor: AppColors.darkGreen } }} />

            <ScrollView className="p-6">
                <View className="mb-8">
                    <Text className="text-textPrimary text-xl font-bold mb-2">Paster MoMo SMS</Text>
                    <Text className="text-textSecondary text-sm">
                        Copy the payment notification from your SMS and paste it below.
                        We'll automatically extract the details.
                    </Text>
                </View>

                <View className="bg-cardSurface rounded-3xl p-6 border border-white/5 mb-6">
                    <TextInput
                        multiline
                        numberOfLines={6}
                        placeholder="Paste your SMS here..."
                        placeholderTextColor={AppColors.textMuted}
                        className="text-textPrimary text-base min-h-[150px]"
                        style={{ textAlignVertical: 'top' }}
                        value={smsText}
                        onChangeText={(t) => {
                            setSmsText(t);
                            if (t.length > 10) parseSms(t);
                        }}
                    />

                    <TouchableOpacity
                        onPress={handlePaste}
                        className="flex-row items-center justify-center bg-white/5 py-4 rounded-2xl mt-4"
                    >
                        <MaterialIcons name="content-paste" size={20} color={AppColors.neonGreen} />
                        <Text className="text-neonGreen font-bold ml-2">Paste from Clipboard</Text>
                    </TouchableOpacity>
                </View>

                {parsingResult && (
                    <View className="bg-neonGreen/10 border border-neonGreen/30 rounded-3xl p-6 mb-8">
                        <Text className="text-neonGreen text-xs font-bold uppercase mb-4">Detected Transaction</Text>

                        <View className="flex-row justify-between items-center mb-6">
                            <View>
                                <Text className="text-textSecondary text-xs">Merchant</Text>
                                <Text className="text-textPrimary text-xl font-bold">{parsingResult.artist}</Text>
                            </View>
                            <View className="items-end">
                                <Text className="text-textSecondary text-xs">Amount</Text>
                                <Text className="text-neonGreen text-2xl font-black">{parsingResult.amount}</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={() => router.replace({ pathname: '/expense/add', params: { amount: parsingResult.amount, payee: parsingResult.artist } })}
                            className="bg-neonGreen py-4 rounded-2xl flex-row items-center justify-center"
                        >
                            <Text className="text-black font-bold mr-2">Confirm & Continue</Text>
                            <MaterialIcons name="arrow-forward" size={20} color="black" />
                        </TouchableOpacity>
                    </View>
                )}

                <View className="items-center opacity-30 mt-10">
                    <MaterialIcons name="security" size={48} color={AppColors.textMuted} />
                    <Text className="text-textMuted text-xs text-center mt-4">
                        No data leaves your device.{"\n"}Parsing is done locally via Regex.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
