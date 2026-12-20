import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Plus, X } from 'phosphor-react-native';
import { Track } from '../types/music';
import { usePlaylists } from '../context/PlaylistContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';

interface AddToPlaylistModalProps {
  track: Track | null;
  visible: boolean;
  onClose: () => void;
}

export function AddToPlaylistModal({ track, visible, onClose }: AddToPlaylistModalProps) {
  const { playlists, createPlaylist, addTrackToPlaylist } = usePlaylists();
  const { colors } = useTheme();
  const [newName, setNewName] = useState('');

  if (!track) return null;

  const cardStyle = getCardStyle(colors);

  const handleCreateAndAdd = async () => {
    if (!newName.trim()) return;
    const created = await createPlaylist(newName.trim());
    if (created) {
      await addTrackToPlaylist(created.id, track);
      setNewName('');
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, cardStyle, { backgroundColor: colors.surfaceCard }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Add to Playlist</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <X size={20} color={colors.textMuted} weight="bold" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.trackLabel, { color: colors.eyebrow }]} numberOfLines={1}>
            {track.title} — {track.artist}
          </Text>

          <View style={styles.createRow}>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="New playlist name..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
              ]}
            />
            <TouchableOpacity
              style={[styles.createBtn, { backgroundColor: colors.accent }]}
              onPress={handleCreateAndAdd}
            >
              <Plus size={18} color={colors.textOnAccent} weight="bold" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={playlists}
            keyExtractor={(item) => item.id || item._id || item.name}
            style={styles.list}
            ListEmptyComponent={
              <Text style={[styles.empty, { color: colors.textMuted }]}>
                No playlists yet. Create one above!
              </Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.playlistRow, { borderBottomColor: colors.border }]}
                onPress={async () => {
                  await addTrackToPlaylist(item.id || item._id || '', track);
                  onClose();
                }}
              >
                <Text style={[styles.playlistName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.playlistCount, { color: colors.textMuted }]}>
                  {(item.tracks || []).length} tracks
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md + 4,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONT_SANS,
    fontSize: 18,
    fontWeight: '700',
  },
  trackLabel: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  createRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  input: {
    flex: 1,
    borderRadius: RADIUS.full,
    fontFamily: FONT_SANS,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 13,
    borderWidth: 1,
  },
  createBtn: {
    width: 42,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    maxHeight: 240,
  },
  empty: {
    fontFamily: FONT_SANS,
    textAlign: 'center',
    paddingVertical: SPACING.md,
    fontSize: 12,
  },
  playlistRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.xs,
    borderBottomWidth: 1,
  },
  playlistName: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '600',
  },
  playlistCount: {
    fontFamily: FONT_SANS,
    fontSize: 12,
  },
});
