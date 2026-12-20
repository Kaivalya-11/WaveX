import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Playlist, Track, UserPreferences, UserProfile } from '../types/music';
import { CORE_TRACKS } from '../lib/mediaAssets';

const STORAGE_API_URL_KEY = 'wavex_api_base_url';

export function getDefaultApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  // In Expo Go on a physical device, hostUri contains "<LAN_IP>:8081"
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:5000`;
    }
  }
  // Android emulator maps host localhost to 10.0.2.2; backend runs on port 5000 by default
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000';
  }
  return 'http://localhost:5000';
}

let activeApiBaseUrl = getDefaultApiBaseUrl();

export async function initApiBaseUrl(): Promise<string> {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    activeApiBaseUrl = envUrl.replace(/\/+$/, '');
    return activeApiBaseUrl;
  }

  const detectedDefault = getDefaultApiBaseUrl();
  try {
    const saved = await AsyncStorage.getItem(STORAGE_API_URL_KEY);
    if (saved && saved.trim().length > 0) {
      const cleaned = saved.trim().replace(/\/+$/, '');
      const isEmulatorDefault = cleaned === 'http://10.0.2.2:5000' || cleaned === 'http://localhost:5000';
      const hasLanDefault = detectedDefault !== 'http://10.0.2.2:5000' && detectedDefault !== 'http://localhost:5000';
      activeApiBaseUrl = isEmulatorDefault && hasLanDefault ? detectedDefault : cleaned;
    } else {
      activeApiBaseUrl = detectedDefault;
    }
  } catch {
    activeApiBaseUrl = detectedDefault;
  }
  return activeApiBaseUrl;
}

export function getApiBaseUrl(): string {
  return activeApiBaseUrl;
}

export async function setApiBaseUrl(url: string): Promise<string> {
  const cleaned = url.trim().replace(/\/+$/, '');
  activeApiBaseUrl = cleaned || getDefaultApiBaseUrl();
  await AsyncStorage.setItem(STORAGE_API_URL_KEY, activeApiBaseUrl);
  return activeApiBaseUrl;
}

export function getStreamUrl(videoId: string): string {
  return `${activeApiBaseUrl}/api/stream?videoId=${encodeURIComponent(videoId)}`;
}

export function getDownloadUrl(videoId: string, title = 'WaveX Track'): string {
  return `${activeApiBaseUrl}/api/download?videoId=${encodeURIComponent(videoId)}&title=${encodeURIComponent(title)}`;
}

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${activeApiBaseUrl}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export async function checkBackendHealth(): Promise<{ status: string; database?: string }> {
  return fetchJson<{ status: string; database?: string }>('/api/health');
}

export async function searchTracks(query: string): Promise<Track[]> {
  if (!query.trim()) return [];
  const data = await fetchJson<Track[]>(`/api/search?q=${encodeURIComponent(query.trim())}`);
  return data.map((t) => ({
    ...t,
    src: getStreamUrl(t.id),
  }));
}

export async function fetchFeaturedTracks(): Promise<Track[]> {
  try {
    const tracks = await searchTracks('trending songs india');
    if (tracks.length > 0) return tracks;
  } catch {
    // Fall back to bundled core tracks if backend is offline
  }
  return CORE_TRACKS.map((t) => ({ ...t, src: getStreamUrl(t.id) }));
}

export async function fetchTrackById(id: string): Promise<Track | null> {
  try {
    const t = await fetchJson<Track>(`/api/track?id=${encodeURIComponent(id)}`);
    return { ...t, src: getStreamUrl(t.id) };
  } catch {
    return null;
  }
}

// Likes
export async function fetchLikedSongs(userId: string): Promise<Track[]> {
  const rows = await fetchJson<Array<Track & { trackId?: string }>>(`/api/likes?userId=${encodeURIComponent(userId)}`);
  return rows.map((r) => ({
    ...r,
    id: r.trackId || r.id,
    src: getStreamUrl(r.trackId || r.id),
  }));
}

export async function likeSong(userId: string, track: Track): Promise<void> {
  await fetchJson('/api/likes', {
    method: 'POST',
    body: JSON.stringify({ userId, track }),
  });
}

export async function unlikeSong(userId: string, trackId: string): Promise<void> {
  await fetchJson(`/api/likes/${encodeURIComponent(trackId)}?userId=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}

// Playlists
export async function fetchPlaylists(userId: string): Promise<Playlist[]> {
  const rows = await fetchJson<Playlist[]>(`/api/playlists?userId=${encodeURIComponent(userId)}`);
  return rows.map((p) => ({
    ...p,
    id: p._id || p.id,
  }));
}

export async function createPlaylistApi(userId: string, name: string, description = ''): Promise<Playlist> {
  const created = await fetchJson<Playlist>('/api/playlists', {
    method: 'POST',
    body: JSON.stringify({ userId, name, description }),
  });
  return { ...created, id: created._id || created.id };
}

export async function deletePlaylistApi(playlistId: string): Promise<void> {
  await fetchJson(`/api/playlists/${encodeURIComponent(playlistId)}`, { method: 'DELETE' });
}

export async function addTrackToPlaylistApi(playlistId: string, track: Track): Promise<Playlist> {
  return fetchJson<Playlist>(`/api/playlists/${encodeURIComponent(playlistId)}/tracks`, {
    method: 'POST',
    body: JSON.stringify({ track }),
  });
}

export async function removeTrackFromPlaylistApi(playlistId: string, trackId: string): Promise<void> {
  await fetchJson(`/api/playlists/${encodeURIComponent(playlistId)}/tracks/${encodeURIComponent(trackId)}`, {
    method: 'DELETE',
  });
}

