import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemePalette {
  mode: ThemeMode;
  osBackdrop: string;
  bg: string;
  surface: string;
  surfaceCard: string;
  surfaceRaised: string;
  navBg: string;
  border: string;
  borderActive: string;
  accent: string;
  accentDark: string;
  badgeBg: string;
  salmon: string;
  blue: string;
  text: string;
  textMuted: string;
  textOnAccent: string;
  navInactive: string;
  danger: string;
  success: string;
  shadowColor: string;
  hasHardShadow: boolean;
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  osBackdrop: '#80C2C3',
  bg: '#F3EFE6',
  surface: '#FAF7F0',
  surfaceCard: '#F6F2E9',
  surfaceRaised: '#9FD0CB',
  navBg: '#18191E',
  border: '#1A1A1A',
  borderActive: '#1A1A1A',
  accent: '#9FD0CB',
  accentDark: '#76B8B2',
  badgeBg: '#FDE68A',
  salmon: '#F4A594',
  blue: '#0F82B8',
  text: '#1A1A1A',
  textMuted: '#52525B',
  textOnAccent: '#1A1A1A',
  navInactive: '#A1A1AA',
  danger: '#DC2626',
  success: '#059669',
  shadowColor: '#1A1A1A',
  hasHardShadow: true,
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  osBackdrop: '#05080F',
  bg: '#080C14',
  surface: '#0F1626',
  surfaceCard: '#131D31',
  surfaceRaised: '#1A2744',
  navBg: '#0A0F1D',
  border: 'rgba(255, 255, 255, 0.12)',
  borderActive: 'rgba(0, 229, 255, 0.45)',
  accent: '#00E5FF',
  accentDark: '#00B8CC',
  badgeBg: '#1A2744',
  salmon: '#F87171',
  blue: '#00E5FF',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textOnAccent: '#080C14',
  navInactive: '#64748B',
  danger: '#F87171',
  success: '#10B981',
  shadowColor: '#000000',
  hasHardShadow: false,
};

// Static fallback for non-themed references
export const COLORS = LIGHT_THEME;

export const FONT_MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
} as const;

export function getCardStyle(c: ThemePalette) {
  return {
    borderWidth: c.hasHardShadow ? 2 : 1,
    borderColor: c.border,
    ...(c.hasHardShadow
      ? {
        shadowColor: c.shadowColor,
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 4,
      }
      : {}),
  };
}
