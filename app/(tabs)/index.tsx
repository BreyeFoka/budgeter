import { AppColors } from '@/constants/Colors';
import { useAppStore } from '@/store/useAppStore';
import { Transaction } from '@/types/schema';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Link } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

function BalanceCard() {
  const getBalance = useAppStore((state) => state.getBalance);
  const getTotalIncome = useAppStore((state) => state.getTotalIncome);
  const getTotalExpense = useAppStore((state) => state.getTotalExpense);
  const currency = useAppStore((state) => state.userProfile.currency);

  const balance = getBalance();
  const income = getTotalIncome();
  const expense = getTotalExpense();

  return (
    <View className="bg-cardSurface p-6 rounded-3xl mb-6 shadow-lg shadow-black/20 border border-white/5">
      <View className="mb-6">
        <Text className="text-textSecondary text-sm mb-1">Total Balance</Text>
        <Text className="text-textPrimary text-4xl font-bold">
          {currency} {balance.toLocaleString()}
        </Text>
      </View>

      <View className="flex-row justify-between items-center gap-4">
        <View className="flex-1 bg-white/5 p-4 rounded-2xl">
          <View className="flex-row items-center mb-1">
            <MaterialIcons name="arrow-downward" size={16} color={AppColors.success} />
            <Text className="text-textSecondary text-xs ml-1">Income</Text>
          </View>
          <Text className="text-success text-lg font-bold">
            +{income.toLocaleString()}
          </Text>
        </View>

        <View className="flex-1 bg-white/5 p-4 rounded-2xl">
          <View className="flex-row items-center mb-1">
            <MaterialIcons name="arrow-upward" size={16} color={AppColors.danger} />
            <Text className="text-textSecondary text-xs ml-1">Expense</Text>
          </View>
          <Text className="text-danger text-lg font-bold">
            -{expense.toLocaleString()}
          </Text>
        </View>
      </View>
    </View>
  );
}

function TransactionItem({ item }: { item: Transaction }) {
  const categories = useAppStore((state) => state.categories);
  const category = categories.find((c) => c.id === item.categoryId);
  const currency = useAppStore((state) => state.userProfile.currency);

  return (
    <Pressable className="flex-row items-center bg-cardSurface p-4 rounded-2xl mb-3 border border-white/5 active:bg-white/10">
      <View
        className="w-12 h-12 rounded-full items-center justify-center mr-4"
        style={{ backgroundColor: `${category?.color || AppColors.gray600}20` }}
      >
        <MaterialIcons
          name={(category?.icon as any) || 'category'}
          size={24}
          color={category?.color || AppColors.gray600}
        />
      </View>

      <View className="flex-1">
        <Text className="text-textPrimary font-semibold text-base" numberOfLines={1}>
          {item.payee}
        </Text>
        <Text className="text-textSecondary text-xs">
          {category?.name || 'Uncategorized'} • {format(new Date(item.date), 'MMM dd, yyyy')}
        </Text>
      </View>

      <View className="items-end">
        <Text
          className={`font-bold text-base ${item.type === 'Income' ? 'text-success' : 'text-textPrimary'}`}
        >
          {item.type === 'Income' ? '+' : '-'} {currency} {item.amount.toLocaleString()}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const transactions = useAppStore((state) => state.transactions);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  return (
    <ScrollView
      className="flex-1 bg-darkGreen"
      contentContainerStyle={{ padding: 20, paddingTop: 10 }}
      showsVerticalScrollIndicator={false}
    >
      <BalanceCard />

      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-textPrimary text-xl font-bold">Recent Transactions</Text>
        <Link href="/wallet" asChild>
          <Pressable>
            <Text className="text-neonGreen font-medium">See All</Text>
          </Pressable>
        </Link>
      </View>

      {recentTransactions.length === 0 ? (
        <View className="items-center justify-center py-10 opacity-50">
          <MaterialIcons name="receipt-long" size={64} color={AppColors.textSecondary} />
          <Text className="text-textSecondary mt-4 text-center">
            No transactions yet.{"\n"}Start adding your expenses!
          </Text>
        </View>
      ) : (
        recentTransactions.map((item) => (
          <TransactionItem key={item.id} item={item} />
        ))
      )}

      <View className="h-10" />
    </ScrollView>
  );
}
