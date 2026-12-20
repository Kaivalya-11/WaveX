export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  duration: number;
  cover: string;
  src?: string;
  trackId?: string;
  addedAt?: string;
  dateAdded?: string;
  playedAt?: string;
}

export interface Playlist {
  _id?: string;
  id: string;
  userId?: string;
  name: string;
  description?: string;
  tracks?: Track[];
  songs?: Track[];
  trackIds?: string[];
  icon?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPreferences {
  audioQuality: number;
  cellularQuality?: number;
  downloadQuality?: number;
  wifiOnlyDownloads?: boolean;
  gaplessPlayback?: boolean;
  normalizeVolume?: boolean;
  autoplay?: boolean;
  backgroundPlayback?: boolean;
  explicitContent: boolean;
  searchView: 'list' | 'grid';
}

export interface UserProfile {
  _id?: string;
  googleId: string;
  name: string;
  email: string;
  avatar: string;
  preferences: UserPreferences;
}

export interface LyricLine {
  time: number;
  text: string;
}
