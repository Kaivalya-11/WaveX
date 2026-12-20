import React, { ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Mic2 } from 'lucide-react-native';
import { LyricLine } from '../types/music';
import { fetchLyrics } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { WaveLoader } from '../components/WaveLoader';

function parseLrc(lrc: string): LyricLine[] {
  const lines = lrc.split('\n');
  const parsed: LyricLine[] = [];
  const timeTagRegex = /\[(\d{2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const line of lines) {
    const tags = [...line.matchAll(timeTagRegex)];
    if (tags.length === 0) continue;
    const text = line.replace(timeTagRegex, '').trim();
    if (!text) continue;
    for (const match of tags) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const msRaw = match[3] ? match[3].padEnd(3, '0') : '000';
      const ms = parseInt(msRaw.slice(0, 3), 10) / 1000;
      parsed.push({ time: mins * 60 + secs + ms, text });
    }
  }
  return parsed.sort((a, b) => a.time - b.time);
}

interface AnimatedLyricRowProps {
  line: LyricLine;
  index: number;
  activeIndex: number;
  onPress: () => void;
  onMeasure: (index: number, y: number, height: number) => void;
}

function AnimatedLyricRow({
  line,
  index,
  activeIndex,
  onPress,
  onMeasure,
}: AnimatedLyricRowProps) {
  const { colors, isDark } = useTheme();
  const isActive = index === activeIndex;
  const isPast = activeIndex >= 0 && index < activeIndex;
  const distancePast = isPast ? activeIndex - index : 0;

  const targetOpacity = isActive
    ? 1
    : isPast
      ? Math.max(0.14, 0.36 - (distancePast - 1) * 0.08)
      : 0.62;
  const targetScale = isActive ? 1.05 : 0.97;
  const targetTranslateY = isPast ? -6 : 0;

  const opacityAnim = useRef(new Animated.Value(targetOpacity)).current;
  const scaleAnim = useRef(new Animated.Value(targetScale)).current;
  const translateYAnim = useRef(new Animated.Value(targetTranslateY)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: targetOpacity,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: targetScale,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: targetTranslateY,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacityAnim, scaleAnim, targetOpacity, targetScale, targetTranslateY, translateYAnim]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { y, height } = e.nativeEvent.layout;
    onMeasure(index, y, height);
  };

  const activeTextColor = isDark ? colors.accent : colors.blue;

  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress} onLayout={handleLayout}>
      <Animated.View
        style={[
          styles.lyricRow,
          {
            opacity: opacityAnim,
            transform: [{ translateY: translateYAnim }, { scale: scaleAnim }],
          },
        ]}
      >
        <Text
          style={[
            styles.lyricLine,
            { color: isActive ? activeTextColor : colors.text },
            isActive && styles.lyricLineActive,
          ]}
        >
          {line.text}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export function LyricsScreen() {
  const { currentTrack, progress, duration, seek } = usePlayer();
  const { colors } = useTheme();
  const [rawLyrics, setRawLyrics] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(380);
  const [syncOffset, setSyncOffset] = useState(0);

  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const lineLayoutsRef = useRef<Record<number, { y: number; height: number }>>({});

  const cardStyle = getCardStyle(colors);

  useEffect(() => {
    let active = true;
    lineLayoutsRef.current = {};
    setSyncOffset(0);
    if (!currentTrack) {
      setRawLyrics('');
      return;
    }
    setLoading(true);
    fetchLyrics(currentTrack.title, currentTrack.artist, duration || currentTrack.duration)
      .then((text) => {
        if (active) setRawLyrics(text);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentTrack?.id, currentTrack?.title, currentTrack?.artist]);

  const lines = useMemo(() => parseLrc(rawLyrics), [rawLyrics]);
  const effectiveTime = progress + 0.2 + syncOffset;
  const activeIndex = useMemo(() => {
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].time <= effectiveTime) idx = i;
      else break;
    }
    return idx;
  }, [lines, effectiveTime]);

  // Smoothly auto-scroll active line into the vertical center
  useEffect(() => {
    if (activeIndex < 0) return;
    const layout = lineLayoutsRef.current[activeIndex];
    if (!layout || !scrollRef.current) return;

    const targetY = Math.max(0, layout.y - viewportHeight / 2 + layout.height / 2);
    scrollRef.current.scrollTo({ y: targetY, animated: true });
  }, [activeIndex, viewportHeight]);

  const handleMeasureLine = (index: number, y: number, height: number) => {
    lineLayoutsRef.current[index] = { y, height };
  };

  if (!currentTrack) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: colors.bg }]}>
        <View style={[styles.emptyIcon, cardStyle, { backgroundColor: colors.accent }]}>
          <Mic2 size={34} color={colors.textOnAccent} />
        </View>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Track Playing</Text>
        <Text style={[styles.emptySub, { color: colors.textMuted }]}>
          Play a song from Home or Search to view synced lyrics.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.headerBlock}>
        <View style={styles.headerRow}>
          <View style={styles.headerMeta}>
            <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
              {currentTrack.title}
            </Text>
            <Text style={[styles.trackArtist, { color: colors.textMuted }]} numberOfLines={1}>
              {currentTrack.artist}
            </Text>
          </View>
          <View style={styles.syncControls}>
            <TouchableOpacity
              style={[styles.syncBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setSyncOffset((o) => Number((o - 0.5).toFixed(1)))}
            >
              <Text style={[styles.syncBtnText, { color: colors.text }]}>-0.5s</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.syncBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setSyncOffset(0)}
            >
              <Text style={[styles.syncBtnText, { color: colors.textMuted }]}>
                {syncOffset === 0 ? 'Sync' : `${syncOffset > 0 ? '+' : ''}${syncOffset}s`}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.syncBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setSyncOffset((o) => Number((o + 0.5).toFixed(1)))}
            >
              <Text style={[styles.syncBtnText, { color: colors.text }]}>+0.5s</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loader}>
          <WaveLoader />
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          style={[styles.lyricsScroll, cardStyle, { backgroundColor: colors.surface }]}
          contentContainerStyle={[
            styles.lyricsContent,
            {
              paddingTop: Math.max(32, viewportHeight * 0.34),
              paddingBottom: Math.max(48, viewportHeight * 0.44),
            },
          ]}
          showsVerticalScrollIndicator={false}
          onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
        >
          {lines.length > 0 ? (
            lines.map((line, i) => (
              <AnimatedLyricRow
                key={`${line.time}-${i}`}
                line={line}
                index={i}
                activeIndex={activeIndex}
                onPress={() => seek(line.time)}
                onMeasure={handleMeasureLine}
              />
            ))
          ) : (
            <Text style={[styles.lyricLine, { color: colors.textMuted }]}>
              {rawLyrics || 'No lyrics available.'}
            </Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  headerBlock: {
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerMeta: {
    flex: 1,
  },
  syncControls: {
    flexDirection: 'row',
    gap: 4,
  },
  syncBtn: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  syncBtnText: {
    fontFamily: FONT_MONO,
    fontSize: 10,
    fontWeight: '800',
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: 10,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: FONT_MONO,
    fontSize: 18,
    fontWeight: '900',
  },
  emptySub: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    textAlign: 'center',
  },
  trackTitle: {
    fontFamily: FONT_MONO,
    fontSize: 18,
    fontWeight: '900',
  },
  trackArtist: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    marginTop: 2,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lyricsScroll: {
    flex: 1,
    borderRadius: RADIUS.lg,
  },
  lyricsContent: {
    paddingHorizontal: SPACING.md,
    gap: 12,
  },
  lyricRow: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  lyricLine: {
    fontFamily: FONT_MONO,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
  },
  lyricLineActive: {
    fontSize: 16,
    fontWeight: '900',
  },
});
