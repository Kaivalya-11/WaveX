import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getCardStyle, RADIUS } from '../theme/tokens';

interface WaveLoaderProps {
  size?: 'sm' | 'md';
}

export function WaveLoader({ size = 'md' }: WaveLoaderProps) {
  const { colors } = useTheme();
  const bars = useRef([
    new Animated.Value(0.35),
    new Animated.Value(0.8),
    new Animated.Value(0.5),
    new Animated.Value(0.95),
    new Animated.Value(0.4),
  ]).current;

  useEffect(() => {
    const animations = bars.map((anim, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 320 + index * 60,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.25,
            duration: 320 + index * 60,
            useNativeDriver: true,
          }),
        ])
      )
    );

    animations.forEach((a) => a.start());
    return () => {
      animations.forEach((a) => a.stop());
    };
  }, [bars]);

  const isSmall = size === 'sm';
  const cardStyle = getCardStyle(colors);

  return (
    <View
      style={[
        styles.box,
        cardStyle,
        isSmall ? styles.boxSm : styles.boxMd,
        { backgroundColor: colors.surface },
      ]}
    >
      {bars.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            isSmall ? styles.barSm : styles.barMd,
            {
              backgroundColor: i % 2 === 0 ? colors.accent : colors.badgeIndigo,
              transform: [{ scaleY: anim }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
  },
  boxMd: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 6,
    height: 52,
  },
  boxSm: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
    height: 28,
  },
  bar: {
    borderRadius: 3,
  },
  barMd: {
    width: 5,
    height: 24,
  },
  barSm: {
    width: 3.5,
    height: 14,
  },
});
