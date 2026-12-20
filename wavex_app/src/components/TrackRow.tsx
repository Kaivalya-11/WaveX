import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Heart, ListPlus, Play, Pause } from 'lucide-react-native';
import { Track } from '../types/music';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { useTheme } from '../context/ThemeContext';
import { getHighResCoverUrl } from '../lib/mediaAssets';

interface TrackRowProps {
  track: Track;
  isActive?: boolean;
  isPlaying?: boolean;
  isLiked?: boolean;
  rank?: number;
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
  rank,
  onPress,
  onToggleLike,
  onAddToPlaylist,
}: TrackRowProps) {
  const { colors } = useTheme();
  const cardStyle = getCardStyle(colors);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        cardStyle,
        { backgroundColor: isActive ? colors.surfaceRaised : colors.surface },
        isActive && { borderColor: colors.borderActive },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {typeof rank === 'number' && (
        <Text style={[styles.rankText, { color: isActive ? colors.accent : colors.textMuted }]}>
          {rank}
        </Text>
      )}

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
            { color: isActive ? colors.accent : colors.text },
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
              { backgroundColor: colors.surfaceCard, borderColor: colors.border },
            ]}
          >
            <Heart
              size={16}
              color={isLiked ? colors.danger : colors.textMuted}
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
              { backgroundColor: colors.surfaceCard, borderColor: colors.border },
            ]}
          >
            <ListPlus size={17} color={colors.textMuted} />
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
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm + 2,
  },
  rankText: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '700',
    width: 22,
    textAlign: 'center',
    marginRight: 6,
  },
  coverWrap: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 1,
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
    opacity: 0.85,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: SPACING.sm + 4,
    marginRight: SPACING.sm,
  },
  title: {
    fontFamily: FONT_SANS,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
