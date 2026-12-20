import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { ArrowsDownUp, MagnifyingGlass, X } from 'phosphor-react-native';
import { Track } from '../types/music';
import { searchTracks } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_SANS, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { TrackRow } from '../components/TrackRow';
import { WaveLoader } from '../components/WaveLoader';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const QUICK_TAGS = ['Arijit Singh', 'The Weeknd', 'Karan Aujla', 'Lo-Fi Beats', 'Sushin Shyam', 'Synthwave'];

type FilterMode = 'songs' | 'artists';

interface SearchScreenProps {
  initialQuery?: string;
  onAddToPlaylist: (track: Track) => void;
}

export function SearchScreen({ initialQuery = '', onAddToPlaylist }: SearchScreenProps) {
  const { currentTrack, isPlaying, likedIds, recentlyPlayed, playTrack, toggleLike } = usePlayer();
  const { colors } = useTheme();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('songs');
  const [sortAsc, setSortAsc] = useState(false);
  const searchSeqRef = useRef(0);

  const cardStyle = getCardStyle(colors);

  const runSearch = useCallback(async (text: string) => {
    const q = text.trim();
    const seq = ++searchSeqRef.current;
    if (!q) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const tracks = await searchTracks(q);
      if (seq === searchSeqRef.current) {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setResults(tracks);
      }
    } catch (err) {
      if (seq === searchSeqRef.current) {
        setError(err instanceof Error ? err.message : 'Search failed.');
      }
    } finally {
      if (seq === searchSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
  }, [initialQuery, runSearch]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      searchSeqRef.current++;
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }
    if (trimmed.length < 2) return;

    const timer = setTimeout(() => {
      runSearch(trimmed);
    }, 350);

    return () => clearTimeout(timer);
  }, [query, runSearch]);

  const isSearching = query.trim().length > 0;

  const displayedResults = useMemo(() => {
    const base = isSearching ? results : recentlyPlayed;
    const list = [...base];
    if (sortAsc) {
      list.sort((a, b) =>
        filterMode === 'artists'
          ? a.artist.localeCompare(b.artist)
          : a.title.localeCompare(b.title)
      );
    }
    return list;
  }, [filterMode, isSearching, recentlyPlayed, results, sortAsc]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Top Bar: Sort Button + Segmented Pill + Grid/List Toggle */}
      <View style={styles.topControls}>
        <TouchableOpacity
          style={[
            styles.circleBtn,
            {
              backgroundColor: sortAsc ? colors.accent : colors.surface,
              borderColor: sortAsc ? colors.accent : colors.border,
            },
          ]}
          onPress={() => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setSortAsc((s) => !s);
          }}
          accessibilityLabel="Toggle alphabetical sort"
        >
          <ArrowsDownUp size={17} color={sortAsc ? colors.textOnAccent : colors.text} weight="bold" />
        </TouchableOpacity>

        <View
          style={[
            styles.segmentedWrap,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.segmentPill,
              filterMode === 'songs' && [styles.segmentActive, { backgroundColor: colors.surfaceCard }],
            ]}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setFilterMode('songs');
            }}
          >
            <Text
              style={[
                styles.segmentText,
                { color: filterMode === 'songs' ? colors.text : colors.textMuted },
              ]}
            >
              Songs
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentPill,
              filterMode === 'artists' && [styles.segmentActive, { backgroundColor: colors.surfaceCard }],
            ]}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setFilterMode('artists');
            }}
          >
            <Text
              style={[
                styles.segmentText,
                { color: filterMode === 'artists' ? colors.text : colors.textMuted },
              ]}
            >
              Artists
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.circleBtnSpacer} />
      </View>

      {/* Centered Pill Search Input */}
      <View style={styles.searchRow}>
        <View style={[styles.searchBox, cardStyle, { backgroundColor: colors.surface }]}>
          <MagnifyingGlass size={17} color={colors.textMuted} weight="bold" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => runSearch(query)}
            placeholder="Search..."
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={[styles.input, { color: colors.text }]}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setQuery('');
                setResults([]);
                setError(null);
              }}
              hitSlop={8}
            >
              <X size={16} color={colors.textMuted} weight="bold" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Quick Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {QUICK_TAGS.map((tag) => (
          <TouchableOpacity
            key={tag}
            style={[
              styles.chip,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => {
              setQuery(tag);
              runSearch(tag);
            }}
          >
            <Text style={[styles.chipText, { color: colors.text }]}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {!isSearching && !loading && recentlyPlayed.length > 0 && (
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>RECENT HISTORY</Text>
      )}

      {loading && (
        <View style={styles.centerState}>
          <WaveLoader />
        </View>
      )}

      {error && !loading && (
        <View style={[styles.errorBox, { backgroundColor: colors.surface, borderColor: colors.danger }]}>
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        </View>
      )}

      {!loading && (
        <FlatList
          data={displayedResults}
          keyExtractor={(item, idx) => `${item.id}-${idx}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !error ? (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                {isSearching
                  ? 'No tracks found.'
                  : 'Your search & listening history will appear here.'}
              </Text>
            ) : undefined
          }
          renderItem={({ item }) => (
            <TrackRow
              track={item}
              isActive={currentTrack?.id === item.id}
              isPlaying={isPlaying}
              isLiked={likedIds.has(item.id)}
              onPress={() => playTrack(item, displayedResults)}
              onToggleLike={() => toggleLike(item)}
              onAddToPlaylist={() => onAddToPlaylist(item)}
            />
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
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnSpacer: {
    width: 40,
    height: 40,
  },
  segmentedWrap: {
    flexDirection: 'row',
    borderRadius: RADIUS.full,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segmentPill: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  segmentActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    fontFamily: FONT_SANS,
    fontSize: 13,
    fontWeight: '600',
  },
  searchRow: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '86%',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: 8,
  },
  input: {
    flex: 1,
    fontFamily: FONT_SANS,
    fontSize: 14,
  },
  chipsScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: SPACING.sm,
  },
  chipsContent: {
    gap: 8,
    alignItems: 'center',
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
  eyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  centerState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  errorBox: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 165,
    paddingTop: 2,
  },
  gridRow: {
    gap: 6,
    marginBottom: 6,
  },
  gridTileWrap: {
    flex: 1,
    maxWidth: '32.5%',
    aspectRatio: 1,
  },
  gridTile: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridActiveBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FONT_SANS,
    textAlign: 'center',
    marginTop: SPACING.xl,
    fontSize: 13,
  },
});
