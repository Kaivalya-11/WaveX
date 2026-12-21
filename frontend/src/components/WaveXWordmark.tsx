"use client";

import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { LIGHT_THEME } from '@/theme/tokens';

export function WaveXWordmark({ size = 24 }: { size?: number }) {
  const { colors, isDark } = useTheme();

  return (
    <span
      style={{
        fontSize: `${size}px`,
        fontWeight: 800,
        letterSpacing: size > 28 ? '-1.2px' : '-0.7px',
        color: colors.text,
        userSelect: 'none',
        lineHeight: 1,
      }}
    >
      Wave
      <span
        style={{
          color: LIGHT_THEME.accent,
          textShadow: isDark
            ? `0 0 10px ${LIGHT_THEME.accent}`
            : `0 1px 8px ${LIGHT_THEME.accentSoft}`,
        }}
      >
        X
      </span>
    </span>
  );
}
