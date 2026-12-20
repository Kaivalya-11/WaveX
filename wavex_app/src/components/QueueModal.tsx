import React from 'react';
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowDown, ArrowUp, X } from 'phosphor-react-native';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { getHighResCoverUrl } from '../lib/mediaAssets';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';

interface QueueModalProps {
  visible: boolean;
  onClose: () => void;
}

export function QueueModal({ visible, onClose }: QueueModalProps) {
  const {
    currentTrack,
    queue,
    playTrack,
    moveQueueItem,
    removeFromQueue,
  } = usePlayer();
  const { colors } = useTheme();
  const cardStyle = getCardStyle(colors);

  const currentIdx = currentTrack ? queue.findIndex((t) => t.id === currentTrack.id) : -1;
  const upcoming = currentIdx >= 0 ? queue.slice(currentIdx + 1) : queue;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, cardStyle, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>UP NEXT</Text>
              <Text style={[styles.title, { color: colors.text }]}>
                Playback Queue ({upcoming.length})
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <X size={20} color={colors.textMuted} weight="bold" />
            </TouchableOpacity>
          </View>

          {currentTrack && (
            <View style={[styles.nowBox, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderActive }]}>
              <Image
                source={{ uri: getHighResCoverUrl(currentTrack.cover, currentTrack.id) }}
                style={styles.cover}
              />
              <View style={styles.flex1}>
                <Text style={[styles.nowBadge, { color: colors.accent }]}>NOW PLAYING</Text>
                <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
                  {currentTrack.title}
                </Text>
                <Text style={[styles.trackArtist, { color: colors.textMuted }]} numberOfLines={1}>
                  {currentTrack.artist}
                </Text>
              </View>
            </View>
          )}

          <FlatList
            data={upcoming}
            keyExtractor={(item, i) => `${item.id}-${i}`}
            style={styles.list}
            ListEmptyComponent={
              <Text style={[styles.empty, { color: colors.textMuted }]}>
                No upcoming songs queued yet. Swipe right on any song to Play Next.
              </Text>
            }
            renderItem={({ item, index }) => {
              const realIdx = (currentIdx >= 0 ? currentIdx + 1 : 0) + index;
              const canUp = index > 0;
              const canDown = index < upcoming.length - 1;
              return (
                <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TouchableOpacity
                    style={styles.rowMain}
                    onPress={() => {
                      playTrack(item, queue);
                      onClose();
                    }}
                  >
                    <Image
                      source={{ uri: getHighResCoverUrl(item.cover, item.id) }}
                      style={styles.cover}
                    />
                    <View style={styles.flex1}>
                      <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={[styles.trackArtist, { color: colors.textMuted }]} numberOfLines={1}>
                        {item.artist}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.rowControls}>
                    <TouchableOpacity
                      disabled={!canUp}
                      onPress={() => moveQueueItem(realIdx, realIdx - 1)}
                      style={[styles.ctrlBtn, !canUp && { opacity: 0.3 }]}
                      hitSlop={6}
                    >
                      <ArrowUp size={15} color={colors.text} weight="bold" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={!canDown}
                      onPress={() => moveQueueItem(realIdx, realIdx + 1)}
                      style={[styles.ctrlBtn, !canDown && { opacity: 0.3 }]}
                      hitSlop={6}
                    >
                      <ArrowDown size={15} color={colors.text} weight="bold" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => removeFromQueue(item.id)}
                      style={styles.ctrlBtn}
                      hitSlop={6}
                    >
                      <X size={15} color={colors.danger} weight="bold" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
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
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    maxHeight: '78%',
    gap: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  title: {
    fontFamily: FONT_SANS,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  nowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  nowBadge: {
    fontFamily: FONT_SANS,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  list: {
    maxHeight: 360,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: 8,
    gap: 8,
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cover: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
  },
  flex1: {
    flex: 1,
  },
  trackTitle: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '700',
  },
  trackArtist: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    marginTop: 1,
  },
  rowControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctrlBtn: {
    padding: 6,
  },
  empty: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: SPACING.xl,
  },
});
