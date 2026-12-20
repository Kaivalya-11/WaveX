import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, FolderPlus, Music, Trash2 } from 'lucide-react-native';
import { Playlist, Track } from '../types/music';
import { usePlayer } from '../context/PlayerContext';
import { usePlaylists } from '../context/PlaylistContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { TrackRow } from '../components/TrackRow';

type LibraryTab = 'liked' | 'playlists' | 'downloads';

interface LibraryScreenProps {
  onAddToPlaylist: (track: Track) => void;
}

export function LibraryScreen({ onAddToPlaylist }: LibraryScreenProps) {
  const { currentTrack, isPlaying, likedIds, likedTracks, playTrack, toggleLike } = usePlayer();
  const {
    playlists,
    downloads,
    createPlaylist,
    deletePlaylist,
    removeTrackFromPlaylist,
    removeDownload,
  } = usePlaylists();
  const { colors } = useTheme();

  const [tab, setTab] = useState<LibraryTab>('liked');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const cardStyle = getCardStyle(colors);

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    await createPlaylist(newPlaylistName.trim());
    setNewPlaylistName('');
  };

  if (selectedPlaylist) {
    const livePlaylist =
      playlists.find((p) => (p.id || p._id) === (selectedPlaylist.id || selectedPlaylist._id)) || selectedPlaylist;
    const tracks = (livePlaylist.tracks || []).map((t) => ({
      ...t,
      id: t.trackId || t.id,
    }));

    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <TouchableOpacity style={styles.backRow} onPress={() => setSelectedPlaylist(null)}>
          <ArrowLeft size={18} color={colors.text} />
          <Text style={[styles.backText, { color: colors.text }]}>Back to Library</Text>
        </TouchableOpacity>
        <Text style={[styles.heading, { color: colors.text }]}>{livePlaylist.name}</Text>
        <Text style={[styles.subHeading, { color: colors.textMuted }]}>{tracks.length} tracks</Text>

        <FlatList
          data={tracks}
          keyExtractor={(item, idx) => `${item.id}-${idx}`}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.textMuted }]}>
              No tracks in this playlist yet.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.downloadRowWrap}>
              <View style={styles.flex1}>
                <TrackRow
                  track={item}
                  isActive={currentTrack?.id === item.id}
                  isPlaying={isPlaying}
                  isLiked={likedIds.has(item.id)}
                  onPress={() => playTrack(item, tracks)}
                  onToggleLike={() => toggleLike(item)}
                />
              </View>
              <TouchableOpacity
                style={[
                  styles.removeDlBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
                onPress={() =>
                  removeTrackFromPlaylist(livePlaylist.id || livePlaylist._id || '', item.id)
                }
                hitSlop={8}
              >
                <Trash2 size={16} color={colors.danger} />
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.heading, { color: colors.text }]}>Your Library</Text>

      <View style={styles.tabsRow}>
        {(['liked', 'playlists', 'downloads'] as LibraryTab[]).map((key) => {
          const active = tab === key;
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.tabPill,
                {
                  backgroundColor: active ? colors.accent : colors.surface,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => setTab(key)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.textOnAccent : colors.text },
                ]}
              >
                {key === 'liked'
                  ? `Liked (${likedTracks.length})`
                  : key === 'playlists'
                    ? `Playlists (${playlists.length})`
                    : `Downloads (${downloads.length})`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {tab === 'liked' && (
        <FlatList
          data={likedTracks}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.textMuted }]}>No liked songs yet.</Text>
          }
          renderItem={({ item }) => (
            <TrackRow
              track={item}
              isActive={currentTrack?.id === item.id}
              isPlaying={isPlaying}
              isLiked={true}
              onPress={() => playTrack(item, likedTracks)}
              onToggleLike={() => toggleLike(item)}
              onAddToPlaylist={() => onAddToPlaylist(item)}
            />
          )}
        />
      )}

      {tab === 'playlists' && (
        <View style={styles.flex1}>
          <View style={styles.createRow}>
            <TextInput
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              placeholder="Create a new playlist..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
              ]}
            />
            <TouchableOpacity
              style={[
                styles.createBtn,
                cardStyle,
                { backgroundColor: colors.accent },
              ]}
              onPress={handleCreatePlaylist}
            >
              <FolderPlus size={18} color={colors.textOnAccent} />
            </TouchableOpacity>
          </View>

          <FlatList
            data={playlists}
            keyExtractor={(item) => item.id || item._id || item.name}
            ListEmptyComponent={
              <Text style={[styles.empty, { color: colors.textMuted }]}>
                Create your first playlist above.
              </Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.playlistCard, cardStyle, { backgroundColor: colors.surface }]}
                onPress={() => setSelectedPlaylist(item)}
              >
                <View
                  style={[
                    styles.playlistIcon,
                    { backgroundColor: colors.accent, borderColor: colors.border },
                  ]}
                >
                  <Music size={18} color={colors.textOnAccent} />
                </View>
                <View style={styles.playlistMeta}>
                  <Text style={[styles.playlistName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.playlistCount, { color: colors.textMuted }]}>
                    {(item.tracks || []).length} tracks
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => deletePlaylist(item.id || item._id || '')}
                  hitSlop={10}
                >
                  <Trash2 size={18} color={colors.danger} />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {tab === 'downloads' && (
        <FlatList
          data={downloads}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.textMuted }]}>No downloaded tracks yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.downloadRowWrap}>
              <View style={styles.flex1}>
                <TrackRow
                  track={item}
                  isActive={currentTrack?.id === item.id}
                  isPlaying={isPlaying}
                  isLiked={likedIds.has(item.id)}
                  onPress={() => playTrack(item, downloads)}
                  onToggleLike={() => toggleLike(item)}
                />
              </View>
              <TouchableOpacity
                style={[
                  styles.removeDlBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
                onPress={() => removeDownload(item.id)}
                hitSlop={8}
              >
                <Trash2 size={16} color={colors.danger} />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  flex1: {
    flex: 1,
  },
  heading: {
    fontFamily: FONT_MONO,
    fontSize: 20,
    fontWeight: '900',
    marginBottom: SPACING.sm + 4,
  },
  subHeading: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    marginBottom: SPACING.md,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  backText: {
    fontFamily: FONT_MONO,
    fontSize: 13,
    fontWeight: '800',
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  tabPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  tabText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '800',
  },
  createRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  input: {
    flex: 1,
    borderRadius: RADIUS.sm,
    fontFamily: FONT_MONO,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    borderWidth: 2,
  },
  createBtn: {
    width: 44,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playlistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    padding: SPACING.md - 2,
    marginBottom: SPACING.sm,
  },
  playlistIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  playlistMeta: {
    flex: 1,
    marginLeft: SPACING.md - 2,
  },
  playlistName: {
    fontFamily: FONT_MONO,
    fontSize: 14,
    fontWeight: '800',
  },
  playlistCount: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 2,
  },
  downloadRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  removeDlBtn: {
    padding: 8,
    marginBottom: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  empty: {
    fontFamily: FONT_MONO,
    textAlign: 'center',
    marginTop: SPACING.xl,
    fontSize: 12,
  },
});
