import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Pause, Play, SkipForward } from 'lucide-react-native';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { getHighResCoverUrl } from '../lib/mediaAssets';

interface MiniPlayerProps {
  onOpenFullPlayer: () => void;
}

export function MiniPlayer({ onOpenFullPlayer }: MiniPlayerProps) {
  const { currentTrack, isPlaying, isBuffering, progress, duration, togglePlay, playNext } = usePlayer();
  const { colors } = useTheme();

  if (!currentTrack) return null;

  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;
  const cardStyle = getCardStyle(colors);

  return (
    <TouchableOpacity
      style={[
        styles.wrapper,
        cardStyle,
        { backgroundColor: colors.dockBg, borderColor: colors.border },
      ]}
      onPress={onOpenFullPlayer}
      activeOpacity={0.92}
    >
      <View style={styles.row}>
        <Image
          source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
          style={[
            styles.cover,
            { backgroundColor: colors.surface, borderColor: colors.border },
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
            style={[styles.playBtn, { backgroundColor: colors.accent }]}
            hitSlop={8}
          >
            {isBuffering ? (
              <ActivityIndicator size="small" color={colors.textOnAccent} />
            ) : isPlaying ? (
              <Pause size={16} color={colors.textOnAccent} fill={colors.textOnAccent} />
            ) : (
              <Play size={16} color={colors.textOnAccent} fill={colors.textOnAccent} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              playNext();
            }}
            style={[
              styles.nextBtn,
              { backgroundColor: colors.surfaceGlass, borderColor: colors.border },
            ]}
            hitSlop={8}
          >
            <SkipForward size={16} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.accent }]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.sm + 2,
  },
  cover: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  meta: {
    flex: 1,
    marginHorizontal: SPACING.sm + 4,
  },
  title: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  artist: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginTop: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 2.5,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
});
