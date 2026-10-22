// Core Data Types for Expense Tracker

export type TransactionType = 'Expense' | 'Income';

export interface Category {
    id: string;
    name: string;
    icon: string;       // Material Icon name string
    color: string;      // Hex code
    type: TransactionType;
    isDefault: boolean;
}

export interface Transaction {
    id: string;
    amount: number;
    categoryId: string;
    payee: string;      // Merchant/Title
    note?: string;
    date: string;       // ISO String
    type: TransactionType;
    tags?: string[];
}

export interface Budget {
    categoryId: string;
    limit: number;
    period: 'month';    // Currently only monthly supported
}

export interface UserProfile {
    name: string;
    email: string;
    currency: string;
    onboardingCompleted: boolean;
}

// Budget Status Calculation
export type BudgetStatus = 'Safe' | 'Careful' | 'Over';

export interface BudgetWithStatus extends Budget {
    spent: number;
    remaining: number;
    status: BudgetStatus;
    category?: Category;
}
