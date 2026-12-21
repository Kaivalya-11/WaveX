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
  danger: string;
  success: string;
  boxColors: readonly string[];
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  bg: '#FFFFFF',
  surface: '#F4F5F8',
  surfaceCard: '#FFFFFF',
  surfaceRaised: '#EEF0F8',
  surfaceGlass: 'rgba(255, 255, 255, 0.78)',
  dockBg: 'rgba(255, 255, 255, 0.88)',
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
  danger: '#EF4444',
  success: '#22C55E',
  boxColors: ['#3B429F', '#22C55E', '#8B5CF6', '#F59E0B', '#EC4899', '#0EA5E9'],
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  bg: '#0B0B12',
  surface: '#141418',
  surfaceCard: '#1A1A22',
  surfaceRaised: '#22222E',
  surfaceGlass: 'rgba(20, 20, 24, 0.78)',
  dockBg: 'rgba(20, 20, 24, 0.88)',
  border: 'rgba(255, 255, 255, 0.09)',
  borderActive: 'rgba(199, 201, 242, 0.45)',
  accent: '#3B429F',
  accentSoft: '#C7C9F2',
  eyebrow: '#A5B4FC',
  badgeGreen: '#22C55E',
  badgeIndigo: '#6366F1',
  badgePink: '#EC4899',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textOnAccent: '#FFFFFF',
  textOnMedia: '#FFFFFF',
  danger: '#EF4444',
  success: '#22C55E',
  boxColors: ['#3B429F', '#22C55E', '#8B5CF6', '#F59E0B', '#EC4899', '#0EA5E9'],
};
