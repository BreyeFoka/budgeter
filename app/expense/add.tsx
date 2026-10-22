import { AppColors } from '@/constants/Colors';
import { useAppStore } from '@/store/useAppStore';
import { TransactionType } from '@/types/schema';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

function NumpadButton({ label, onPress, icon, isDouble }: { label?: string; icon?: string; onPress: () => void; isDouble?: boolean }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            className={`${isDouble ? 'flex-[2]' : 'flex-1'} h-16 items-center justify-center m-1 rounded-2xl bg-white/5 active:bg-white/10`}
        >
            {icon ? (
                <MaterialIcons name={icon as any} size={24} color={AppColors.textPrimary} />
            ) : (
                <Text className="text-textPrimary text-2xl font-semibold">{label}</Text>
            )}
        </TouchableOpacity>
    );
}

export default function AddExpenseScreen() {
    const router = useRouter();
    const addTransaction = useAppStore((state) => state.addTransaction);
    const categories = useAppStore((state) => state.categories);

    const [type, setType] = useState<TransactionType>('Expense');
    const [amount, setAmount] = useState('0');
    const [payee, setPayee] = useState('');
    const [note, setNote] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState('');

    const filteredCategories = categories.filter(c => c.type === type);

    const handleNumpadPress = (val: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setAmount(prev => {
            if (prev === '0' && val !== '.') return val;
            if (val === '.' && prev.includes('.')) return prev;
            return prev + val;
        });
    };

    const handleBackspace = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setAmount(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    };

    const handleSave = () => {
        if (parseFloat(amount) <= 0) return;
        if (!selectedCategoryId) return;

        addTransaction({
            amount: parseFloat(amount),
            type,
            categoryId: selectedCategoryId,
            payee: payee || (type === 'Income' ? 'General Income' : 'General Expense'),
            note,
            date: new Date().toISOString(),
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.back();
    };

    return (
        <SafeAreaView className="flex-1 bg-darkGreen">
            <Stack.Screen options={{
                title: `Add ${type}`,
                headerStyle: { backgroundColor: AppColors.darkGreen },
                headerTintColor: AppColors.textPrimary,
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()}>
                        <MaterialIcons name="close" size={24} color={AppColors.textMuted} />
                    </TouchableOpacity>
                ),
            }} />

            <View className="p-6 pb-2">
                {/* Type Selector */}
                <View className="flex-row bg-cardSurface p-1 rounded-2xl mb-6">
                    {(['Expense', 'Income'] as TransactionType[]).map((t) => (
                        <TouchableOpacity
                            key={t}
                            onPress={() => {
                                setType(t);
                                setSelectedCategoryId('');
                            }}
                            className={`flex-1 flex-row items-center justify-center py-3 rounded-xl ${type === t ? (t === 'Expense' ? 'bg-danger' : 'bg-success') : ''}`}
                        >
                            <MaterialIcons
                                name={t === 'Expense' ? 'call-made' : 'call-received'}
                                size={18}
                                color={type === t ? 'white' : AppColors.textSecondary}
                            />
                            <Text className={`ml-2 font-bold ${type === t ? 'text-white' : 'text-textSecondary'}`}>
                                {t}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Amount Display */}
                <View className="items-center mb-6">
                    <Text className="text-textSecondary text-sm mb-1">Amount</Text>
                    <Text className={`text-5xl font-bold ${type === 'Income' ? 'text-success' : 'text-neonGreen'}`}>
                        {amount}
                    </Text>
                </View>

                {/* Category Selector */}
                <Text className="text-textSecondary text-xs font-bold uppercase mb-3 ml-1">Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6 -mx-6 px-6">
                    <View className="flex-row">
                        {filteredCategories.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                onPress={() => setSelectedCategoryId(cat.id)}
                                className={`items-center mr-4 p-3 rounded-2xl border-2 ${selectedCategoryId === cat.id ? 'border-neonGreen bg-white/5' : 'border-transparent bg-cardSurface'}`}
                            >
                                <View
                                    className="w-10 h-10 rounded-full items-center justify-center mb-2"
                                    style={{ backgroundColor: `${cat.color}20` }}
                                >
                                    <MaterialIcons name={cat.icon as any} size={20} color={cat.color} />
                                </View>
                                <Text className={`text-[10px] font-bold ${selectedCategoryId === cat.id ? 'text-neonGreen' : 'text-textSecondary'}`}>
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>

                {/* Payee Input */}
                <View className="bg-cardSurface rounded-2xl p-4 mb-4 flex-row items-center">
                    <MaterialIcons name="store" size={20} color={AppColors.textMuted} />
                    <TextInput
                        placeholder="What for? (e.g. Uber, Rent, Salary)"
                        placeholderTextColor={AppColors.textMuted}
                        className="flex-1 ml-3 text-textPrimary text-base"
                        value={payee}
                        onChangeText={setPayee}
                    />
                </View>
            </View>

            {/* Numpad & Save Button (Anchored to bottom) */}
            <View className="mt-auto bg-cardSurface p-4 rounded-t-[32px]">
                <View className="flex-row">
                    <View className="flex-[3]">
                        <View className="flex-row">
                            <NumpadButton label="1" onPress={() => handleNumpadPress('1')} />
                            <NumpadButton label="2" onPress={() => handleNumpadPress('2')} />
                            <NumpadButton label="3" onPress={() => handleNumpadPress('3')} />
                        </View>
                        <View className="flex-row">
                            <NumpadButton label="4" onPress={() => handleNumpadPress('4')} />
                            <NumpadButton label="5" onPress={() => handleNumpadPress('5')} />
                            <NumpadButton label="6" onPress={() => handleNumpadPress('6')} />
                        </View>
                        <View className="flex-row">
                            <NumpadButton label="7" onPress={() => handleNumpadPress('7')} />
                            <NumpadButton label="8" onPress={() => handleNumpadPress('8')} />
                            <NumpadButton label="9" onPress={() => handleNumpadPress('9')} />
                        </View>
                        <View className="flex-row">
                            <NumpadButton label="." onPress={() => handleNumpadPress('.')} />
                            <NumpadButton label="0" onPress={() => handleNumpadPress('0')} />
                            <NumpadButton icon="backspace" onPress={handleBackspace} />
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={parseFloat(amount) <= 0 || !selectedCategoryId}
                        className={`flex-1 m-1 mb-2 mt-2 rounded-2xl items-center justify-center ${parseFloat(amount) > 0 && selectedCategoryId ? 'bg-neonGreen' : 'bg-gray-700 opacity-50'}`}
                    >
                        <MaterialIcons name="check" size={32} color="black" />
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}
