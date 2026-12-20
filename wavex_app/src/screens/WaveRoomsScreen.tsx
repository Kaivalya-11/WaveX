import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Broadcast,
  Pause,
  Play,
  ShareNetwork,
  SignOut,
  SkipBack,
  SkipForward,
  UsersThree,
} from 'phosphor-react-native';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { CORE_TRACKS, getHighResCoverUrl } from '../lib/mediaAssets';
import {
  WaveRoomState,
  createWaveRoom,
  fetchWaveRoom,
  joinWaveRoom,
  leaveWaveRoom,
  sendRoomReaction,
  syncWaveRoom,
} from '../services/api';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { formatDuration } from '../components/TrackRow';

const REACTION_EMOJIS = ['🔥', '❤️', '🎧', '✨', '🙌'] as const;

export function WaveRoomsScreen() {
  const { user } = useAuth();
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    playTrack,
    togglePlay,
    seek,
    playNext,
    playPrev,
  } = usePlayer();
  const { colors } = useTheme();

  const [room, setRoom] = useState<WaveRoomState | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cardStyle = getCardStyle(colors);
  const myId = user.googleId || `guest-${user.name}`;
  const isHost = Boolean(room && room.hostId === myId);

  const stateRef = useRef({ currentTrack, isPlaying, progress });
  stateRef.current = { currentTrack, isPlaying, progress };

  const handleHostRoom = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const seedTrack = currentTrack || CORE_TRACKS[0];
      if (!currentTrack) {
        await playTrack(seedTrack, CORE_TRACKS);
      }
      const created = await createWaveRoom({
        hostId: myId,
        hostName: user.name,
        avatar: user.avatar,
        track: seedTrack,
        isPlaying: currentTrack ? isPlaying : true,
        position: currentTrack ? progress : 0,
      });
      setRoom(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start WaveRoom.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async () => {
    const clean = joinCode.trim().toUpperCase();
    if (clean.length < 4) {
      setErrorMsg('Enter a valid 6-character room code.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const joined = await joinWaveRoom({
        code: clean,
        userId: myId,
        userName: user.name,
        avatar: user.avatar,
      });
      setRoom(joined);
      if (joined.track) {
        await playTrack(joined.track);
        if (joined.position > 1) {
          setTimeout(() => seek(joined.position), 600);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Room not found.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeaveRoom = async () => {
    if (!room) return;
    const code = room.code;
    setRoom(null);
    leaveWaveRoom(code, myId).catch(() => {});
  };

  const handleShareCode = async () => {
    if (!room) return;
    await Share.share({
      message: `Join my WaveX Listening Party! Open WaveRooms and enter code: ${room.code}`,
    });
  };

  const handleReact = async (emoji: string) => {
    if (!room) return;
    try {
      await sendRoomReaction(room.code, { emoji, userName: user.name });
      const fresh = await fetchWaveRoom(room.code, {
        userId: myId,
        userName: user.name,
        avatar: user.avatar,
      });
      setRoom(fresh);
    } catch {
      // Ignore transient reaction errors
    }
  };

  // Host: push playback updates immediately when track or play state changes
  useEffect(() => {
    if (!room || !isHost || !currentTrack) return;
    syncWaveRoom(room.code, {
      hostId: myId,
      track: currentTrack,
      isPlaying,
      position: stateRef.current.progress,
    })
      .then(setRoom)
      .catch(() => {});
  }, [room?.code, isHost, currentTrack?.id, isPlaying]);

  // Poll room state (1.8s): Host sends position heartbeat, Listener stays synced
  useEffect(() => {
    if (!room?.code) return;
    const code = room.code;

    const timer = setInterval(async () => {
      try {
        if (isHost) {
          const updated = await syncWaveRoom(code, {
            hostId: myId,
            track: stateRef.current.currentTrack,
            isPlaying: stateRef.current.isPlaying,
            position: stateRef.current.progress,
          });
          setRoom(updated);
          return;
        }

        const remote = await fetchWaveRoom(code, {
          userId: myId,
          userName: user.name,
          avatar: user.avatar,
        });
        setRoom(remote);

        if (remote.track && remote.track.id !== stateRef.current.currentTrack?.id) {
          await playTrack(remote.track);
          if (remote.position > 1) {
            setTimeout(() => seek(remote.position), 500);
          }
          return;
        }

        if (remote.track && remote.isPlaying !== stateRef.current.isPlaying) {
          await togglePlay();
        }

        if (
          remote.track &&
          remote.isPlaying &&
          Math.abs(remote.position - stateRef.current.progress) > 2.8
        ) {
          await seek(remote.position);
        }
      } catch {
        // Room ended or network blip
      }
    }, 1800);

    return () => clearInterval(timer);
  }, [room?.code, isHost, myId, user.name, user.avatar]);

  if (!room) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.bg }]}
        contentContainerStyle={styles.lobbyContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>SYNCED LISTENING PARTIES</Text>
        <Text style={[styles.heading, { color: colors.text }]}>WaveRooms</Text>

        {errorMsg && (
          <View style={[styles.errorBox, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMsg}</Text>
          </View>
        )}

        {/* Host Card */}
        <View style={[styles.card, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardTitleRow}>
            <View style={[styles.badgeIcon, { backgroundColor: colors.accent }]}>
              <Broadcast size={18} color={colors.textOnAccent} weight="bold" />
            </View>
            <View style={styles.flex1}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Host a Listening Party</Text>
              <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                Friends hear the exact beat, play, pause & skips in real time.
              </Text>
            </View>
          </View>

          {currentTrack && (
            <View style={[styles.previewTrack, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
              <Image
                source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
                style={styles.previewCover}
              />
              <View style={styles.flex1}>
                <Text style={[styles.previewTitle, { color: colors.text }]} numberOfLines={1}>
                  {currentTrack.title}
                </Text>
                <Text style={[styles.previewArtist, { color: colors.textMuted }]} numberOfLines={1}>
                  {currentTrack.artist}
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
            onPress={handleHostRoom}
            disabled={busy}
            activeOpacity={0.85}
          >
            {busy ? (
              <ActivityIndicator size="small" color={colors.textOnAccent} />
            ) : (
              <>
                <Broadcast size={18} color={colors.textOnAccent} weight="bold" />
                <Text style={[styles.primaryBtnText, { color: colors.textOnAccent }]}>
                  Start WaveRoom
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Join Card */}
        <View style={[styles.card, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardTitleRow}>
            <View style={[styles.badgeIcon, { backgroundColor: colors.surfaceCard, borderWidth: 1, borderColor: colors.border }]}>
              <UsersThree size={18} color={colors.accent} weight="duotone" />
            </View>
            <View style={styles.flex1}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Join with Room Code</Text>
              <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                Enter the 6-character code shared by your friend.
              </Text>
            </View>
          </View>

          <View style={styles.joinRow}>
            <TextInput
              value={joinCode}
              onChangeText={(t) => setJoinCode(t.toUpperCase())}
              placeholder="WX4K9P"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="characters"
              maxLength={6}
              style={[
                styles.codeInput,
                {
                  backgroundColor: colors.surfaceCard,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
            />
            <TouchableOpacity
              style={[styles.joinBtn, { backgroundColor: colors.accent }]}
              onPress={handleJoinRoom}
              disabled={busy}
              activeOpacity={0.85}
            >
              <Text style={[styles.joinBtnText, { color: colors.textOnAccent }]}>Join</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  const activeTrack = room.track || currentTrack;
  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.lobbyContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Room Header */}
      <View style={styles.roomTopRow}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.accent }]}>
            {isHost ? 'HOSTING LIVE' : `SYNCED WITH ${room.hostName.toUpperCase()}`}
          </Text>
          <Text style={[styles.roomCodeTitle, { color: colors.text }]}>Room {room.code}</Text>
        </View>

        <View style={styles.roomActions}>
          <TouchableOpacity
            onPress={handleShareCode}
            style={[styles.circleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <ShareNetwork size={18} color={colors.accent} weight="bold" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleLeaveRoom}
            style={[styles.circleBtn, { backgroundColor: colors.surface, borderColor: colors.danger + '55' }]}
          >
            <SignOut size={18} color={colors.danger} weight="bold" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Synced Player Card */}
      {activeTrack && (
        <View style={[styles.card, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Image
            source={{ uri: getHighResCoverUrl(activeTrack.cover, activeTrack.id) }}
            style={styles.roomCover}
          />
          <Text style={[styles.roomTrackTitle, { color: colors.text }]} numberOfLines={1}>
            {activeTrack.title}
          </Text>
          <Text style={[styles.roomTrackArtist, { color: colors.textMuted }]} numberOfLines={1}>
            {activeTrack.artist}
          </Text>

          <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.accent, width: `${pct}%` }]} />
          </View>
          <View style={styles.timeRow}>
            <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatDuration(progress)}</Text>
            <Text style={[styles.timeText, { color: colors.textMuted }]}>{formatDuration(duration)}</Text>
          </View>

          {isHost ? (
            <View style={styles.transportRow}>
              <TouchableOpacity onPress={playPrev} hitSlop={10}>
                <SkipBack size={24} color={colors.text} weight="fill" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={togglePlay}
                style={[styles.hostPlayBtn, { backgroundColor: colors.accent }]}
              >
                {isPlaying ? (
                  <Pause size={22} color={colors.textOnAccent} weight="fill" />
                ) : (
                  <Play size={22} color={colors.textOnAccent} weight="fill" />
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={playNext} hitSlop={10}>
                <SkipForward size={24} color={colors.text} weight="fill" />
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={[styles.listenerHint, { color: colors.textMuted }]}>
              Playback is controlled by {room.hostName}
            </Text>
          )}
        </View>
      )}

      {/* Listeners */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.eyebrow }]}>
          LISTENING NOW ({room.listeners.length})
        </Text>
        <View style={styles.listenersWrap}>
          {room.listeners.map((l) => (
            <View
              key={l.id}
              style={[styles.listenerPill, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}
            >
              {l.avatar ? <Image source={{ uri: l.avatar }} style={styles.listenerAvatar} /> : null}
              <Text style={[styles.listenerName, { color: colors.text }]} numberOfLines={1}>
                {l.name}
                {l.isHost ? ' (Host)' : ''}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Live Reactions */}
      <View style={[styles.card, cardStyle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.eyebrow }]}>LIVE REACTIONS</Text>
        <View style={styles.reactionsBar}>
          {REACTION_EMOJIS.map((emoji) => (
            <TouchableOpacity
              key={emoji}
              onPress={() => handleReact(emoji)}
              style={[styles.emojiBtn, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}
              activeOpacity={0.75}
            >
              <Text style={styles.emojiText}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {room.reactions.length > 0 && (
          <View style={styles.feedWrap}>
            {room.reactions.slice(-4).reverse().map((r) => (
              <Text key={r.id} style={[styles.feedItem, { color: colors.textMuted }]}>
                {r.emoji} {r.userName}
              </Text>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  lobbyContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 155,
    gap: SPACING.md,
  },
  eyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  heading: {
    fontFamily: FONT_SANS,
    fontSize: 28,
    fontWeight: '800',
  },
  errorBox: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  errorText: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badgeIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex1: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: FONT_SANS,
    fontSize: 16,
    fontWeight: '800',
  },
  cardSub: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginTop: 2,
  },
  previewTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  previewCover: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
  },
  previewTitle: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '700',
  },
  previewArtist: {
    fontFamily: FONT_SANS,
    fontSize: 12,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADIUS.full,
  },
  primaryBtnText: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '800',
  },
  joinRow: {
    flexDirection: 'row',
    gap: 10,
  },
  codeInput: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONT_SANS,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 3,
    textAlign: 'center',
  },
  joinBtn: {
    paddingHorizontal: 22,
    height: 48,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinBtnText: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '800',
  },
  roomTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roomCodeTitle: {
    fontFamily: FONT_SANS,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1,
  },
  roomActions: {
    flexDirection: 'row',
    gap: 10,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomCover: {
    width: 170,
    height: 170,
    borderRadius: RADIUS.xl,
    alignSelf: 'center',
  },
  roomTrackTitle: {
    fontFamily: FONT_SANS,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  roomTrackArtist: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: -10,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  timeText: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '600',
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  hostPlayBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listenerHint: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionLabel: {
    fontFamily: FONT_SANS,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  listenersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  listenerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  listenerAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  listenerName: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    maxWidth: 130,
  },
  reactionsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  emojiBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 20,
  },
  feedWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  feedItem: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
});
