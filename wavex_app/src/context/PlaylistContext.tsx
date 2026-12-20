import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Playlist, Track } from '../types/music';
import {
  addDownloadApi,
  addTrackToPlaylistApi,
  createPlaylistApi,
  deletePlaylistApi,
  fetchDownloads,
  fetchLyrics,
  fetchPlaylists,
  getDownloadUrl,
  removeDownloadApi,
  removeTrackFromPlaylistApi,
} from '../services/api';
import { useAuth } from './AuthContext';

const PLAYLISTS_KEY = 'wavex_mobile_playlists';
const DOWNLOADS_KEY = 'wavex_mobile_downloads';

interface PlaylistContextType {
  playlists: Playlist[];
  downloads: Track[];
  downloadingIds: Set<string>;
  loading: boolean;
  refreshLibrary: () => Promise<void>;
  createPlaylist: (name: string) => Promise<Playlist | null>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  addTrackToPlaylist: (playlistId: string, track: Track) => Promise<void>;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  addDownload: (track: Track) => Promise<void>;
  removeDownload: (trackId: string) => Promise<void>;
}

const PlaylistContext = createContext<PlaylistContextType>({
  playlists: [],
  downloads: [],
  downloadingIds: new Set(),
  loading: false,
  refreshLibrary: async () => {},
  createPlaylist: async () => null,
  deletePlaylist: async () => {},
  addTrackToPlaylist: async () => {},
  removeTrackFromPlaylist: async () => {},
  addDownload: async () => {},
  removeDownload: async () => {},
});

export const usePlaylists = () => useContext(PlaylistContext);

