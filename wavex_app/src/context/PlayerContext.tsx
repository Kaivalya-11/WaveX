import React, { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Track } from '../types/music';
import { CORE_TRACKS } from '../lib/mediaAssets';
import {
  fetchHistory,
  fetchLikedSongs,
  getApiBaseUrl,
  getStreamUrl,
  likeSong,
  recordHistory,
  unlikeSong,
} from '../services/api';
import { useAuth } from './AuthContext';

const LIKED_KEY = 'wavex_mobile_liked';
const HISTORY_KEY = 'wavex_mobile_history';

type RepeatMode = 'off' | 'all' | 'one';

interface PlayerContextType {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  isBuffering: boolean;
  hasError: boolean;
  errorMessage: string | null;
  progress: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  likedIds: Set<string>;
  likedTracks: Track[];
  recentlyPlayed: Track[];
  playTrack: (track: Track, trackList?: Track[]) => Promise<void>;
  togglePlay: () => Promise<void>;
  seek: (seconds: number) => Promise<void>;
  playNext: () => Promise<void>;
  playPrev: () => Promise<void>;
  setShuffle: (value: boolean) => void;
  cycleRepeat: () => void;
  toggleLike: (track: Track) => Promise<void>;
}

const PlayerContext = createContext<PlayerContextType>({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  isBuffering: false,
  hasError: false,
  errorMessage: null,
  progress: 0,
  duration: 0,
  shuffle: false,
  repeat: 'off',
  likedIds: new Set(),
  likedTracks: [],
  recentlyPlayed: [],
  playTrack: async () => {},
  togglePlay: async () => {},
  seek: async () => {},
  playNext: async () => {},
  playPrev: async () => {},
  setShuffle: () => {},
  cycleRepeat: () => {},
  toggleLike: async () => {},
});