// History
export async function fetchHistory(userId: string): Promise<Track[]> {
  const rows = await fetchJson<Array<Track & { trackId?: string }>>(`/api/history?userId=${encodeURIComponent(userId)}`);
  return rows.map((r) => ({
    ...r,
    id: r.trackId || r.id,
    src: getStreamUrl(r.trackId || r.id),
  }));
}

export async function recordHistory(userId: string, track: Track): Promise<void> {
  await fetchJson('/api/history', {
    method: 'POST',
    body: JSON.stringify({ userId, track }),
  });
}

// Downloads
export async function fetchDownloads(userId: string): Promise<Track[]> {
  const rows = await fetchJson<Array<Track & { trackId?: string }>>(`/api/downloads?userId=${encodeURIComponent(userId)}`);
  return rows.map((r) => ({
    ...r,
    id: r.trackId || r.id,
    src: getStreamUrl(r.trackId || r.id),
  }));
}

export async function addDownloadApi(userId: string, track: Track): Promise<void> {
  await fetchJson('/api/downloads', {
    method: 'POST',
    body: JSON.stringify({ userId, track }),
  });
}

export async function removeDownloadApi(userId: string, trackId: string): Promise<void> {
  await fetchJson(`/api/downloads/${encodeURIComponent(trackId)}?userId=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}

// Users
export async function syncUserApi(profile: {
  googleId: string;
  name: string;
  email: string;
  avatar: string;
}): Promise<UserProfile> {
  return fetchJson<UserProfile>('/api/users', {
    method: 'POST',
    body: JSON.stringify(profile),
  });
}

export async function updatePreferencesApi(userId: string, preferences: Partial<UserPreferences>): Promise<void> {
  await fetchJson(`/api/users/${encodeURIComponent(userId)}/preferences`, {
    method: 'PATCH',
    body: JSON.stringify(preferences),
  });
}

// Lyrics (LRCLIB, matching closest track duration when available)
export async function fetchLyrics(title: string, artist?: string, durationSec?: number): Promise<string> {
  if (!title) return '[00:00.00] No lyrics found.';
  try {
    const cleanTitle = title.replace(/\(.*?\)|\[.*?\]|(official.*)/gi, '').trim();
    const cleanArtist = artist ? artist.split(/,|•|&|ft\.|feat\./i)[0].trim() : '';
    const res = await fetch(
      `https://lrclib.net/api/search?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(cleanArtist)}`
    );
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const syncedList = data.filter(
        (d: { syncedLyrics?: string; duration?: number }) => Boolean(d.syncedLyrics)
      ) as Array<{ syncedLyrics: string; duration?: number }>;

      if (syncedList.length > 0) {
        if (durationSec && durationSec > 0) {
          syncedList.sort(
            (a, b) =>
              Math.abs((a.duration || durationSec) - durationSec) -
              Math.abs((b.duration || durationSec) - durationSec)
          );
        }
        return syncedList[0].syncedLyrics;
      }

      if (data[0].plainLyrics) {
        return (
          '[00:00.00] (Lyrics are not synced)\n' +
          data[0].plainLyrics
            .split('\n')
            .map((line: string, i: number) => `[00:0${(i % 9) + 1}.00] ${line}`)
            .join('\n')
        );
      }
    }
  } catch (err) {
    console.error('Lyrics fetch failed:', err);
  }
  return `[00:00.00] No lyrics available for "${title}".`;
}

// ==========================================
// LIVE WAVEROOMS (Synced Listening Parties)
// ==========================================
export interface WaveRoomListener {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
}

export interface WaveRoomReaction {
  id: string;
  emoji: string;
  userName: string;
  ts: number;
}

export interface WaveRoomState {
  code: string;
  hostId: string;
  hostName: string;
  track: Track | null;
  isPlaying: boolean;
  position: number;
  serverNow: number;
  listeners: WaveRoomListener[];
  reactions: WaveRoomReaction[];
}

export async function createWaveRoom(payload: {
  hostId: string;
  hostName: string;
  avatar?: string;
  track: Track | null;
  isPlaying: boolean;
  position: number;
}): Promise<WaveRoomState> {
  return fetchJson<WaveRoomState>('/api/rooms/create', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function joinWaveRoom(payload: {
  code: string;
  userId: string;
  userName: string;
  avatar?: string;
}): Promise<WaveRoomState> {
  return fetchJson<WaveRoomState>('/api/rooms/join', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchWaveRoom(
  code: string,
  user: { userId: string; userName: string; avatar?: string }
): Promise<WaveRoomState> {
  const q = `userId=${encodeURIComponent(user.userId)}&userName=${encodeURIComponent(
    user.userName
  )}&avatar=${encodeURIComponent(user.avatar || '')}`;
  return fetchJson<WaveRoomState>(`/api/rooms/${encodeURIComponent(code)}?${q}`);
}

export async function syncWaveRoom(
  code: string,
  payload: { hostId: string; track?: Track | null; isPlaying?: boolean; position?: number }
): Promise<WaveRoomState> {
  return fetchJson<WaveRoomState>(`/api/rooms/${encodeURIComponent(code)}/sync`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function sendRoomReaction(
  code: string,
  payload: { emoji: string; userName: string }
): Promise<void> {
  await fetchJson(`/api/rooms/${encodeURIComponent(code)}/react`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function leaveWaveRoom(code: string, userId: string): Promise<void> {
  await fetchJson(`/api/rooms/${encodeURIComponent(code)}/leave`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}