function getDownloadsDir(): Directory {
  const dir = new Directory(Paths.document, 'wavex_downloads');
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

export function PlaylistProvider({ children }: { children: ReactNode }) {
  const { user, backendOnline } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [downloads, setDownloads] = useState<Track[]>([]);
  const [downloadingIds, setDownloadingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const refreshLibrary = useCallback(async () => {
    setLoading(true);
    let localDownloads: Track[] = [];
    try {
      const [cachedPl, cachedDl] = await Promise.all([
        AsyncStorage.getItem(PLAYLISTS_KEY),
        AsyncStorage.getItem(DOWNLOADS_KEY),
      ]);
      if (cachedPl) {
        const parsed = JSON.parse(cachedPl);
        if (Array.isArray(parsed)) setPlaylists(parsed);
      }
      if (cachedDl) {
        const parsed = JSON.parse(cachedDl);
        if (Array.isArray(parsed)) {
          localDownloads = parsed;
          setDownloads(parsed);
        }
      }
    } catch {
      // Ignore cache read error
    }

    if (backendOnline && user.googleId) {
      try {
        const [pl, dl] = await Promise.all([
          fetchPlaylists(user.googleId),
          fetchDownloads(user.googleId),
        ]);
        setPlaylists(pl);
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(pl));
        if (dl.length > 0) {
          // Preserve local file:// URIs if already downloaded on device
          const localMap = new Map(localDownloads.map((t) => [t.id, t.src]));
          const merged = dl.map((remote) => {
            const localSrc = localMap.get(remote.id);
            return localSrc && localSrc.startsWith('file://')
              ? { ...remote, src: localSrc }
              : remote;
          });
          setDownloads(merged);
          await AsyncStorage.setItem(DOWNLOADS_KEY, JSON.stringify(merged));
        }
      } catch {
        // Keep cached data if backend DB is unavailable
      }
    }
    setLoading(false);
  }, [backendOnline, user.googleId]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  const createPlaylist = async (name: string): Promise<Playlist | null> => {
    const trimmed = name.trim();
    if (!trimmed) return null;

    if (backendOnline && user.googleId) {
      try {
        const created = await createPlaylistApi(user.googleId, trimmed);
        const next = [created, ...playlists];
        setPlaylists(next);
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));
        return created;
      } catch {
        // Fall through to local creation
      }
    }

    const localPl: Playlist = {
      id: `local-${Date.now()}`,
      userId: user.googleId,
      name: trimmed,
      tracks: [],
    };
    const next = [localPl, ...playlists];
    setPlaylists(next);
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));
    return localPl;
  };

  const deletePlaylist = async (playlistId: string): Promise<void> => {
    const next = playlists.filter((p) => p.id !== playlistId && p._id !== playlistId);
    setPlaylists(next);
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));
    if (backendOnline && !playlistId.startsWith('local-')) {
      deletePlaylistApi(playlistId).catch(() => {});
    }
  };

  const addTrackToPlaylist = async (playlistId: string, track: Track): Promise<void> => {
    const next = playlists.map((p) => {
      if (p.id !== playlistId && p._id !== playlistId) return p;
      const existing = p.tracks || [];
      if (existing.some((t) => (t.trackId || t.id) === track.id)) return p;
      return { ...p, tracks: [...existing, track] };
    });
    setPlaylists(next);
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));

    if (backendOnline && !playlistId.startsWith('local-')) {
      addTrackToPlaylistApi(playlistId, track).catch(() => {});
    }
  };

  const removeTrackFromPlaylist = async (playlistId: string, trackId: string): Promise<void> => {
    const next = playlists.map((p) => {
      if (p.id !== playlistId && p._id !== playlistId) return p;
      return {
        ...p,
        tracks: (p.tracks || []).filter((t) => (t.trackId || t.id) !== trackId),
      };
    });
    setPlaylists(next);
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(next));

    if (backendOnline && !playlistId.startsWith('local-')) {
      removeTrackFromPlaylistApi(playlistId, trackId).catch(() => {});
    }
  };

  const addDownload = async (track: Track): Promise<void> => {
    if (downloads.some((t) => t.id === track.id) || downloadingIds.has(track.id)) return;

    setDownloadingIds((prev) => new Set(prev).add(track.id));
    let savedTrack: Track = { ...track };

    try {
      if (Platform.OS !== 'web') {
        const dir = getDownloadsDir();
        const destFile = new File(dir, `${track.id}.m4a`);
        const [downloaded, lrcRaw] = await Promise.all([
          File.downloadFileAsync(
            getDownloadUrl(track.id, track.title),
            destFile,
            { idempotent: true }
          ),
          fetchLyrics(track.title, track.artist, track.duration).catch(() => ''),
        ]);
        if (lrcRaw && !lrcRaw.includes('No lyrics found')) {
          try {
            const lrcFile = new File(dir, `${track.id}.lrc`);
            await lrcFile.write(lrcRaw);
          } catch {
            // Non-fatal: audio download still succeeded
          }
        }
        savedTrack = { ...track, src: downloaded.uri };
      }

      const next = [savedTrack, ...downloads.filter((t) => t.id !== track.id)];
      setDownloads(next);
      await AsyncStorage.setItem(DOWNLOADS_KEY, JSON.stringify(next));

      if (backendOnline && user.googleId) {
        addDownloadApi(user.googleId, savedTrack).catch(() => {});
      }
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloadingIds((prev) => {
        const copy = new Set(prev);
        copy.delete(track.id);
        return copy;
      });
    }
  };

  const removeDownload = async (trackId: string): Promise<void> => {
    if (Platform.OS !== 'web') {
      try {
        const file = new File(getDownloadsDir(), `${trackId}.m4a`);
        if (file.exists) {
          file.delete();
        }
        const lrcFile = new File(getDownloadsDir(), `${trackId}.lrc`);
        if (lrcFile.exists) {
          lrcFile.delete();
        }
      } catch {
        // Ignore file delete errors
      }
    }

    const next = downloads.filter((t) => t.id !== trackId);
    setDownloads(next);
    await AsyncStorage.setItem(DOWNLOADS_KEY, JSON.stringify(next));
    if (backendOnline && user.googleId) {
      removeDownloadApi(user.googleId, trackId).catch(() => {});
    }
  };

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        downloads,
        downloadingIds,
        loading,
        refreshLibrary,
        createPlaylist,
        deletePlaylist,
        addTrackToPlaylist,
        removeTrackFromPlaylist,
        addDownload,
        removeDownload,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
}