export const usePlayer = () => useContext(PlayerContext);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { user, backendOnline } = useAuth();
  const player = useAudioPlayer(null, { updateInterval: 150 });
  const status = useAudioPlayerStatus(player);
  const handledFinishRef = useRef(false);

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>(CORE_TRACKS);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [likedTracks, setLikedTracks] = useState<Track[]>(CORE_TRACKS.slice(0, 3));
  const [recentlyPlayed, setRecentlyPlayed] = useState<Track[]>([]);

  const likedIds = new Set(likedTracks.map((t) => t.id));
  const isPlaying = status.playing;
  const isBuffering = status.isBuffering;
  const progress = status.currentTime || 0;
  const duration = status.duration > 0 ? status.duration : currentTrack?.duration || 0;

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => {});
  }, []);

  // Load local cached likes and history, then sync with backend when online
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [savedLikes, savedHistory] = await Promise.all([
          AsyncStorage.getItem(LIKED_KEY),
          AsyncStorage.getItem(HISTORY_KEY),
        ]);
        if (savedLikes && mounted) {
          const parsed = JSON.parse(savedLikes);
          if (Array.isArray(parsed)) setLikedTracks(parsed);
        }
        if (savedHistory && mounted) {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) setRecentlyPlayed(parsed);
        }
      } catch {
        // Ignore cache errors
      }

      if (backendOnline && user.googleId) {
        try {
          const [remoteLikes, remoteHistory] = await Promise.all([
            fetchLikedSongs(user.googleId),
            fetchHistory(user.googleId),
          ]);
          if (mounted && remoteLikes.length > 0) {
            setLikedTracks(remoteLikes);
            await AsyncStorage.setItem(LIKED_KEY, JSON.stringify(remoteLikes));
          }
          if (mounted && remoteHistory.length > 0) {
            setRecentlyPlayed(remoteHistory);
            await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(remoteHistory));
          }
        } catch {
          // Keep local state if backend DB is unavailable
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [backendOnline, user.googleId]);

  const playTrack = useCallback(
    async (track: Track, trackList?: Track[]) => {
      if (trackList && trackList.length > 0) {
        setQueue(trackList);
      }

      handledFinishRef.current = false;
      setCurrentTrack(track);
      setHasError(false);
      setErrorMessage(null);

      // Update recently played locally & remotely
      setRecentlyPlayed((prev) => {
        const next = [track, ...prev.filter((t) => t.id !== track.id)].slice(0, 30);
        AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
      if (backendOnline && user.googleId) {
        recordHistory(user.googleId, track).catch(() => {});
      }

      try {
        // Always build remote stream URL from current API base so cached tracks never use stale hosts
        const streamUri =
          track.src && track.src.startsWith('file://')
            ? track.src
            : getStreamUrl(track.id);
        console.log('[WaveX Player] Loading stream:', streamUri);
        player.replace({
          uri: streamUri,
          headers: { 'ngrok-skip-browser-warning': 'true' },
          name: track.title,
        });
        player.play();

        // Prefetch next track's stream URL in background for instant skip/auto-next
        const activeList = trackList && trackList.length > 0 ? trackList : queue;
        const idx = activeList.findIndex((t) => t.id === track.id);
        const nextTrack = idx >= 0 && idx + 1 < activeList.length ? activeList[idx + 1] : null;
        if (nextTrack && (!nextTrack.src || !nextTrack.src.startsWith('file://'))) {
          fetch(`${getApiBaseUrl()}/api/stream/prefetch?videoId=${encodeURIComponent(nextTrack.id)}`).catch(() => {});
        }
      } catch (err) {
        setHasError(true);
        setErrorMessage(err instanceof Error ? err.message : 'Failed to load audio stream');
      }
    },
    [backendOnline, player, user.googleId]
  );

  const togglePlay = useCallback(async () => {
    if (!currentTrack) return;
    try {
      if (status.playing) {
        player.pause();
      } else {
        if (!status.isLoaded) {
          await playTrack(currentTrack);
        } else {
          player.play();
        }
      }
    } catch (err) {
      setHasError(true);
      setErrorMessage(err instanceof Error ? err.message : 'Playback error');
    }
  }, [currentTrack, playTrack, player, status.isLoaded, status.playing]);

  const seek = useCallback(
    async (seconds: number) => {
      try {
        await player.seekTo(Math.max(0, seconds));
      } catch {
        // Ignore seek errors while loading
      }
    },
    [player]
  );

  const playNext = useCallback(async () => {
    if (queue.length === 0) return;
    if (shuffle) {
      const idx = Math.floor(Math.random() * queue.length);
      await playTrack(queue[idx]);
      return;
    }
    const currentIndex = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : -1;
    const nextIndex = currentIndex + 1;
    if (nextIndex < queue.length) {
      await playTrack(queue[nextIndex]);
    } else if (repeat === 'all') {
      await playTrack(queue[0]);
    } else {
      player.pause();
    }
  }, [currentTrack, playTrack, player, queue, repeat, shuffle]);

  // Log playback state transitions for diagnostics
  useEffect(() => {
    if (!currentTrack) return;
    console.log(
      `[WaveX Player] ${currentTrack.id} | loaded=${status.isLoaded} playing=${status.playing} buf=${status.isBuffering} state=${status.playbackState} wait=${status.reasonForWaitingToPlay} dur=${status.duration}`
    );
  }, [
    currentTrack,
    status.isLoaded,
    status.playing,
    status.isBuffering,
    status.playbackState,
    status.reasonForWaitingToPlay,
    status.duration,
  ]);

  // Handle track completion
  useEffect(() => {
    if (status.didJustFinish && !handledFinishRef.current) {
      handledFinishRef.current = true;
      if (repeat === 'one') {
        player.seekTo(0).then(() => player.play()).catch(() => {});
        handledFinishRef.current = false;
      } else {
        playNext().catch(() => {});
      }
    } else if (!status.didJustFinish) {
      handledFinishRef.current = false;
    }
  }, [playNext, player, repeat, status.didJustFinish]);

  const playPrev = useCallback(async () => {
    if (progress > 3) {
      await seek(0);
      return;
    }
    if (queue.length === 0) return;
    const currentIndex = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : 0;
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;
    await playTrack(queue[prevIndex]);
  }, [currentTrack, playTrack, progress, queue, seek]);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const toggleLike = useCallback(
    async (track: Track) => {
      const exists = likedIds.has(track.id);
      const next = exists ? likedTracks.filter((t) => t.id !== track.id) : [track, ...likedTracks];
      setLikedTracks(next);
      AsyncStorage.setItem(LIKED_KEY, JSON.stringify(next)).catch(() => {});

      if (backendOnline && user.googleId) {
        try {
          if (exists) {
            await unlikeSong(user.googleId, track.id);
          } else {
            await likeSong(user.googleId, track);
          }
        } catch {
          // Local cache already updated
        }
      }
    },
    [backendOnline, likedIds, likedTracks, user.googleId]
  );

  return (
    <PlayerContext.Provider
      value={{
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
        likedTracks,
        recentlyPlayed,
        playTrack,
        togglePlay,
        seek,
        playNext,
        playPrev,
        setShuffle,
        cycleRepeat,
        toggleLike,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
