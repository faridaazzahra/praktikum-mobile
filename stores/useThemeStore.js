import { create } from 'zustand';

export const COLORS = {
  light: {
    background: '#F2F4F8',
    card: '#FFFFFF',
    text: '#1A1A2E',
    subtext: '#6B7280',
    border: '#E5E7EB',
    primary: '#4F46E5',
    secondary: '#10B981',
    danger: '#EF4444',
    warning: '#F59E0B',
    shadow: 'rgba(0,0,0,0.06)',
    inputBg: '#F3F4F6',
    statBg1: '#EEF2FF',
    statBg2: '#ECFDF5',
    statBg3: '#FEF3C7',
    statBg4: '#FEE2E2',
    statIcon1: '#4F46E5',
    statIcon2: '#10B981',
    statIcon3: '#F59E0B',
    statIcon4: '#EF4444',
  },
  dark: {
    background: '#111827',
    card: '#1F2937',
    text: '#F9FAFB',
    subtext: '#9CA3AF',
    border: '#374151',
    primary: '#818CF8',
    secondary: '#34D399',
    danger: '#F87171',
    warning: '#FBBF24',
    shadow: 'rgba(0,0,0,0.3)',
    inputBg: '#374151',
    statBg1: '#1E1B4B',
    statBg2: '#064E3B',
    statBg3: '#78350F',
    statBg4: '#7F1D1D',
    statIcon1: '#818CF8',
    statIcon2: '#34D399',
    statIcon3: '#FBBF24',
    statIcon4: '#F87171',
  },
};

const useThemeStore = create((set) => ({
  isDark: false,
  toggleTheme: () => set((state) => ({ isDark: !state.isDark })),
}));

export const useTheme = () => {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const colors = isDark ? COLORS.dark : COLORS.light;
  return { isDark, toggleTheme, colors };
};

export default useThemeStore;