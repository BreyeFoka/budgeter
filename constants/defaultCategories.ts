import { Category } from '@/types/schema';
import { CategoryColors } from './Colors';

// Default categories matching Flutter app
export const defaultExpenseCategories: Category[] = [
    {
        id: 'exp_food',
        name: 'Food & Dining',
        icon: 'restaurant',
        color: CategoryColors[0],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_transport',
        name: 'Transport',
        icon: 'directions-car',
        color: CategoryColors[1],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_shopping',
        name: 'Shopping',
        icon: 'shopping-bag',
        color: CategoryColors[2],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_entertainment',
        name: 'Entertainment',
        icon: 'movie',
        color: CategoryColors[3],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_bills',
        name: 'Bills & Utilities',
        icon: 'receipt',
        color: CategoryColors[4],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_health',
        name: 'Health',
        icon: 'local-hospital',
        color: CategoryColors[5],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_education',
        name: 'Education',
        icon: 'school',
        color: CategoryColors[6],
        type: 'Expense',
        isDefault: true,
    },
    {
        id: 'exp_other',
        name: 'Other',
        icon: 'category',
        color: CategoryColors[7],
        type: 'Expense',
        isDefault: true,
    },
];

export const defaultIncomeCategories: Category[] = [
    {
        id: 'inc_salary',
        name: 'Salary',
        icon: 'attach-money',
        color: '#10B981',
        type: 'Income',
        isDefault: true,
    },
    {
        id: 'inc_freelance',
        name: 'Freelance',
        icon: 'work',
        color: '#3B82F6',
        type: 'Income',
        isDefault: true,
    },
    {
        id: 'inc_investment',
        name: 'Investment',
        icon: 'trending-up',
        color: '#8B5CF6',
        type: 'Income',
        isDefault: true,
    },
    {
        id: 'inc_other',
        name: 'Other Income',
        icon: 'account-balance-wallet',
        color: '#14B8A6',
        type: 'Income',
        isDefault: true,
    },
];

export const defaultCategories: Category[] = [
    ...defaultExpenseCategories,
    ...defaultIncomeCategories,
];
