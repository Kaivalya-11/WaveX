import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Image,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import {
  CaretDown,
  DownloadSimple,
  Heart,
  MicrophoneStage,
  Pause,
  Play,
  Playlist,
  Queue,
  Repeat,
  RepeatOnce,
  ShareNetwork,
  Shuffle,
  SkipBack,
  SkipForward,
  Timer,
} from 'phosphor-react-native';
import { usePlayer } from '../context/PlayerContext';
import { usePlaylists } from '../context/PlaylistContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { getHighResCoverUrl } from '../lib/mediaAssets';
import { getActiveLyricIndex, useTrackLyrics } from '../lib/lyrics';
import { formatDuration } from './TrackRow';
import { LyricCardModal } from './LyricCardModal';
import { QueueModal } from './QueueModal';
import { WaveLoader } from './WaveLoader';
import { WaveXWordmark } from './WaveXWordmark';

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
    sleepTimerRemaining,
    likedIds,
    togglePlay,
    seek,
    playNext,
    playPrev,
    setShuffle,
    cycleRepeat,
    setSleepTimer,
    toggleLike,
  } = usePlayer();
  const { downloads, downloadingIds, addDownload, removeDownload } = usePlaylists();
  const { colors, isDark } = useTheme();
  const [barWidth, setBarWidth] = useState(0);
  const [lyricsY, setLyricsY] = useState(0);
  const [shareLineIdx, setShareLineIdx] = useState<number | null>(null);
  const [queueOpen, setQueueOpen] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { lines, plainLyrics, loading: lyricsLoading, error: lyricsError } = useTrackLyrics(
    visible ? currentTrack : null
  );
  const activeLyricIndex = getActiveLyricIndex(lines, progress);
  const swipeX = useRef(new Animated.Value(0)).current;
  const glowSpin = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    glowSpin.setValue(0);
    glowPulse.setValue(0);
    const spinLoop = Animated.loop(
      Animated.timing(glowSpin, {
        toValue: 1,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    spinLoop.start();
    pulseLoop.start();
    const shareableLines =
      lines.length > 0
        ? lines
        : plainLyrics
          .split('\n')
          .map((t) => t.trim())
          .filter(Boolean)
          .map((text, idx) => ({ time: idx, text }));

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
    };
  }, [visible, glowSpin, glowPulse]);

  // Reset swipe offset only after currentTrack updates so the handoff never flashes the old cover
  useEffect(() => {
    swipeX.setValue(0);
  }, [currentTrack?.id, swipeX]);
  const actionsRef = useRef({ playNext, playPrev, canSwipe: false });
  actionsRef.current = { playNext, playPrev, canSwipe: queue.length > 1 };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => actionsRef.current.canSwipe,
      onMoveShouldSetPanResponder: (_, g) =>
        actionsRef.current.canSwipe && Math.abs(g.dx) > 5 && Math.abs(g.dx) > Math.abs(g.dy),
      onMoveShouldSetPanResponderCapture: (_, g) =>
        actionsRef.current.canSwipe && Math.abs(g.dx) > 5 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        swipeX.setValue(Math.max(-220, Math.min(220, g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const goNext = g.dx < -55 || g.vx < -0.45;
        const goPrev = g.dx > 55 || g.vx > 0.45;
        if (goNext || goPrev) {
          Animated.timing(swipeX, {
            toValue: goNext ? -220 : 220,
            duration: 160,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }).start(() => {
            if (goNext) actionsRef.current.playNext();
            else actionsRef.current.playPrev();
          });
        } else {
          Animated.spring(swipeX, {
            toValue: 0,
            tension: 120,
            friction: 14,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(swipeX, {
          toValue: 0,
          tension: 120,
          friction: 14,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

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

  const shareableLines =
    lines.length > 0
      ? lines
      : plainLyrics
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean)
        .map((text, idx) => ({ time: idx, text }));

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.playerPage}>
            {/* Top Bar */}
            <View style={styles.header}>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={10}
                style={[styles.headerBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <CaretDown size={22} color={colors.text} weight="bold" />
              </TouchableOpacity>

              <WaveXWordmark size={22} />

              <TouchableOpacity
                onPress={() => {
                  if (lyricsY > 0) {
                    scrollRef.current?.scrollTo({ y: lyricsY, animated: true });
                  }
                }}
                hitSlop={10}
                style={[styles.headerBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <MicrophoneStage size={19} color={colors.accent} weight="duotone" />
              </TouchableOpacity>
            </View>

            {/* Stacked Coverflow Carousel (Velora Light + Tactile Depth) */}
            <View style={styles.coverflowWrap} collapsable={false} {...panResponder.panHandlers}>
              {/* Cover-matched ambient moving glow (strictly behind the cover) */}
              <View style={styles.glowContainer} pointerEvents="none">
                <Animated.Image
                  source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
                  blurRadius={28}
                  fadeDuration={0}
                  style={[
                    styles.glowLayer,
                    {
                      opacity: isDark ? 0.65 : 0.48,
                      transform: [
                        {
                          rotate: glowSpin.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '360deg'],
                          }),
                        },
                        {
                          scale: glowPulse.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1.0, 1.14],
                          }),
                        },
                        {
                          translateX: glowPulse.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-10, 10],
                          }),
                        },
                      ],
                    },
                  ]}
                />
                <Animated.Image
                  source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
                  blurRadius={32}
                  fadeDuration={0}
                  style={[
                    styles.glowLayer,
                    {
                      opacity: isDark ? 0.45 : 0.34,
                      transform: [
                        {
                          rotate: glowSpin.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['360deg', '0deg'],
                          }),
                        },
                        {
                          scale: glowPulse.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1.12, 0.98],
                          }),
                        },
                        {
                          translateY: glowPulse.interpolate({
                            inputRange: [0, 1],
                            outputRange: [10, -10],
                          }),
                        },
                      ],
                    },
                  ]}
                />
                <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100">
                  <Defs>
                    <RadialGradient id="coverGlowFade" cx="50%" cy="50%" r="50%">
                      <Stop offset="42%" stopColor={colors.bg} stopOpacity="0" />
                      <Stop offset="78%" stopColor={colors.bg} stopOpacity="0.7" />
                      <Stop offset="100%" stopColor={colors.bg} stopOpacity="1" />
                    </RadialGradient>
                  </Defs>
                  <Rect x="0" y="0" width="100" height="100" fill="url(#coverGlowFade)" />
                </Svg>
              </View>
              {prevTrack && (
                <Animated.View
                  style={[
                    styles.sideSleeve,
                    cardStyle,
                    {
                      backgroundColor: colors.surface,
                      zIndex: 1,
                      opacity: swipeX.interpolate({
                        inputRange: [-180, 0, 220],
                        outputRange: [0.35, 0.85, 1],
                        extrapolate: 'clamp',
                      }),
                      transform: [
                        {
                          translateX: swipeX.interpolate({
                            inputRange: [-180, 0, 220],
                            outputRange: [-96, -68, 0],
                            extrapolate: 'clamp',
                          }),
                        },
                        {
                          scale: swipeX.interpolate({
                            inputRange: [-180, 0, 220],
                            outputRange: [0.78, 0.86, 1.3],
                            extrapolate: 'clamp',
                          }),
                        },
                        {
                          rotate: swipeX.interpolate({
                            inputRange: [-180, 0, 220],
                            outputRange: ['-10deg', '-7deg', '0deg'],
                            extrapolate: 'clamp',
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Image
                    source={{ uri: getHighResCoverUrl(prevTrack.cover, prevTrack.id) }}
                    style={styles.artwork}
                    fadeDuration={0}
                  />
                </Animated.View>
              )}
              {nextTrack && (
                <Animated.View
                  style={[
                    styles.sideSleeve,
                    cardStyle,
                    {
                      backgroundColor: colors.surface,
                      zIndex: 1,
                      opacity: swipeX.interpolate({
                        inputRange: [-220, 0, 180],
                        outputRange: [1, 0.85, 0.35],
                        extrapolate: 'clamp',
                      }),
                      transform: [
                        {
                          translateX: swipeX.interpolate({
                            inputRange: [-220, 0, 180],
                            outputRange: [0, 68, 96],
                            extrapolate: 'clamp',
                          }),
                        },
                        {
                          scale: swipeX.interpolate({
                            inputRange: [-220, 0, 180],
                            outputRange: [1.3, 0.86, 0.78],
                            extrapolate: 'clamp',
                          }),
                        },
                        {
                          rotate: swipeX.interpolate({
                            inputRange: [-220, 0, 180],
                            outputRange: ['0deg', '7deg', '10deg'],
                            extrapolate: 'clamp',
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Image
                    source={{ uri: getHighResCoverUrl(nextTrack.cover, nextTrack.id) }}
                    style={styles.artwork}
                    fadeDuration={0}
                  />
                </Animated.View>
              )}
              <Animated.View
                style={[
                  styles.artworkCard,
                  cardStyle,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: swipeX.interpolate({
                      inputRange: [-220, 0, 220],
                      outputRange: [0, 1, 0],
                      extrapolate: 'clamp',
                    }),
                    transform: [
                      { translateX: swipeX },
                      {
                        rotate: swipeX.interpolate({
                          inputRange: [-220, 0, 220],
                          outputRange: ['-8deg', '0deg', '8deg'],
                          extrapolate: 'clamp',
                        }),
                      },
                      {
                        scale: swipeX.interpolate({
                          inputRange: [-220, 0, 220],
                          outputRange: [0.84, 1, 0.84],
                          extrapolate: 'clamp',
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
                  style={styles.artwork}
                  fadeDuration={0}
                />
              </Animated.View>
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
                <Shuffle size={18} color={shuffle ? colors.textOnAccent : colors.textMuted} weight="bold" />
              </TouchableOpacity>

              <TouchableOpacity onPress={playPrev} hitSlop={10} style={styles.skipBtn}>
                <SkipBack size={26} color={colors.text} weight="fill" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={togglePlay}
                style={[styles.mainPlayBtn, cardStyle, { backgroundColor: colors.accent }]}
                activeOpacity={0.85}
              >
                {isBuffering ? (
                  <ActivityIndicator size="large" color={colors.textOnAccent} />
                ) : isPlaying ? (
                  <Pause size={28} color={colors.textOnAccent} weight="fill" />
                ) : (
                  <Play size={28} color={colors.textOnAccent} weight="fill" />
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={playNext} hitSlop={10} style={styles.skipBtn}>
                <SkipForward size={26} color={colors.text} weight="fill" />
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
                  <RepeatOnce size={18} color={colors.textOnAccent} weight="bold" />
                ) : (
                  <Repeat size={18} color={repeat !== 'off' ? colors.textOnAccent : colors.textMuted} weight="bold" />
                )}
              </TouchableOpacity>
            </View>

            {/* Bottom Icon-Only Action Row */}
            <View style={styles.footerActions}>
              <TouchableOpacity
                style={[styles.pillBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => toggleLike(currentTrack)}
                accessibilityLabel={isLiked ? 'Unlike' : 'Like'}
              >
                <Heart
                  size={20}
                  color={isLiked ? colors.danger : colors.text}
                  weight={isLiked ? 'fill' : 'regular'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.pillBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={onAddToPlaylist}
                accessibilityLabel="Add to playlist"
              >
                <Playlist size={20} color={colors.text} weight="bold" />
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
                accessibilityLabel={isDownloaded ? 'Remove download' : 'Download'}
              >
                {isDownloading ? (
                  <ActivityIndicator size="small" color={colors.text} />
                ) : (
                  <DownloadSimple size={20} color={isDownloaded ? colors.textOnAccent : colors.text} weight="bold" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.pillBtn,
                  {
                    backgroundColor: sleepTimerRemaining !== null ? colors.accent : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  if (sleepTimerRemaining === null) setSleepTimer(15);
                  else if (sleepTimerRemaining > 45 * 60) setSleepTimer(null);
                  else if (sleepTimerRemaining > 30 * 60) setSleepTimer(60);
                  else if (sleepTimerRemaining > 15 * 60) setSleepTimer(45);
                  else setSleepTimer(30);
                }}
                onLongPress={() => setSleepTimer(null)}
                accessibilityLabel="Sleep timer"
              >
                <Timer
                  size={20}
                  color={sleepTimerRemaining !== null ? colors.textOnAccent : colors.text}
                  weight={sleepTimerRemaining !== null ? 'fill' : 'bold'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.pillBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setQueueOpen(true)}
                accessibilityLabel="Open queue"
              >
                <Queue size={20} color={colors.text} weight="bold" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Scrollable Lyrics Section below Like / Playlist / Download */}
          <View
            onLayout={(e) => setLyricsY(e.nativeEvent.layout.y)}
            style={[styles.lyricsSection, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={styles.lyricsHeader}>
              <View>
                <Text style={[styles.lyricsHeading, { color: colors.text }]}>Lyrics</Text>
                {shareableLines.length > 0 && (
                  <Text style={[styles.lyricsHint, { color: colors.textMuted }]}>
                    Hold any line or tap Share Card
                  </Text>
                )}
              </View>
              {shareableLines.length > 0 && (
                <TouchableOpacity
                  onPress={() => setShareLineIdx(Math.max(0, activeLyricIndex))}
                  style={[styles.karaokePill, { backgroundColor: colors.accent }]}
                  activeOpacity={0.85}
                >
                  <ShareNetwork size={13} color={colors.textOnAccent} weight="bold" />
                  <Text style={[styles.karaokePillText, { color: colors.textOnAccent }]}>
                    Share Card
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {lyricsLoading ? (
              <View style={styles.lyricsLoader}>
                <WaveLoader />
              </View>
            ) : lines.length > 0 ? (
              <View style={styles.lyricsList}>
                {lines.map((line, idx) => {
                  const isActive = idx === activeLyricIndex;
                  const isPast = activeLyricIndex >= 0 && idx < activeLyricIndex;
                  const shareableLines =
                    lines.length > 0
                      ? lines
                      : plainLyrics
                        .split('\n')
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .map((text, idx) => ({ time: idx, text }));

                  return (
                    <TouchableOpacity
                      key={`${line.time}-${idx}`}
                      onPress={() => seek(line.time)}
                      onLongPress={() => setShareLineIdx(idx)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.lyricLine,
                          {
                            color: isActive ? colors.accent : colors.textMuted,
                            opacity: isActive ? 1 : isPast ? 0.45 : 0.72,
                            fontWeight: isActive ? '800' : '600',
                            fontSize: isActive ? 19 : 16,
                          },
                        ]}
                      >
                        {line.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : plainLyrics ? (
              <Text style={[styles.plainLyricsText, { color: colors.text }]}>{plainLyrics}</Text>
            ) : (
              <Text style={[styles.lyricsEmpty, { color: colors.textMuted }]}>
                {lyricsError || 'No lyrics available for this track.'}
              </Text>
            )}
          </View>
        </ScrollView>

        <LyricCardModal
          visible={shareLineIdx !== null}
          track={currentTrack}
          lines={shareableLines}
          initialIndex={shareLineIdx ?? 0}
          onClose={() => setShareLineIdx(null)}
        />

        <QueueModal
          visible={queueOpen}
          onClose={() => setQueueOpen(false)}
        />
      </SafeAreaView>
    </Modal>
  );
}

const SCREEN_HEIGHT = Dimensions.get('window').height;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  playerPage: {
    minHeight: SCREEN_HEIGHT - 64,
    justifyContent: 'space-between',
    paddingBottom: SPACING.md,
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
  coverflowWrap: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowContainer: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  glowLayer: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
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
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  pillBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  lyricsSection: {
    marginTop: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.lg,
  },
  lyricsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  lyricsHeading: {
    fontFamily: FONT_SANS,
    fontSize: 18,
    fontWeight: '800',
  },
  lyricsHint: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '600',
  },
  karaokePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  karaokePillText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '700',
  },
  lyricsLoader: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  lyricsList: {
    gap: 12,
  },
  lyricLine: {
    fontFamily: FONT_SANS,
    lineHeight: 26,
  },
  plainLyricsText: {
    fontFamily: FONT_SANS,
    fontSize: 15,
    lineHeight: 24,
  },
  lyricsEmpty: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: SPACING.md,
  },
});
