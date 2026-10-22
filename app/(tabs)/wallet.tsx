import { AppColors } from '@/constants/Colors';
import { useAppStore } from '@/store/useAppStore';
import { Transaction } from '@/types/schema';
import { MaterialIcons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { format, isSameDay } from 'date-fns';
import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
                    {category?.name || 'Uncategorized'}
                </Text>
            </View>

            <View className="items-end">
                <Text
                    className={`font-bold text-base ${item.type === 'Income' ? 'text-success' : 'text-textPrimary'}`}
                >
                    {item.type === 'Income' ? '+' : '-'} {currency} {item.amount.toLocaleString()}
                </Text>
                <Text className="text-textMuted text-[10px]">
                    {format(new Date(item.date), 'hh:mm a')}
                </Text>
            </View>
        </Pressable>
    );
}

export default function WalletScreen() {
    const transactions = useAppStore((state) => state.transactions);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState<'All' | 'Expense' | 'Income'>('All');

    const filteredTransactions = useMemo(() => {
        return transactions
            .filter((txn) => {
                const matchesSearch = txn.payee.toLowerCase().includes(search.toLowerCase());
                const matchesType = filterType === 'All' || txn.type === filterType;
                return matchesSearch && matchesType;
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions, search, filterType]);

    // Group by date
    const sections = useMemo(() => {
        const groups: { date: string; data: Transaction[] }[] = [];
        filteredTransactions.forEach((txn) => {
            const dateStr = format(new Date(txn.date), 'yyyy-MM-dd');
            const group = groups.find((g) => g.date === dateStr);
            if (group) {
                group.data.push(txn);
            } else {
                groups.push({ date: dateStr, data: [txn] });
            }
        });
        return groups;
    }, [filteredTransactions]);

    // Flatten for FlashList
    const data = useMemo(() => {
        const list: (string | Transaction)[] = [];
        sections.forEach((section) => {
            list.push(section.date);
            section.data.forEach((txn) => list.push(txn));
        });
        return list;
    }, [sections]);

    return (
        <View className="flex-1 bg-darkGreen">
            <View className="p-4 pt-2">
                {/* Search */}
                <View className="bg-cardSurface rounded-2xl p-4 flex-row items-center mb-4">
                    <MaterialIcons name="search" size={20} color={AppColors.textMuted} />
                    <TextInput
                        placeholder="Search transactions..."
                        placeholderTextColor={AppColors.textMuted}
                        className="flex-1 ml-3 text-textPrimary text-base"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>

                {/* Filters */}
                <View className="flex-row gap-2 mb-4">
                    {['All', 'Expense', 'Income'].map((t) => (
                        <Pressable
                            key={t}
                            onPress={() => setFilterType(t as any)}
                            className={`px-4 py-2 rounded-full border ${filterType === t ? 'border-neonGreen bg-neonGreen/10' : 'border-white/10 bg-cardSurface'}`}
                        >
                            <Text className={`font-semibold ${filterType === t ? 'text-neonGreen' : 'text-textSecondary'}`}>
                                {t}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            </View>

            <FlashList
                data={data}
                renderItem={({ item }) => {
                    if (typeof item === 'string') {
                        const date = new Date(item);
                        const isToday = isSameDay(date, new Date());
                        return (
                            <View className="px-4 py-2 mt-2">
                                <Text className="text-textSecondary text-xs font-bold uppercase tracking-widest">
                                    {isToday ? 'Today' : format(date, 'MMMM dd, yyyy')}
                                </Text>
                            </View>
                        );
                    }
                    return (
                        <View className="px-4">
                            <TransactionItem item={item} />
                        </View>
                    );
                }}
                estimatedItemSize={80}
                getItemType={(item) => (typeof item === 'string' ? 'header' : 'row')}
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </View>
    );
}
