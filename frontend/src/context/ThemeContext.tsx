"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DARK_THEME, LIGHT_THEME, ThemeMode, ThemePalette } from '@/theme/tokens';

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemePalette;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'light',
  isDark: false,
  colors: LIGHT_THEME,
  toggleTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('wavex_web_theme_mode');
      if (saved === 'dark' || saved === 'light') setMode(saved);
    } catch {}
  }, []);

  const toggleTheme = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('wavex_web_theme_mode', next);
      } catch {}
      return next;
    });
  };

  const isDark = mode === 'dark';
  const colors = isDark ? DARK_THEME : LIGHT_THEME;

  return (
    <ThemeContext.Provider value={{ mode, isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
