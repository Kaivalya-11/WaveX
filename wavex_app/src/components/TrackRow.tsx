import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Heart, ListPlus, Play, Pause } from 'lucide-react-native';
import { Track } from '../types/music';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { useTheme } from '../context/ThemeContext';
import { getHighResCoverUrl } from '../lib/mediaAssets';

interface TrackRowProps {
  track: Track;
  isActive?: boolean;
  isPlaying?: boolean;
  isLiked?: boolean;
  onPress: () => void;
  onToggleLike?: () => void;
  onAddToPlaylist?: () => void;
}

export function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds)) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function TrackRow({
  track,
  isActive = false,
  isPlaying = false,
  isLiked = false,
  onPress,
  onToggleLike,
  onAddToPlaylist,
}: TrackRowProps) {
  const { colors, isDark } = useTheme();
  const cardStyle = getCardStyle(colors);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        cardStyle,
        { backgroundColor: isActive ? colors.surfaceRaised : colors.surface },
        isActive && isDark && { borderColor: colors.borderActive },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.coverWrap,
          { backgroundColor: colors.surfaceCard, borderColor: colors.border },
        ]}
      >
        <Image
          source={{ uri: getHighResCoverUrl(track.cover, track.id) }}
          style={styles.cover}
        />
        {isActive && (
          <View style={[styles.activeOverlay, { backgroundColor: colors.accent }]}>
            {isPlaying ? (
              <Pause size={16} color={colors.textOnAccent} fill={colors.textOnAccent} />
            ) : (
              <Play size={16} color={colors.textOnAccent} fill={colors.textOnAccent} />
            )}
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text
          style={[
            styles.title,
            { color: isActive && isDark ? colors.accent : colors.text },
          ]}
          numberOfLines={1}
        >
          {track.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
          {track.artist} • {formatDuration(track.duration)}
        </Text>
      </View>

      <View style={styles.actions}>
        {onToggleLike && (
          <TouchableOpacity
            onPress={onToggleLike}
            hitSlop={10}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Heart
              size={17}
              color={isLiked ? colors.danger : colors.text}
              fill={isLiked ? colors.danger : 'transparent'}
            />
          </TouchableOpacity>
        )}
        {onAddToPlaylist && (
          <TouchableOpacity
            onPress={onAddToPlaylist}
            hitSlop={10}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <ListPlus size={18} color={colors.text} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.sm + 4,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  coverWrap: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 2,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  activeOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: SPACING.sm + 4,
    marginRight: SPACING.sm,
  },
  title: {
    fontFamily: FONT_MONO,
    fontSize: 13,
    fontWeight: '800',
  },
  subtitle: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    padding: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
  },
});
