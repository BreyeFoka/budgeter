// Theme Colors matching Flutter App

export const AppColors = {
  // Primary Colors (Matching Flutter theme)
  darkGreen: '#0A1F0D',      // Background
  neonGreen: '#CCFF00',      // Primary/Accent
  cardSurface: '#152918',    // Card backgrounds

  // Text Colors
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textMuted: '#6B7280',

  // Status Colors
  success: '#10B981',        // Income
  danger: '#EF4444',         // Expense
  warning: '#F59E0B',        // Budget warning

  // Neutral Colors
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Additional
  border: '#1F2937',
  overlay: 'rgba(0, 0, 0, 0.5)',
} as const;

// Default Category Colors
export const CategoryColors = [
  '#EF4444', // Red
  '#F59E0B', // Orange
  '#10B981', // Green
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange-Red
] as const;

// Export default theme structure for Expo template compatibility
export default {
  light: {
    text: AppColors.gray900,
    background: AppColors.gray50,
    tint: AppColors.darkGreen,
    tabIconDefault: AppColors.gray400,
    tabIconSelected: AppColors.darkGreen,
  },
  dark: {
    text: AppColors.textPrimary,
    background: AppColors.darkGreen,
    tint: AppColors.neonGreen,
    tabIconDefault: AppColors.gray600,
    tabIconSelected: AppColors.neonGreen,
  },
};
