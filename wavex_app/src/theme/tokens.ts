import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceCard: string;
  surfaceRaised: string;
  surfaceGlass: string;
  dockBg: string;
  border: string;
  borderActive: string;
  accent: string;
  accentSoft: string;
  eyebrow: string;
  badgeGreen: string;
  badgeIndigo: string;
  badgePink: string;
  text: string;
  textMuted: string;
  textOnAccent: string;
  textOnMedia: string;
  navInactive: string;
  danger: string;
  success: string;
  shadowColor: string;
  boxColors: readonly string[];
}

// Velora-inspired Light Mode (from wavex_app/public/Light mode DESIGN.md)
export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  bg: '#FFFFFF',
  surface: '#F4F5F8',
  surfaceCard: '#FFFFFF',
  surfaceRaised: '#EEF0F8',
  surfaceGlass: 'rgba(255, 255, 255, 0.78)',
  dockBg: 'rgba(255, 255, 255, 0.90)',
  border: 'rgba(15, 23, 42, 0.08)',
  borderActive: 'rgba(59, 66, 159, 0.35)',
  accent: '#3B429F',
  accentSoft: '#C7C9F2',
  eyebrow: '#3B4275',
  badgeGreen: '#22C55E',
  badgeIndigo: '#4A50B5',
  badgePink: '#EC4899',
  text: '#0F172A',
  textMuted: '#64748B',
  textOnAccent: '#FFFFFF',
  textOnMedia: '#FFFFFF',
  navInactive: '#64748B',
  danger: '#EF4444',
  success: '#22C55E',
  shadowColor: '#0F172A',
  boxColors: ['#3B429F', '#22C55E', '#8B5CF6', '#F59E0B', '#EC4899', '#0EA5E9'],
};

// Atmospheric Dark Mode (from wavex_app/public/Dark mode DESIGN.md)
export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  bg: '#000000',
  surface: '#121212',
  surfaceCard: '#18181B',
  surfaceRaised: '#222228',
  surfaceGlass: 'rgba(255, 255, 255, 0.14)',
  dockBg: 'rgba(24, 24, 28, 0.90)',
  border: 'rgba(255, 255, 255, 0.12)',
  borderActive: 'rgba(255, 255, 255, 0.32)',
  accent: '#FFFFFF',
  accentSoft: 'rgba(255, 255, 255, 0.18)',
  eyebrow: 'rgba(255, 255, 255, 0.65)',
  badgeGreen: '#38B000',
  badgeIndigo: '#5C73F2',
  badgePink: '#FF1E6E',
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.65)',
  textOnAccent: '#0A0A0A',
  textOnMedia: '#FFFFFF',
  navInactive: 'rgba(255, 255, 255, 0.58)',
  danger: '#F87171',
  success: '#38B000',
  shadowColor: '#000000',
  boxColors: ['#1A6BFF', '#7ED936', '#C81CE8', '#E8741C', '#FF1E6E', '#5C73F2'],
};

export const COLORS = LIGHT_THEME;

export const FONT_SANS = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'sans-serif',
});

export const FONT_SERIF = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  full: 9999,
} as const;

export function getCardStyle(c: ThemePalette) {
  return {
    borderWidth: 1,
    borderColor: c.border,
    ...(c.mode === 'light'
      ? {
          shadowColor: c.shadowColor,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.06,
          shadowRadius: 14,
          elevation: 3,
        }
      : {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.35,
          shadowRadius: 16,
          elevation: 4,
        }),
  };
}
