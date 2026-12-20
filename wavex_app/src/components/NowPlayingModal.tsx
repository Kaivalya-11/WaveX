import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronDown,
  Download,
  Heart,
  ListPlus,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react-native';
import { usePlayer } from '../context/PlayerContext';
import { usePlaylists } from '../context/PlaylistContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, FONT_SERIF, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { getHighResCoverUrl } from '../lib/mediaAssets';
import { formatDuration } from './TrackRow';

interface NowPlayingModalProps {
  visible: boolean;
  onClose: () => void;
  onAddToPlaylist: () => void;
  onOpenLyrics: () => void;
}

export function NowPlayingModal({
  visible,
  onClose,
  onAddToPlaylist,
  onOpenLyrics,
}: NowPlayingModalProps) {
  const {
    currentTrack,
    queue,
    isPlaying,
    isBuffering,
    hasError,
    errorMessage,
    progress,
    duration,
    shuffle,
    repeat,
    likedIds,
    togglePlay,
    seek,
    playNext,
    playPrev,
    setShuffle,
    cycleRepeat,
    toggleLike,
  } = usePlayer();
  const { downloads, downloadingIds, addDownload, removeDownload } = usePlaylists();
  const { colors } = useTheme();
  const [barWidth, setBarWidth] = useState(0);

  if (!currentTrack) return null;

  const isLiked = likedIds.has(currentTrack.id);
  const isDownloaded = downloads.some((d) => d.id === currentTrack.id);
  const isDownloading = downloadingIds.has(currentTrack.id);
  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;
  const cardStyle = getCardStyle(colors);

  const currentIdx = queue.findIndex((t) => t.id === currentTrack.id);
  const prevTrack = queue.length > 1 ? queue[(currentIdx - 1 + queue.length) % queue.length] : null;
  const nextTrack = queue.length > 1 ? queue[(currentIdx + 1) % queue.length] : null;

  const handleSeekPress = (locationX: number) => {
    if (barWidth <= 0 || duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, locationX / barWidth));
    seek(ratio * duration);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        {/* Top Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={10}
            style={[styles.headerBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <ChevronDown size={22} color={colors.text} />
          </TouchableOpacity>

          <Text style={[styles.wordmark, { color: colors.text }]}>WaveX</Text>

          <TouchableOpacity
            onPress={() => {
              onClose();
              onOpenLyrics();
            }}
            hitSlop={10}
            style={[styles.headerBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Sparkles size={18} color={colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Album / Source Pill */}
        <View style={styles.pillCenter}>
          <View style={[styles.sourcePill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sourcePillText, { color: colors.textMuted }]} numberOfLines={1}>
              {currentTrack.album || 'WaveX Audio'}
            </Text>
          </View>
        </View>

        {/* Stacked Coverflow Carousel (Velora Light + Tactile Depth) */}
        <View style={styles.coverflowWrap}>
          {prevTrack && (
            <View style={[styles.sideSleeve, styles.leftSleeve, cardStyle, { backgroundColor: colors.surface }]}>
              <Image
                source={{ uri: getHighResCoverUrl(prevTrack.cover, prevTrack.id) }}
                style={styles.artwork}
              />
            </View>
          )}
          {nextTrack && (
            <View style={[styles.sideSleeve, styles.rightSleeve, cardStyle, { backgroundColor: colors.surface }]}>
              <Image
                source={{ uri: getHighResCoverUrl(nextTrack.cover, nextTrack.id) }}
                style={styles.artwork}
              />
            </View>
          )}
          <View style={[styles.artworkCard, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Image
              source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
              style={styles.artwork}
            />
          </View>
        </View>

        {/* Metadata Block */}
        <View style={styles.metaCenter}>
          <Text style={[styles.artist, { color: colors.textMuted }]} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {currentTrack.title}
          </Text>
          <Text style={[styles.inlineMeta, { color: colors.textMuted }]}>
            {formatDuration(duration)} • Hi-Res Audio
          </Text>
        </View>

        {hasError && (
          <View style={[styles.errorBanner, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
            <Text style={[styles.errorText, { color: colors.danger }]} numberOfLines={2}>
              {errorMessage || 'Stream unavailable'}
            </Text>
          </View>
        )}

        {/* Progress Scrubber */}
        <View style={styles.progressSection}>
          <Pressable
            style={styles.progressBarTouch}
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
            onPress={(e) => handleSeekPress(e.nativeEvent.locationX)}
          >
            <View style={[styles.progressBg, { backgroundColor: colors.surface }]}>
              <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.accent }]} />
            </View>
          </Pressable>
          <View style={styles.timeRow}>
            <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatDuration(progress)}</Text>
            <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatDuration(duration)}</Text>
          </View>
        </View>

        {/* Transport Controls */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            onPress={() => setShuffle(!shuffle)}
            hitSlop={10}
            style={[
              styles.ctrlPill,
              {
                backgroundColor: shuffle ? colors.accent : colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Shuffle size={17} color={shuffle ? colors.textOnAccent : colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity onPress={playPrev} hitSlop={10} style={styles.skipBtn}>
            <SkipBack size={26} color={colors.text} fill={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={togglePlay}
            style={[styles.mainPlayBtn, cardStyle, { backgroundColor: colors.accent }]}
            activeOpacity={0.85}
          >
            {isBuffering ? (
              <ActivityIndicator size="large" color={colors.textOnAccent} />
            ) : isPlaying ? (
              <Pause size={28} color={colors.textOnAccent} fill={colors.textOnAccent} />
            ) : (
              <Play size={28} color={colors.textOnAccent} fill={colors.textOnAccent} />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={playNext} hitSlop={10} style={styles.skipBtn}>
            <SkipForward size={26} color={colors.text} fill={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={cycleRepeat}
            hitSlop={10}
            style={[
              styles.ctrlPill,
              {
                backgroundColor: repeat !== 'off' ? colors.accent : colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            {repeat === 'one' ? (
              <Repeat1 size={17} color={colors.textOnAccent} />
            ) : (
              <Repeat size={17} color={repeat !== 'off' ? colors.textOnAccent : colors.textMuted} />
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Action Pills */}
        <View style={styles.footerActions}>
          <TouchableOpacity
            style={[styles.pillBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => toggleLike(currentTrack)}
          >
            <Heart
              size={15}
              color={isLiked ? colors.danger : colors.text}
              fill={isLiked ? colors.danger : 'transparent'}
            />
            <Text style={[styles.pillText, { color: colors.text }]}>
              {isLiked ? 'Liked' : 'Like'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pillBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={onAddToPlaylist}
          >
            <ListPlus size={15} color={colors.text} />
            <Text style={[styles.pillText, { color: colors.text }]}>Playlist</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.pillBtn,
              {
                backgroundColor: isDownloaded ? colors.accent : colors.surface,
                borderColor: colors.border,
              },
            ]}
            disabled={isDownloading}
            onPress={() => (isDownloaded ? removeDownload(currentTrack.id) : addDownload(currentTrack))}
          >
            {isDownloading ? (
              <ActivityIndicator size="small" color={colors.text} />
            ) : (
              <Download size={15} color={isDownloaded ? colors.textOnAccent : colors.text} />
            )}
            <Text
              style={[
                styles.pillText,
                { color: isDownloaded ? colors.textOnAccent : colors.text },
              ]}
            >
              {isDownloading ? 'Saving...' : isDownloaded ? 'Saved' : 'Download'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'space-between',
    paddingBottom: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: FONT_SERIF,
    fontSize: 22,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  pillCenter: {
    alignItems: 'center',
  },
  sourcePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    maxWidth: '75%',
  },
  sourcePillText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
  coverflowWrap: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sideSleeve: {
    position: 'absolute',
    width: 175,
    height: 175,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    opacity: 0.85,
  },
  leftSleeve: {
    transform: [{ translateX: -68 }, { scale: 0.86 }, { rotate: '-7deg' }],
    zIndex: 1,
  },
  rightSleeve: {
    transform: [{ translateX: 68 }, { scale: 0.86 }, { rotate: '7deg' }],
    zIndex: 1,
  },
  artworkCard: {
    width: 228,
    height: 228,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    zIndex: 10,
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  metaCenter: {
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  artist: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '500',
  },
  title: {
    fontFamily: FONT_SANS,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
    textAlign: 'center',
    marginTop: 4,
  },
  inlineMeta: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginTop: 4,
  },
  errorBanner: {
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressSection: {
    marginTop: SPACING.xs,
  },
  progressBarTouch: {
    paddingVertical: 10,
  },
  progressBg: {
    height: 5,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
  },
  ctrlPill: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    padding: 8,
  },
  mainPlayBtn: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  pillText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
});
