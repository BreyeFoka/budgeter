import { defaultCategories } from '@/constants/defaultCategories';
import { StorageService } from '@/services/StorageService';
import { Budget, BudgetStatus, BudgetWithStatus, Category, Transaction, UserProfile } from '@/types/schema';
import { create } from 'zustand';

// Storage Keys
const STORAGE_KEYS = {
    TRANSACTIONS: 'transactions',
    CATEGORIES: 'categories',
    BUDGETS: 'budgets',
    USER_PROFILE: 'user_profile',
};

interface AppState {
    // State
    transactions: Transaction[];
    categories: Category[];
    budgets: Budget[];
    userProfile: UserProfile;

    // Transaction Actions
    addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
    deleteTransaction: (id: string) => void;

    // Category Actions
    addCategory: (category: Omit<Category, 'id'>) => void;
    updateCategory: (id: string, category: Partial<Category>) => void;
    deleteCategory: (id: string) => void;

    // Budget Actions
    setBudget: (categoryId: string, limit: number) => void;
    deleteBudget: (categoryId: string) => void;

    // User Profile Actions
    updateProfile: (profile: Partial<UserProfile>) => void;

    // Computed Selectors
    getTransactionsByCategory: (categoryId: string) => Transaction[];
    getTransactionsByDateRange: (startDate: string, endDate: string) => Transaction[];
    getTotalIncome: () => number;
    getTotalExpense: () => number;
    getBalance: () => number;
    getBudgetStatus: (categoryId: string) => BudgetWithStatus | undefined;
    getAllBudgetsWithStatus: () => BudgetWithStatus[];

    // Utility
    initializeStore: () => void;
    resetStore: () => void;
}

const getDefaultProfile = (): UserProfile => ({
    name: '',
    email: '',
    currency: 'KES',
    onboardingCompleted: false,
});

export const useAppStore = create<AppState>((set, get) => ({
    // Initial State
    transactions: [],
    categories: defaultCategories,
    budgets: [],
    userProfile: getDefaultProfile(),

    // Transaction Actions
    addTransaction: (transaction) => {
        const newTransaction: Transaction = {
            ...transaction,
            id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };

        set((state) => {
            const updated = [...state.transactions, newTransaction];
            StorageService.setObject(STORAGE_KEYS.TRANSACTIONS, updated);
            return { transactions: updated };
        });
    },

    updateTransaction: (id, updates) => {
        set((state) => {
            const updated = state.transactions.map((txn) =>
                txn.id === id ? { ...txn, ...updates } : txn
            );
            StorageService.setObject(STORAGE_KEYS.TRANSACTIONS, updated);
            return { transactions: updated };
        });
    },

    deleteTransaction: (id) => {
        set((state) => {
            const updated = state.transactions.filter((txn) => txn.id !== id);
            StorageService.setObject(STORAGE_KEYS.TRANSACTIONS, updated);
            return { transactions: updated };
        });
    },

    // Category Actions
    addCategory: (category) => {
        const newCategory: Category = {
            ...category,
            id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            isDefault: false,
        };

        set((state) => {
            const updated = [...state.categories, newCategory];
            StorageService.setObject(STORAGE_KEYS.CATEGORIES, updated);
            return { categories: updated };
        });
    },

    updateCategory: (id, updates) => {
        set((state) => {
            const updated = state.categories.map((cat) =>
                cat.id === id ? { ...cat, ...updates } : cat
            );
            StorageService.setObject(STORAGE_KEYS.CATEGORIES, updated);
            return { categories: updated };
        });
    },

    deleteCategory: (id) => {
        set((state) => {
            // Can't delete default categories
            const category = state.categories.find((cat) => cat.id === id);
            if (category?.isDefault) return state;

            const updated = state.categories.filter((cat) => cat.id !== id);
            StorageService.setObject(STORAGE_KEYS.CATEGORIES, updated);
            return { categories: updated };
        });
    },

    // Budget Actions
    setBudget: (categoryId, limit) => {
        set((state) => {
            const existing = state.budgets.find((b) => b.categoryId === categoryId);
            let updated: Budget[];

            if (existing) {
                updated = state.budgets.map((b) =>
                    b.categoryId === categoryId ? { ...b, limit } : b
                );
            } else {
                updated = [...state.budgets, { categoryId, limit, period: 'month' }];
            }

            StorageService.setObject(STORAGE_KEYS.BUDGETS, updated);
            return { budgets: updated };
        });
    },

    deleteBudget: (categoryId) => {
        set((state) => {
            const updated = state.budgets.filter((b) => b.categoryId !== categoryId);
            StorageService.setObject(STORAGE_KEYS.BUDGETS, updated);
            return { budgets: updated };
        });
    },

    // User Profile Actions
    updateProfile: (profile) => {
        set((state) => {
            const updated = { ...state.userProfile, ...profile };
            StorageService.setObject(STORAGE_KEYS.USER_PROFILE, updated);
            return { userProfile: updated };
        });
    },

    // Selectors
    getTransactionsByCategory: (categoryId) => {
        return get().transactions.filter((txn) => txn.categoryId === categoryId);
    },

    getTransactionsByDateRange: (startDate, endDate) => {
        return get().transactions.filter((txn) => {
            const txnDate = new Date(txn.date);
            return txnDate >= new Date(startDate) && txnDate <= new Date(endDate);
        });
    },

    getTotalIncome: () => {
        return get().transactions
            .filter((txn) => txn.type === 'Income')
            .reduce((sum, txn) => sum + txn.amount, 0);
    },

    getTotalExpense: () => {
        return get().transactions
            .filter((txn) => txn.type === 'Expense')
            .reduce((sum, txn) => sum + txn.amount, 0);
    },

    getBalance: () => {
        return get().getTotalIncome() - get().getTotalExpense();
    },

    getBudgetStatus: (categoryId) => {
        const state = get();
        const budget = state.budgets.find((b) => b.categoryId === categoryId);
        if (!budget) return undefined;

        const category = state.categories.find((c) => c.id === categoryId);
        const spent = state.transactions
            .filter((txn) => txn.categoryId === categoryId && txn.type === 'Expense')
            .reduce((sum, txn) => sum + txn.amount, 0);

        const remaining = budget.limit - spent;
        const percentage = (spent / budget.limit) * 100;

        let status: BudgetStatus = 'Safe';
        if (percentage >= 100) status = 'Over';
        else if (percentage >= 80) status = 'Careful';

        return {
            ...budget,
            spent,
            remaining,
            status,
            category,
        };
    },

    getAllBudgetsWithStatus: () => {
        const state = get();
        return state.budgets
            .map((budget) => state.getBudgetStatus(budget.categoryId))
            .filter((b): b is BudgetWithStatus => b !== undefined);
    },

    // Utility
    initializeStore: () => {
        const transactions = StorageService.getObject<Transaction[]>(STORAGE_KEYS.TRANSACTIONS);
        const categories = StorageService.getObject<Category[]>(STORAGE_KEYS.CATEGORIES);
        const budgets = StorageService.getObject<Budget[]>(STORAGE_KEYS.BUDGETS);
        const userProfile = StorageService.getObject<UserProfile>(STORAGE_KEYS.USER_PROFILE);

        set({
            transactions: transactions ?? [],
            categories: categories ?? defaultCategories,
            budgets: budgets ?? [],
            userProfile: userProfile ?? getDefaultProfile(),
        });
    },

    resetStore: () => {
        StorageService.clear();
        set({
            transactions: [],
            categories: defaultCategories,
            budgets: [],
            userProfile: getDefaultProfile(),
        });
    },
}));
