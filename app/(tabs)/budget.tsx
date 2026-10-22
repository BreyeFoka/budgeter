import { AppColors } from '@/constants/Colors';
import { useAppStore } from '@/store/useAppStore';
import { BudgetWithStatus } from '@/types/schema';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

function BudgetCard({ budget }: { budget: BudgetWithStatus }) {
    const currency = useAppStore((state) => state.userProfile.currency);
    const percentage = Math.min((budget.spent / budget.limit) * 100, 100);

    const getStatusColor = () => {
        if (budget.status === 'Over') return AppColors.danger;
        if (budget.status === 'Careful') return AppColors.warning;
        return AppColors.success;
    };

    return (
        <View className="bg-cardSurface p-5 rounded-3xl mb-4 border border-white/5">
            <View className="flex-row items-center mb-4">
                <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: `${budget.category?.color || '#374151'}20` }}
                >
                    <MaterialIcons
                        name={(budget.category?.icon as any) || 'category'}
                        size={20}
                        color={budget.category?.color || '#374151'}
                    />
                </View>
                <View className="flex-1">
                    <Text className="text-textPrimary font-bold text-base">{budget.category?.name}</Text>
                    <Text className="text-textSecondary text-xs">Monthly Limit: {currency} {budget.limit.toLocaleString()}</Text>
                </View>
                <View className="items-end">
                    <Text className={`font-bold text-sm ${budget.status === 'Over' ? 'text-danger' : 'text-textPrimary'}`}>
                        {Math.round(percentage)}%
                    </Text>
                </View>
            </View>

            <View className="h-2 bg-white/5 rounded-full mb-4 overflow-hidden">
                <View
                    className="h-full rounded-full"
                    style={{
                        width: `${percentage}%`,
                        backgroundColor: getStatusColor()
                    }}
                />
            </View>

            <View className="flex-row justify-between">
                <View>
                    <Text className="text-textMuted text-[10px] uppercase font-bold">Spent</Text>
                    <Text className="text-textPrimary text-sm font-semibold">{currency} {budget.spent.toLocaleString()}</Text>
                </View>
                <View className="items-end">
                    <Text className="text-textMuted text-[10px] uppercase font-bold">Remaining</Text>
                    <Text className={`text-sm font-semibold ${budget.remaining < 0 ? 'text-danger' : 'text-success'}`}>
                        {currency} {budget.remaining.toLocaleString()}
                    </Text>
                </View>
            </View>
        </View>
    );
}

export default function BudgetScreen() {
    const allBudgets = useAppStore((state) => state.getAllBudgetsWithStatus());
    const categories = useAppStore((state) => state.categories);
    const setBudget = useAppStore((state) => state.setBudget);

    // For demo/empty state, let's suggest creating budgets
    const expenseCategories = categories.filter(c => c.type === 'Expense');
    const categoriesWithoutBudget = expenseCategories.filter(
        c => !allBudgets.some(b => b.categoryId === c.id)
    );

    return (
        <ScrollView
            className="flex-1 bg-darkGreen"
            contentContainerStyle={{ padding: 20 }}
            showsVerticalScrollIndicator={false}
        >
            <View className="flex-row justify-between items-center mb-6">
                <View>
                    <Text className="text-textPrimary text-2xl font-bold">My Budgets</Text>
                    <Text className="text-textSecondary text-sm">Monthly spending limits</Text>
                </View>
            </View>

            {allBudgets.length === 0 ? (
                <View className="items-center justify-center py-10 bg-cardSurface rounded-3xl border border-dashed border-white/10">
                    <MaterialIcons name="track-changes" size={48} color={AppColors.textMuted} />
                    <Text className="text-textSecondary mt-4 text-center px-10">
                        You haven't set any budgets yet.{"\n"}Set limits to stay in control of your spending.
                    </Text>
                </View>
            ) : (
                allBudgets.map((budget) => (
                    <BudgetCard key={budget.categoryId} budget={budget} />
                ))
            )}

            {categoriesWithoutBudget.length > 0 && (
                <>
                    <Text className="text-textPrimary text-lg font-bold mt-8 mb-4">Suggested Budgets</Text>
                    <View className="flex-row flex-wrap">
                        {categoriesWithoutBudget.slice(0, 4).map((cat) => (
                            <Pressable
                                key={cat.id}
                                onPress={() => setBudget(cat.id, 5000)} // Default 5k for demo
                                className="bg-cardSurface px-4 py-3 rounded-2xl mr-2 mb-2 border border-white/5 active:bg-white/10"
                            >
                                <View className="flex-row items-center">
                                    <MaterialIcons name={cat.icon as any} size={16} color={cat.color} />
                                    <Text className="text-textPrimary ml-2 text-sm">{cat.name}</Text>
                                </View>
                            </Pressable>
                        ))}
                    </View>
                </>
            )}

            <View className="h-10" />
        </ScrollView>
    );
}
