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
} from 'lucide-react-native';
import { usePlayer } from '../context/PlayerContext';
import { usePlaylists } from '../context/PlaylistContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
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
  const { colors, isDark } = useTheme();
  const [barWidth, setBarWidth] = useState(0);

  if (!currentTrack) return null;

  const isLiked = likedIds.has(currentTrack.id);
  const isDownloaded = downloads.some((d) => d.id === currentTrack.id);
  const isDownloading = downloadingIds.has(currentTrack.id);
  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;
  const cardStyle = getCardStyle(colors);

  const handleSeekPress = (locationX: number) => {
    if (barWidth <= 0 || duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, locationX / barWidth));
    seek(ratio * duration);
  };

  const mainBtnIconColor = isDark ? colors.textOnAccent : colors.surface;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={10}
            style={[styles.headerBtn, cardStyle, { backgroundColor: colors.surface }]}
          >
            <ChevronDown size={22} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerLabel, { color: isDark ? colors.accent : colors.text }]}>
              NOW PLAYING
            </Text>
            <Text style={[styles.headerAlbum, { color: colors.textMuted }]} numberOfLines={1}>
              {currentTrack.album || 'WaveX Audio Stream'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onAddToPlaylist}
            hitSlop={10}
            style={[styles.headerBtn, cardStyle, { backgroundColor: colors.surface }]}
          >
            <ListPlus size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.artworkWrap}>
          <View style={[styles.artworkCard, cardStyle, { backgroundColor: colors.surface }]}>
            <Image
              source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
              style={styles.artwork}
            />
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaText}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {currentTrack.title}
            </Text>
            <Text style={[styles.artist, { color: colors.textMuted }]} numberOfLines={1}>
              {currentTrack.artist}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => toggleLike(currentTrack)}
            hitSlop={10}
            style={[styles.likeBtn, cardStyle, { backgroundColor: colors.surface }]}
          >
            <Heart
              size={22}
              color={isLiked ? colors.danger : colors.text}
              fill={isLiked ? colors.danger : 'transparent'}
            />
          </TouchableOpacity>
        </View>

        {hasError && (
          <View style={[styles.errorBanner, { backgroundColor: colors.salmon, borderColor: colors.border }]}>
            <Text style={[styles.errorText, { color: colors.textOnAccent }]} numberOfLines={2}>
              Stream unavailable: {errorMessage || 'Check backend server connection in Settings'}
            </Text>
          </View>
        )}

        <View style={styles.progressSection}>
          <Pressable
            style={styles.progressBarTouch}
            onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
            onPress={(e) => handleSeekPress(e.nativeEvent.locationX)}
          >
            <View
              style={[
                styles.progressBg,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: colors.accent }]} />
            </View>
          </Pressable>
          <View style={styles.timeRow}>
            <Text style={[styles.timeText, { color: colors.text }]}>{formatDuration(progress)}</Text>
            <Text style={[styles.timeText, { color: colors.text }]}>{formatDuration(duration)}</Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            onPress={() => setShuffle(!shuffle)}
            hitSlop={10}
            style={[
              styles.ctrlPill,
              cardStyle,
              { backgroundColor: shuffle ? colors.accent : colors.surface },
            ]}
          >
            <Shuffle size={18} color={shuffle ? colors.textOnAccent : colors.text} />
          </TouchableOpacity>

          <TouchableOpacity onPress={playPrev} hitSlop={10}>
            <SkipBack size={28} color={colors.text} fill={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={togglePlay}
            style={[
              styles.mainPlayBtn,
              cardStyle,
              { backgroundColor: isDark ? colors.accent : colors.text },
            ]}
            activeOpacity={0.85}
          >
            {isBuffering ? (
              <ActivityIndicator size="large" color={mainBtnIconColor} />
            ) : isPlaying ? (
              <Pause size={30} color={mainBtnIconColor} fill={mainBtnIconColor} />
            ) : (
              <Play size={30} color={mainBtnIconColor} fill={mainBtnIconColor} />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={playNext} hitSlop={10}>
            <SkipForward size={28} color={colors.text} fill={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={cycleRepeat}
            hitSlop={10}
            style={[
              styles.ctrlPill,
              cardStyle,
              { backgroundColor: repeat !== 'off' ? colors.accent : colors.surface },
            ]}
          >
            {repeat === 'one' ? (
              <Repeat1 size={18} color={colors.textOnAccent} />
            ) : (
              <Repeat size={18} color={repeat !== 'off' ? colors.textOnAccent : colors.text} />
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footerActions}>
          <TouchableOpacity
            style={[styles.pillBtn, cardStyle, { backgroundColor: colors.surface }]}
            onPress={() => {
              onClose();
              onOpenLyrics();
            }}
          >
            <Text style={[styles.pillText, { color: colors.text }]}>View Lyrics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.pillBtn,
              cardStyle,
              { backgroundColor: isDownloaded ? colors.accent : colors.surface },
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
              {isDownloading ? 'Downloading...' : isDownloaded ? 'Downloaded' : 'Download'}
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
    padding: 8,
    borderRadius: RADIUS.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  headerLabel: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  headerAlbum: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 2,
  },
  artworkWrap: {
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },
  artworkCard: {
    width: '100%',
    maxWidth: 300,
    aspectRatio: 1,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  artwork: {
    width: '100%',
    height: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaText: {
    flex: 1,
    marginRight: SPACING.md,
  },
  title: {
    fontFamily: FONT_MONO,
    fontSize: 20,
    fontWeight: '900',
  },
  artist: {
    fontFamily: FONT_MONO,
    fontSize: 13,
    marginTop: 4,
  },
  likeBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 2,
  },
  errorText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  progressSection: {
    marginTop: SPACING.xs,
  },
  progressBarTouch: {
    paddingVertical: 10,
  },
  progressBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 2,
  },
  progressFill: {
    height: '100%',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
  },
  ctrlPill: {
    padding: 8,
    borderRadius: RADIUS.full,
  },
  mainPlayBtn: {
    width: 66,
    height: 66,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.full,
  },
  pillText: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    fontWeight: '800',
  },
});
