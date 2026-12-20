import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ShareNetwork, X } from 'phosphor-react-native';
import { LyricLine, Track } from '../types/music';
import { useTheme } from '../context/ThemeContext';
import { getHighResCoverUrl } from '../lib/mediaAssets';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { WaveXWordmark } from './WaveXWordmark';

interface LyricCardModalProps {
  visible: boolean;
  track: Track;
  lines: LyricLine[];
  initialIndex: number;
  onClose: () => void;
}

export function LyricCardModal({
  visible,
  track,
  lines,
  initialIndex,
  onClose,
}: LyricCardModalProps) {
  const { colors } = useTheme();
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [exporting, setExporting] = useState(false);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    if (lines.length === 0) return;
    const start = Math.max(0, Math.min(lines.length - 1, initialIndex));
    const end = Math.min(lines.length - 1, start + 2);
    const initial: number[] = [];
    for (let i = start; i <= end; i++) initial.push(i);
    setSelectedIndices(initial);
  }, [visible, initialIndex, lines.length, anim]);

  if (!visible) return null;

  const toggleLine = (idx: number) => {
    setSelectedIndices((prev) => {
      if (prev.includes(idx)) {
        return prev.length > 1 ? prev.filter((i) => i !== idx) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), idx].sort((a, b) => a - b);
      }
      return [...prev, idx].sort((a, b) => a - b);
    });
  };

  const selectedLines = selectedIndices
    .map((i) => lines[i]?.text)
    .filter(Boolean);

  const handleShare = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      // Lazy-require native modules so older Dev Client binaries boot without crashing
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { captureRef } = require('react-native-view-shot') as typeof import('react-native-view-shot');
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Sharing = require('expo-sharing') as typeof import('expo-sharing');
      if (cardRef.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: `${track.title} — WaveX`,
        });
        return;
      }
    } catch {
      // Fall back to text share if native view-shot/sharing is unavailable in an older binary
    } finally {
      setExporting(false);
    }

    const quote = selectedLines.map((l) => `"${l}"`).join('\n');
    await Share.share({
      message: `${quote}\n\n— ${track.title} • ${track.artist}\nListening on WaveX`,
    });
  };

  const coverUri = getHighResCoverUrl(track.cover, track.id);
  const cardStyle = getCardStyle(colors);

  return (
    <Animated.View style={[styles.backdrop, { opacity: anim }]}>
      <Animated.View
        style={[
          styles.sheet,
          cardStyle,
          {
            backgroundColor: colors.surfaceCard,
            borderColor: colors.border,
            transform: [
              {
                scale: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.95, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Share Lyric Card</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              Tap lines below to select 1–4 lines
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} hitSlop={10}>
            <X size={20} color={colors.textMuted} weight="bold" />
          </TouchableOpacity>
        </View>

          {/* Cover-Colored WaveX Lyric Card Preview */}
          <View ref={cardRef} collapsable={false} style={[styles.cardPreview, cardStyle]}>
            <Image source={{ uri: coverUri }} blurRadius={34} style={StyleSheet.absoluteFill} />
            <View style={styles.cardScrim} />

            <View style={styles.cardTop}>
              <Image source={{ uri: coverUri }} style={styles.cardThumb} />
              <View style={styles.flex1}>
                <Text style={styles.cardTrack} numberOfLines={1}>
                  {track.title}
                </Text>
                <Text style={styles.cardArtist} numberOfLines={1}>
                  {track.artist}
                </Text>
              </View>
            </View>

            <View style={styles.cardLyrics}>
              {selectedLines.map((line, i) => (
                <Text key={i} style={styles.cardLyricText}>
                  {line}
                </Text>
              ))}
            </View>

            <View style={styles.cardFooter}>
              <WaveXWordmark size={16} />
            </View>
          </View>

          {/* Line Picker */}
          <ScrollView style={styles.picker} showsVerticalScrollIndicator={false}>
            {lines.map((line, idx) => {
              const active = selectedIndices.includes(idx);
              return (
                <TouchableOpacity
                  key={`${line.time}-${idx}`}
                  onPress={() => toggleLine(idx)}
                  style={[
                    styles.pickRow,
                    {
                      backgroundColor: active ? colors.accent + '22' : colors.surface,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickText,
                      { color: active ? colors.accent : colors.text },
                    ]}
                  >
                    {line.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            style={[styles.shareBtn, { backgroundColor: colors.accent }]}
            onPress={handleShare}
            disabled={exporting}
            activeOpacity={0.85}
          >
            {exporting ? (
              <ActivityIndicator size="small" color={colors.textOnAccent} />
            ) : (
              <>
                <ShareNetwork size={18} color={colors.textOnAccent} weight="bold" />
                <Text style={[styles.shareBtnText, { color: colors.textOnAccent }]}>
                  Share PNG Card
                </Text>
              </>
            )}
          </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  sheet: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    maxHeight: '88%',
    gap: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontFamily: FONT_SANS,
    fontSize: 18,
    fontWeight: '800',
  },
  sub: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    marginTop: 2,
  },
  cardPreview: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  cardScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 18, 0.56)',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardThumb: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.sm,
  },
  flex1: {
    flex: 1,
  },
  cardTrack: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardArtist: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.78)',
  },
  cardLyrics: {
    gap: 6,
  },
  cardLyricText: {
    fontFamily: FONT_SANS,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 24,
    color: '#FFFFFF',
  },
  cardFooter: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  picker: {
    maxHeight: 150,
  },
  pickRow: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: 6,
  },
  pickText: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '600',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADIUS.full,
  },
  shareBtnText: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '800',
  },
});
