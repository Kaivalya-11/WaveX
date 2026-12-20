import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, LIGHT_THEME } from '../theme/tokens';

interface WaveXWordmarkProps {
  size?: number;
}

export function WaveXWordmark({ size = 22 }: WaveXWordmarkProps) {
  const { colors, isDark } = useTheme();

  return (
    <Text
      style={[
        styles.base,
        {
          fontSize: size,
          letterSpacing: size > 28 ? -1.2 : -0.7,
          color: colors.text,
        },
      ]}
    >
      Wave
      <Text
        style={{
          color: LIGHT_THEME.accent,
          textShadowColor: isDark ? LIGHT_THEME.accent : LIGHT_THEME.accentSoft,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: isDark ? 10 : 8,
        }}
      >
        X
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: FONT_SANS,
    fontWeight: '800',
  },
});
