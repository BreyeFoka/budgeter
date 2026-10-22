import { AppColors } from '@/constants/Colors';
import { useAppStore } from '@/store/useAppStore';
import { MaterialIcons } from '@expo/vector-icons';
import { eachDayOfInterval, endOfWeek, format, isSameDay, startOfWeek } from 'date-fns';
import React, { useMemo, useState } from 'react';
import { Dimensions, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-gifted-charts';

const screenWidth = Dimensions.get('window').width;

export default function InsightsScreen() {
    const transactions = useAppStore((state) => state.transactions);
    const categories = useAppStore((state) => state.categories);
    const currency = useAppStore((state) => state.userProfile.currency);

    const [period, setPeriod] = useState<'Week' | 'Month'>('Week');

    const weeklyData = useMemo(() => {
        const today = new Date();
        const start = startOfWeek(today);
        const end = endOfWeek(today);
        const days = eachDayOfInterval({ start, end });

        return days.map(day => {
            const amount = transactions
                .filter(t => t.type === 'Expense' && isSameDay(new Date(t.date), day))
                .reduce((sum, t) => sum + t.amount, 0);

            return {
                value: amount,
                label: format(day, 'E')[0], // M, T, W...
                frontColor: amount > 0 ? AppColors.neonGreen : AppColors.gray700,
            };
        });
    }, [transactions]);

    const categorySpending = useMemo(() => {
        const spending: Record<string, number> = {};
        transactions
            .filter(t => t.type === 'Expense')
            .forEach(t => {
                spending[t.categoryId] = (spending[t.categoryId] || 0) + t.amount;
            });

        return Object.entries(spending)
            .map(([catId, amount]) => {
                const cat = categories.find(c => c.id === catId);
                return {
                    value: amount,
                    color: cat?.color || AppColors.gray500,
                    text: cat?.name || 'Unknown',
                    focused: true,
                };
            })
            .sort((a, b) => b.value - a.value);
    }, [transactions, categories]);

    const totalSpent = useMemo(() => {
        return transactions
            .filter(t => t.type === 'Expense')
            .reduce((sum, t) => sum + t.amount, 0);
    }, [transactions]);

    return (
        <ScrollView
            className="flex-1 bg-darkGreen"
            contentContainerStyle={{ padding: 20 }}
            showsVerticalScrollIndicator={false}
        >
            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-textPrimary text-2xl font-bold">Insights</Text>
                    <Text className="text-textSecondary text-sm">Your spending patterns</Text>
                </View>
                <TouchableOpacity className="bg-cardSurface p-2 rounded-xl border border-white/5">
                    <MaterialIcons name="filter-list" size={24} color={AppColors.neonGreen} />
                </TouchableOpacity>
            </View>

            {/* Summary Card */}
            <View className="bg-cardSurface p-6 rounded-3xl mb-6 border border-white/5 items-center">
                <Text className="text-textSecondary text-sm mb-1">Total Spending</Text>
                <Text className="text-textPrimary text-3xl font-bold">
                    {currency} {totalSpent.toLocaleString()}
                </Text>
            </View>

            {/* Weekly Bar Chart */}
            <View className="bg-cardSurface p-5 rounded-3xl mb-6 border border-white/5">
                <Text className="text-textPrimary font-bold text-lg mb-6">Weekly Activity</Text>
                <BarChart
                    data={weeklyData}
                    barWidth={22}
                    noOfSections={3}
                    barBorderRadius={4}
                    frontColor={AppColors.neonGreen}
                    yAxisThickness={0}
                    xAxisThickness={0}
                    hideRules
                    yAxisTextStyle={{ color: AppColors.textMuted, fontSize: 10 }}
                    xAxisLabelTextStyle={{ color: AppColors.textSecondary, fontSize: 10 }}
                    height={150}
                    width={screenWidth - 90}
                    isAnimated
                />
            </View>

            {/* Category Pie Chart */}
            <View className="bg-cardSurface p-5 rounded-3xl mb-6 border border-white/5">
                <Text className="text-textPrimary font-bold text-lg mb-6">By Category</Text>
                <View className="items-center mb-6">
                    <PieChart
                        data={categorySpending}
                        donut
                        sectionAutoFocus
                        radius={80}
                        innerRadius={60}
                        innerCircleColor={AppColors.cardSurface}
                        centerLabelComponent={() => (
                            <View className="items-center">
                                <Text className="text-textPrimary font-bold">{Math.round(categorySpending.length)}</Text>
                                <Text className="text-textMuted text-[10px]">Cats</Text>
                            </View>
                        )}
                    />
                </View>

                {/* Legend */}
                {categorySpending.slice(0, 4).map((item, index) => (
                    <View key={index} className="flex-row items-center justify-between mb-3">
                        <View className="flex-row items-center">
                            <View className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: item.color }} />
                            <Text className="text-textSecondary text-sm">{item.text}</Text>
                        </View>
                        <Text className="text-textPrimary font-semibold text-sm">
                            {currency} {item.value.toLocaleString()}
                        </Text>
                    </View>
                ))}
            </View>

            <View className="h-10" />
        </ScrollView>
    );
}
