import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Pause, Play, SkipForward } from 'lucide-react-native';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, RADIUS, SPACING } from '../theme/tokens';
import { getHighResCoverUrl } from '../lib/mediaAssets';

interface MiniPlayerProps {
  onOpenFullPlayer: () => void;
}

export function MiniPlayer({ onOpenFullPlayer }: MiniPlayerProps) {
  const { currentTrack, isPlaying, isBuffering, progress, duration, togglePlay, playNext } = usePlayer();
  const { colors, isDark } = useTheme();

  if (!currentTrack) return null;

  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;

  return (
    <TouchableOpacity
      style={[
        styles.wrapper,
        { backgroundColor: colors.surface, borderTopColor: colors.border },
      ]}
      onPress={onOpenFullPlayer}
      activeOpacity={0.9}
    >
      <View
        style={[
          styles.progressTrack,
          { backgroundColor: colors.bg, borderBottomColor: colors.border },
        ]}
      >
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.accentDark }]} />
      </View>

      <View style={styles.row}>
        <Image
          source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
          style={[
            styles.cover,
            { backgroundColor: colors.bg, borderColor: colors.border },
          ]}
        />

        <View style={styles.meta}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={[styles.artist, { color: colors.textMuted }]} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            style={[
              styles.playBtn,
              { backgroundColor: isDark ? colors.accent : colors.text },
            ]}
            hitSlop={8}
          >
            {isBuffering ? (
              <ActivityIndicator size="small" color={isDark ? colors.textOnAccent : colors.surface} />
            ) : isPlaying ? (
              <Pause
                size={16}
                color={isDark ? colors.textOnAccent : colors.surface}
                fill={isDark ? colors.textOnAccent : colors.surface}
              />
            ) : (
              <Play
                size={16}
                color={isDark ? colors.textOnAccent : colors.surface}
                fill={isDark ? colors.textOnAccent : colors.surface}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              playNext();
            }}
            style={[
              styles.nextBtn,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
            hitSlop={8}
          >
            <SkipForward size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 2,
    overflow: 'hidden',
  },
  progressTrack: {
    height: 4,
    borderBottomWidth: 1,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  cover: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  meta: {
    flex: 1,
    marginHorizontal: SPACING.sm + 4,
  },
  title: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    fontWeight: '800',
  },
  artist: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    padding: 6,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
  },
});
