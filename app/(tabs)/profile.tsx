import { AppColors } from '@/constants/Colors';
import { StorageService } from '@/services/StorageService';
import { useAppStore } from '@/store/useAppStore';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Alert, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';

function StatItem({ label, value, icon, color }: { label: string, value: string, icon: string, color: string }) {
    return (
        <View className="flex-1 bg-cardSurface p-4 rounded-3xl items-center border border-white/5">
            <View
                className="w-10 h-10 rounded-full items-center justify-center mb-2"
                style={{ backgroundColor: `${color}20` }}
            >
                <MaterialIcons name={icon as any} size={20} color={color} />
            </View>
            <Text className="text-textSecondary text-[10px] uppercase font-bold text-center">{label}</Text>
            <Text className="text-textPrimary text-base font-bold mt-1">{value}</Text>
        </View>
    );
}

export default function ProfileScreen() {
    const userProfile = useAppStore((state) => state.userProfile);
    const transactions = useAppStore((state) => state.transactions);
    const resetStore = useAppStore((state) => state.resetStore);
    const currency = userProfile.currency;

    const totalTransactions = transactions.length;
    const totalSpent = transactions
        .filter(t => t.type === 'Expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const handleExport = async () => {
        try {
            const data = StorageService.exportAll();
            const jsonString = JSON.stringify(data, null, 2);
            await Share.share({
                message: jsonString,
                title: 'Budgeter Backup',
            });
        } catch (error) {
            Alert.alert('Export Failed', 'An error occurred while exporting your data.');
        }
    };

    const handleReset = () => {
        Alert.alert(
            'Reset All Data',
            'This will permanently delete all your transactions, budgets, and settings. This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', style: 'destructive', onPress: resetStore },
            ]
        );
    };

    return (
        <ScrollView
            className="flex-1 bg-darkGreen"
            contentContainerStyle={{ padding: 20 }}
        >
            {/* Profile Header */}
            <View className="items-center mb-8">
                <View className="w-24 h-24 rounded-full bg-neonGreen/10 border-2 border-neonGreen/30 items-center justify-center mb-4">
                    <MaterialIcons name="person" size={48} color={AppColors.neonGreen} />
                </View>
                <Text className="text-textPrimary text-2xl font-bold">{userProfile.name || 'Budgeter User'}</Text>
                <Text className="text-textSecondary text-sm">{userProfile.email || 'Free Plan'}</Text>
            </View>

            {/* Quick Stats */}
            <View className="flex-row gap-4 mb-8">
                <StatItem
                    label="Transactions"
                    value={totalTransactions.toString()}
                    icon="receipt"
                    color={AppColors.neonGreen}
                />
                <StatItem
                    label="Avg. Spending"
                    value={`${currency} ${totalTransactions > 0 ? Math.round(totalSpent / totalTransactions).toLocaleString() : 0}`}
                    icon="show-chart"
                    color="#3B82F6"
                />
            </View>

            {/* Settings Sections */}
            <View className="bg-cardSurface rounded-3xl border border-white/5 overflow-hidden mb-6">
                <TouchableOpacity className="flex-row items-center p-4 border-b border-white/5 active:bg-white/5">
                    <MaterialIcons name="notifications" size={24} color={AppColors.textMuted} />
                    <Text className="flex-1 ml-4 text-textPrimary text-base">Notifications</Text>
                    <MaterialIcons name="chevron-right" size={24} color={AppColors.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity className="flex-row items-center p-4 border-b border-white/5 active:bg-white/5">
                    <MaterialIcons name="language" size={24} color={AppColors.textMuted} />
                    <Text className="flex-1 ml-4 text-textPrimary text-base">Currency ({currency})</Text>
                    <MaterialIcons name="chevron-right" size={24} color={AppColors.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleExport}
                    className="flex-row items-center p-4 active:bg-white/5"
                >
                    <MaterialIcons name="backup" size={24} color={AppColors.textMuted} />
                    <Text className="flex-1 ml-4 text-textPrimary text-base">Export Data (JSON)</Text>
                    <MaterialIcons name="file-download" size={24} color={AppColors.neonGreen} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                onPress={handleReset}
                className="bg-danger/10 p-5 rounded-2xl flex-row items-center justify-center border border-danger/20"
            >
                <MaterialIcons name="delete-forever" size={20} color={AppColors.danger} />
                <Text className="text-danger font-bold ml-2">Reset All Data</Text>
            </TouchableOpacity>

            <Text className="text-textMuted text-[10px] text-center mt-10">
                Budgeter Rebuild v1.0.0 (React Native/Expo)
            </Text>
        </ScrollView>
    );
}
