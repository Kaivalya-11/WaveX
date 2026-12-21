"use client";

import React, { createContext, useContext, useRef, useState, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { useNotification } from "./NotificationContext";
import { API_BASE_URL, searchTracks } from "../services/api";
import { Track } from "@/types/music";
import { CORE_TRACKS, getFallbackCover } from "@/lib/mediaAssets";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface PlayerContextType {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  togglePlay: () => void;
  playTrack: (track: Track, trackList?: Track[]) => void;
  progress: number;
  duration: number;
  seek: (time: number) => void;
  shuffle: boolean;
  setShuffle: (shuffle: boolean) => void;
  repeat: "off" | "all" | "one";
  setRepeat: (repeat: "off" | "all" | "one") => void;
  sleepTimerRemaining: number | null;
  setSleepTimer: (minutes: number | null) => void;
  playNextInQueue: (track: Track) => void;
  moveQueueItem: (fromIndex: number, toIndex: number) => void;
  removeFromQueue: (trackId: string) => void;
  liked: Set<string>;
  likedTracks: Track[];
  toggleLike: (track: Track) => void;
  recentlyPlayed: Track[];
  playNext: () => void;
  playPrev: () => void;
  isBuffering: boolean;
  hasError: boolean;
  volume: number;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  setIsMuted: (isMuted: boolean) => void;
  registerBlobUrl?: (trackId: string, url: string) => void;
}

const PlayerContext = createContext<PlayerContextType>({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  togglePlay: () => { },
  playTrack: () => { },
  progress: 0,
  duration: 0,
  seek: () => { },
  shuffle: false,
  setShuffle: () => { },
  repeat: "off",
  setRepeat: () => { },
  sleepTimerRemaining: null,
  setSleepTimer: () => { },
  playNextInQueue: () => { },
  moveQueueItem: () => { },
  removeFromQueue: () => { },
  liked: new Set(),
  likedTracks: [],
  toggleLike: () => { },
  recentlyPlayed: [],
  playNext: () => { },
  playPrev: () => { },
  isBuffering: false,
  hasError: false,
  volume: 1,
  setVolume: () => { },
  isMuted: false,
  setIsMuted: () => { },
});

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const activeEngineRef = useRef<'html5' | 'youtube'>('html5');
  const backendAvailableRef = useRef<boolean>(true);
  const pendingYtVideoRef = useRef<{ id: string; track: Track } | null>(null);

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const currentTrackRef = useRef<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "all" | "one">("off");
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState<number | null>(null);
  const preFadeVolumeRef = useRef<number>(1);
  const { currentUser } = useAuth();
  const { showPrompt } = useNotification();

  const [likedTracks, setLikedTracks] = useState<Track[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem("wavex_liked_songs");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch { }
    }
    return CORE_TRACKS;
  });

  const [liked, setLiked] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem("wavex_liked_songs");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return new Set(parsed.map((item: any) => item.trackId || item.id));
          }
        }
      } catch { }
    }
    return new Set(CORE_TRACKS.map(t => t.id));
  });

  const [recentlyPlayed, setRecentlyPlayed] = useState<Track[]>([]);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const playRequestIdRef = useRef(0);
  const handleNextRef = useRef<() => void>(() => { });

  // Keep currentTrackRef in sync
  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  // Fetch user data from DB on load and sync with local storage
  useEffect(() => {
    if (currentUser) {
      fetch(`${API_BASE_URL}/api/likes?userId=${currentUser.uid}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            const mapped: Track[] = data.map((item: any) => ({
              id: item.trackId || item.id,
              trackId: item.trackId || item.id,
              title: item.title || 'Unknown Title',
              artist: item.artist || 'Unknown Artist',
              album: item.album || 'Single',
              duration: item.duration || 213,
              cover: item.cover || getFallbackCover(item.trackId || item.id),
              src: item.src || `/api/stream?videoId=${item.trackId || item.id}`,
              dateAdded: item.dateAdded || 'Recently',
            }));
            setLikedTracks(mapped);
            setLiked(new Set(mapped.map(t => t.id)));
            try {
              localStorage.setItem("wavex_liked_songs", JSON.stringify(mapped));
            } catch { }
          }
        })
        .catch(err => console.warn('[WaveX Player] Likes sync notice:', err.message));

      fetch(`${API_BASE_URL}/api/history?userId=${currentUser.uid}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setRecentlyPlayed(data);
          }
        })
        .catch(err => console.warn('[WaveX Player] History sync notice:', err.message));
    }
  }, [currentUser]);

  // ================= 1. YOUTUBE WEB ENGINE INITIALIZATION =================
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initYouTubePlayer = () => {
      if (!window.YT || !window.YT.Player) return;
      if (ytPlayerRef.current) return;

      try {
        ytPlayerRef.current = new window.YT.Player('wavex-yt-player', {
          height: '1',
          width: '1',
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            origin: window.location.origin,
          },
          events: {
            onReady: (event: any) => {
              console.log('[WaveX Player] Authorized YouTube Web Engine Ready');
              if (event.target) {
                event.target.setVolume(isMuted ? 0 : volume * 100);
                if (isMuted) event.target.mute();
              }
              if (pendingYtVideoRef.current) {
                const { id, track } = pendingYtVideoRef.current;
                pendingYtVideoRef.current = null;
                playWithYouTubeEngine(id, track);
              }
            },
            onStateChange: (event: any) => {
              if (activeEngineRef.current !== 'youtube') return;
              const state = event.data;
              // YT.PlayerState: PLAYING=1, PAUSED=2, BUFFERING=3, ENDED=0, CUED=5
              if (state === 1) {
                setIsPlaying(true);
                setIsBuffering(false);
                setHasError(false);
              } else if (state === 2) {
                setIsPlaying(false);
                setIsBuffering(false);
              } else if (state === 3) {
                setIsBuffering(true);
              } else if (state === 0) {
                setIsPlaying(false);
                handleNextRef.current();
              }
            },
            onError: (event: any) => {
              if (activeEngineRef.current !== 'youtube') return;
              console.warn('[WaveX Player] YouTube Engine Error Code:', event.data);
              setIsPlaying(false);
              setIsBuffering(false);
              setHasError(true);
            },
          },
        });
      } catch (err) {
        console.warn('[WaveX Player] YouTube player init notice:', err);
      }
    };

    if (!window.YT) {
      const prevOnReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevOnReady) prevOnReady();
        initYouTubePlayer();
      };
      if (!document.getElementById('wavex-yt-iframe-script')) {
        const tag = document.createElement('script');
        tag.id = 'wavex-yt-iframe-script';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    } else {
      initYouTubePlayer();
    }

    return () => {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
        try { ytPlayerRef.current.destroy(); } catch { }
      }
    };
  }, []);

  // Poll progress when YouTube engine is playing
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && activeEngineRef.current === 'youtube') {
      interval = setInterval(() => {
        if (ytPlayerRef.current && typeof ytPlayerRef.current.getCurrentTime === 'function') {
          const cur = ytPlayerRef.current.getCurrentTime() || 0;
          const dur = ytPlayerRef.current.getDuration() || 0;
          setProgress(cur);
          if (dur > 0) {
            setDuration(dur);
          }
        }
      }, 250);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  // ================= 2. YOUTUBE ENGINE DISPATCHER =================
  const playWithYouTubeEngine = (videoId: string, track: Track) => {
    activeEngineRef.current = 'youtube';

    // Pause and clear HTML5 audio element
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }

    if (ytPlayerRef.current && typeof ytPlayerRef.current.loadVideoById === 'function') {
      console.log(`[WaveX Player] Playing via YouTube Web Engine: "${track.title}" (${videoId})`);
      ytPlayerRef.current.loadVideoById({
        videoId: videoId,
        startSeconds: 0,
      });
      ytPlayerRef.current.playVideo();
      setDuration(track.duration || 0);
      setIsPlaying(true);
      setIsBuffering(false);
      setHasError(false);

      if (currentUser) {
        fetch(`${API_BASE_URL}/api/history`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.uid, track })
        }).catch(err => console.warn("History sync notice:", err));
      }
    } else {
      console.log(`[WaveX Player] Queuing YouTube engine playback for "${track.title}" (${videoId})`);
      pendingYtVideoRef.current = { id: videoId, track };
      setIsBuffering(true);
    }
  };

  // ================= 3. HTML5 AUDIO ENGINE INITIALIZATION =================
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const audio = new Audio();
    audioRef.current = audio;
    audio.volume = isMuted ? 0 : volume;
    audio.muted = isMuted;

    const onPlay = () => {
      if (activeEngineRef.current === 'html5') {
        setIsPlaying(true);
      }
    };
    const onPause = () => {
      if (activeEngineRef.current === 'html5') {
        setIsPlaying(false);
      }
    };
    const onWaiting = () => {
      if (activeEngineRef.current === 'html5') {
        setIsBuffering(true);
      }
    };
    const onPlaying = () => {
      if (activeEngineRef.current === 'html5') {
        setIsBuffering(false);
        setHasError(false);
      }
    };
    const onEnded = () => {
      if (activeEngineRef.current === 'html5') {
        setIsPlaying(false);
        handleNextRef.current();
      }
    };
    const onLoadedMetadata = () => {
      if (activeEngineRef.current === 'html5') {
        setDuration(audio.duration || 0);
      }
    };
    const onTimeUpdate = () => {
      if (activeEngineRef.current === 'html5') {
        setProgress(audio.currentTime);
      }
    };
    const onError = () => {
      if (activeEngineRef.current !== 'html5') return;
      if (!audio.src || audio.src === '' || audio.src === window.location.href) {
        return;
      }

      console.warn(`[WaveX Player] HTML5 Audio encountered stream error for: ${audio.src}`);

      // If this track has a valid 11-char YouTube ID, activate the YouTube Web Engine immediately
      const activeTrack = currentTrackRef.current;
      const trackId = activeTrack?.id || (activeTrack as any)?.trackId;

      if (trackId && YOUTUBE_ID_REGEX.test(trackId)) {
        console.log(`[WaveX Player] Seamlessly activating YouTube Web Audio Engine for "${activeTrack?.title || trackId}"`);
        backendAvailableRef.current = false;
        playWithYouTubeEngine(trackId, activeTrack!);
        return;
      }

      setIsPlaying(false);
      setIsBuffering(false);
      setHasError(true);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('error', onError);
      audio.pause();
    };
  }, []);

  // Sync volume and mute changes to both audio engines
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
    if (ytPlayerRef.current && typeof ytPlayerRef.current.setVolume === 'function') {
      ytPlayerRef.current.setVolume(isMuted ? 0 : volume * 100);
      if (isMuted) {
        ytPlayerRef.current.mute();
      } else {
        ytPlayerRef.current.unMute();
      }
    }
  }, [volume, isMuted]);

  // ================= 4. PLAYER CONTROLS =================
  const togglePlay = () => {
    if (!currentTrack) return;
    if (hasError) {
      playTrack(currentTrack, queue);
      return;
    }

    if (activeEngineRef.current === 'youtube') {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.getPlayerState === 'function') {
        const state = ytPlayerRef.current.getPlayerState();
        if (state === 1) { // Currently playing
          ytPlayerRef.current.pauseVideo();
        } else {
          ytPlayerRef.current.playVideo();
        }
      }
      return;
    }

    if (audioRef.current) {
      if (audioRef.current.paused) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            if (err.name !== 'AbortError') {
              console.warn("[WaveX Player] Toggle play error:", err.message || err);
            }
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  };

  const seek = (time: number) => {
    if (!Number.isFinite(time)) return;

    if (activeEngineRef.current === 'youtube') {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.seekTo === 'function') {
        ytPlayerRef.current.seekTo(time, true);
        setProgress(time);
      }
      return;
    }

    if (audioRef.current) {
      try {
        audioRef.current.currentTime = Math.max(0, Math.min(time, duration || time));
        setProgress(time);
      } catch (e) {
        console.warn("[WaveX Player] Seek error:", e);
      }
    }
  };

  const playTrack = (track: Track, trackList: Track[] = []) => {
    if (!track) return;
    const trackId = track.id || (track as any).trackId;
    if (!trackId) return;

    const normalizedTrack: Track = {
      ...track,
      id: trackId,
      trackId: trackId,
    };

    setRecentlyPlayed(prevHistory => {
      const remainingHistory = prevHistory.filter(t => t.id !== trackId && (t as any).trackId !== trackId);
      return [normalizedTrack, ...remainingHistory].slice(0, 10);
    });

    setProgress(0);
    setQueue(trackList.length > 0 ? trackList : [normalizedTrack]);

    // Check if user is clicking currently playing track to toggle
    if (currentTrack?.id === trackId) {
      if (hasError) {
        // Retry playing
      } else if (isBuffering) {
        return;
      } else {
        togglePlay();
        return;
      }
    }

    setCurrentTrack(normalizedTrack);
    setHasError(false);
    setIsBuffering(true);

    const isYouTubeId = YOUTUBE_ID_REGEX.test(trackId);

    // If backend streaming previously failed or if this is a direct YouTube ID and backend is unavailable,
    // play directly via the YouTube Web Engine
    if (isYouTubeId && !backendAvailableRef.current) {
      playWithYouTubeEngine(trackId, normalizedTrack);
      return;
    }

    // Attempt HTML5 streaming
    activeEngineRef.current = 'html5';
    if (ytPlayerRef.current && typeof ytPlayerRef.current.pauseVideo === 'function') {
      try { ytPlayerRef.current.pauseVideo(); } catch { }
    }

    if (audioRef.current) {
      const streamUrl = `/api/stream?videoId=${encodeURIComponent(trackId)}`;
      const requestId = ++playRequestIdRef.current;

      let effectiveVolume = volume;
      if (volume <= 0.01 && !isMuted) {
        effectiveVolume = 1;
        setVolume(1);
      }

      audioRef.current.src = streamUrl;
      audioRef.current.volume = isMuted ? 0 : effectiveVolume;
      audioRef.current.muted = isMuted;
      audioRef.current.load();
      setDuration(normalizedTrack.duration || 0);

      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (requestId !== playRequestIdRef.current) return;
            console.log("[WaveX Player] Play started successfully:", normalizedTrack.title);
            setIsPlaying(true);
            setIsBuffering(false);
            setHasError(false);
            if (currentUser) {
              fetch(`${API_BASE_URL}/api/history`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.uid, track: normalizedTrack })
              }).catch(err => console.warn("History sync failed", err));
            }
          })
          .catch(err => {
            if (requestId !== playRequestIdRef.current) return;
            if (err.name === 'AbortError') return;

            console.warn(`[WaveX Player] HTML5 play rejected for "${normalizedTrack.title}". Checking YouTube Engine...`);
            if (isYouTubeId) {
              backendAvailableRef.current = false;
              playWithYouTubeEngine(trackId, normalizedTrack);
            } else {
              setIsPlaying(false);
              setIsBuffering(false);
              setHasError(true);
            }
          });
      }
    }
  };

  const handleNext = async () => {
    if (!queue.length) return;
    let nextIndex = queue.findIndex((t) => t.id === currentTrack?.id);
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = nextIndex + 1;
    }

    if (nextIndex >= queue.length) {
      if (repeat === "all") {
        nextIndex = 0;
      } else if (currentTrack) {
        const existing = new Set(queue.map((t) => t.id));
        const seedArtist = (currentTrack.artist || "").split(/,|•|&|ft\.|feat\./i)[0].trim();
        const query = seedArtist ? `${seedArtist} hits` : currentTrack.title;
        try {
          const found = await searchTracks(query);
          let fresh = found.filter((t) => !existing.has(t.id)).slice(0, 6);
          if (fresh.length === 0) fresh = CORE_TRACKS.filter((t) => !existing.has(t.id));
          if (fresh.length > 0) {
            playTrack(fresh[0], [...queue, ...fresh]);
            return;
          }
        } catch {
          const fallback = CORE_TRACKS.filter((t) => !existing.has(t.id));
          if (fallback.length > 0) {
            playTrack(fallback[0], [...queue, ...fallback]);
            return;
          }
        }
        return;
      } else {
        return;
      }
    }
    playTrack(queue[nextIndex], queue);
  };

  const setSleepTimer = (minutes: number | null) => {
    if (!minutes || minutes <= 0) {
      setSleepTimerRemaining(null);
      setVolume(preFadeVolumeRef.current || 1);
      return;
    }
    preFadeVolumeRef.current = volume || 1;
    setSleepTimerRemaining(Math.round(minutes * 60));
  };

  useEffect(() => {
    if (sleepTimerRemaining === null) return;
    const timer = setInterval(() => {
      setSleepTimerRemaining((prev) => {
        if (prev === null) return null;
        const next = prev - 1;
        if (next <= 0) {
          if (isPlaying) togglePlay();
          setVolume(preFadeVolumeRef.current || 1);
          return null;
        }
        if (next <= 30) {
          setVolume(Math.max(0.02, (preFadeVolumeRef.current || 1) * (next / 30)));
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepTimerRemaining !== null]);

  const playNextInQueue = (track: Track) => {
    if (!currentTrack) {
      playTrack(track);
      return;
    }
    if (track.id === currentTrack.id) return;
    setQueue((prev) => {
      const cleaned = prev.filter((t) => t.id !== track.id);
      const curIdx = cleaned.findIndex((t) => t.id === currentTrack.id);
      const next = [...cleaned];
      next.splice(curIdx >= 0 ? curIdx + 1 : 0, 0, track);
      return next;
    });
    showPrompt(`Queued "${track.title}" next`, "success");
  };

  const moveQueueItem = (fromIndex: number, toIndex: number) => {
    setQueue((prev) => {
      if (fromIndex < 0 || toIndex < 0 || fromIndex >= prev.length || toIndex >= prev.length || fromIndex === toIndex) {
        return prev;
      }
      const next = [...prev];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
      return next;
    });
  };

  const removeFromQueue = (trackId: string) => {
    setQueue((prev) => prev.filter((t) => t.id !== trackId));
  };

  const handlePrev = () => {
    if (!queue.length) return;
    let prevIndex = queue.findIndex((t) => t.id === currentTrack?.id) - 1;
    if (prevIndex < 0) prevIndex = 0;
    playTrack(queue[prevIndex], queue);
  };

  useEffect(() => {
    handleNextRef.current = handleNext;
  });

  const toggleLike = (track: Track) => {
    if (!track) return;
    const trackId = track.id || (track as any).trackId;
    if (!trackId) return;

    const normalizedTrack: Track = {
      ...track,
      id: trackId,
      trackId: trackId,
      cover: track.cover || getFallbackCover(trackId),
      dateAdded: (track as any).dateAdded || 'Just now',
      album: track.album || 'Single',
    };

    const isCurrentlyLiked = liked.has(trackId);

    // 1. Immediately update fast O(1) set
    setLiked((prev) => {
      const next = new Set(prev);
      if (isCurrentlyLiked) {
        next.delete(trackId);
      } else {
        next.add(trackId);
      }
      return next;
    });

    // 2. Immediately update full liked tracks playlist and persist locally
    setLikedTracks((prev) => {
      let next: Track[];
      if (isCurrentlyLiked) {
        next = prev.filter(t => (t.id || (t as any).trackId) !== trackId);
      } else {
        next = [normalizedTrack, ...prev.filter(t => (t.id || (t as any).trackId) !== trackId)];
      }
      try {
        localStorage.setItem("wavex_liked_songs", JSON.stringify(next));
      } catch { }
      return next;
    });

    // 3. User feedback notification toast
    if (isCurrentlyLiked) {
      showPrompt(`Removed "${track.title}" from Liked Songs`, 'info');
    } else {
      showPrompt(`Added "${track.title}" to Liked Songs`, 'success');
    }

    // 4. Background DB synchronization when signed in
    if (currentUser) {
      if (isCurrentlyLiked) {
        fetch(`${API_BASE_URL}/api/likes/${trackId}?userId=${currentUser.uid}`, {
          method: 'DELETE'
        }).catch(err => console.warn('Delete like sync notice:', err.message));
      } else {
        fetch(`${API_BASE_URL}/api/likes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.uid, track: normalizedTrack })
        }).catch(err => console.warn('Add like sync notice:', err.message));
      }
    }
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        togglePlay,
        playTrack,
        progress,
        duration,
        seek,
        shuffle,
        setShuffle,
        repeat,
        setRepeat,
        sleepTimerRemaining,
        setSleepTimer,
        playNextInQueue,
        moveQueueItem,
        removeFromQueue,
        liked,
        likedTracks,
        toggleLike,
        recentlyPlayed,
        playNext: handleNext,
        playPrev: handlePrev,
        isBuffering,
        hasError,
        volume,
        setVolume,
        isMuted,
        setIsMuted
      }}
    >
      {children}
      {/* Hidden Authorized YouTube Web Player Host */}
      <div
        id="wavex-yt-host"
        aria-hidden="true"
        style={{
          position: 'fixed',
          bottom: -9999,
          right: -9999,
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <div id="wavex-yt-player" />
      </div>
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => useContext(PlayerContext);
