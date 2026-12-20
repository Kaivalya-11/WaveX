import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Image,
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
import { ArrowUpDown, LayoutGrid, List, Pause, Play, Search as SearchIcon, X } from 'lucide-react-native';
import { Track } from '../types/music';
import { CORE_TRACKS, getFallbackCover, getHighResCoverUrl } from '../lib/mediaAssets';
import { fetchFeaturedTracks, searchTracks } from '../services/api';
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
type ViewMode = 'grid' | 'list';

interface SearchScreenProps {
  initialQuery?: string;
  onAddToPlaylist: (track: Track) => void;
}

function GridCoverTile({
  item,
  index,
  isActive,
  isPlaying,
  onPress,
  onLongPress,
}: {
  item: Track;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const { colors } = useTheme();
  const [imgUri, setImgUri] = useState(() => getHighResCoverUrl(item.cover, item.id));
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    setImgUri(getHighResCoverUrl(item.cover, item.id));
  }, [item.cover, item.id]);

  useEffect(() => {
    const delay = Math.min(index, 12) * 30;
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 280,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 70,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, index, scale]);

  return (
    <Animated.View style={[styles.gridTileWrap, { opacity: fade, transform: [{ scale }] }]}>
      <TouchableOpacity
        style={[
          styles.gridTile,
          {
            backgroundColor: colors.surface,
            borderColor: isActive ? colors.accent : colors.border,
          },
        ]}
        activeOpacity={0.82}
        onPress={onPress}
        onLongPress={onLongPress}
      >
        <Image
          source={{ uri: imgUri }}
          style={styles.gridImage}
          resizeMode="cover"
          onError={() => {
            const fallback = getFallbackCover(item.id);
            if (imgUri !== fallback) setImgUri(fallback);
          }}
        />
        {isActive && (
          <View style={[styles.gridActiveBadge, { backgroundColor: colors.accent }]}>
            {isPlaying ? (
              <Pause size={12} color={colors.textOnAccent} fill={colors.textOnAccent} />
            ) : (
              <Play size={12} color={colors.textOnAccent} fill={colors.textOnAccent} />
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export function SearchScreen({ initialQuery = '', onAddToPlaylist }: SearchScreenProps) {
  const { currentTrack, isPlaying, likedIds, playTrack, toggleLike } = usePlayer();
  const { colors } = useTheme();
  const [query, setQuery] = useState(initialQuery);
  const [recommended, setRecommended] = useState<Track[]>(CORE_TRACKS);
  const [results, setResults] = useState<Track[]>(CORE_TRACKS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('songs');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortAsc, setSortAsc] = useState(false);
  const searchSeqRef = useRef(0);

  const cardStyle = getCardStyle(colors);

  // Load rich recommended tracks so the grid is always vibrant and full
  useEffect(() => {
    let active = true;
    fetchFeaturedTracks()
      .then((tracks) => {
        if (!active || tracks.length === 0) return;
        const seen = new Set(tracks.map((t) => t.id));
        const merged = [...tracks, ...CORE_TRACKS.filter((c) => !seen.has(c.id))].slice(0, 18);
        setRecommended(merged);
        if (!query.trim()) {
          setResults(merged);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const runSearch = useCallback(
    async (text: string) => {
      const q = text.trim();
      const seq = ++searchSeqRef.current;
      if (!q) {
        setResults(recommended);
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
    },
    [recommended]
  );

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
      setResults(recommended);
      setLoading(false);
      setError(null);
      return;
    }
    if (trimmed.length < 2) return;

    const timer = setTimeout(() => {
      runSearch(trimmed);
    }, 350);

    return () => clearTimeout(timer);
  }, [query, recommended, runSearch]);

  const displayedResults = useMemo(() => {
    const list = [...results];
    if (sortAsc) {
      list.sort((a, b) =>
        filterMode === 'artists'
          ? a.artist.localeCompare(b.artist)
          : a.title.localeCompare(b.title)
      );
    }
    return list;
  }, [filterMode, results, sortAsc]);

  const handleToggleView = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setViewMode((v) => (v === 'grid' ? 'list' : 'grid'));
  };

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
          <ArrowUpDown size={17} color={sortAsc ? colors.textOnAccent : colors.text} />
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

        <TouchableOpacity
          style={[
            styles.circleBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={handleToggleView}
          accessibilityLabel="Toggle grid or list view"
        >
          {viewMode === 'grid' ? (
            <List size={18} color={colors.text} />
          ) : (
            <LayoutGrid size={18} color={colors.text} />
          )}
        </TouchableOpacity>
      </View>

      {/* Centered Pill Search Input */}
      <View style={styles.searchRow}>
        <View style={[styles.searchBox, cardStyle, { backgroundColor: colors.surface }]}>
          <SearchIcon size={17} color={colors.textMuted} />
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
                setResults(recommended);
                setError(null);
              }}
              hitSlop={8}
            >
              <X size={16} color={colors.textMuted} />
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

      {!query.trim() && !loading && (
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>RECOMMENDED FOR YOU</Text>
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
          key={viewMode}
          data={displayedResults}
          numColumns={viewMode === 'grid' ? 3 : 1}
          keyExtractor={(item, idx) => `${item.id}-${idx}`}
          columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !error ? (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                No tracks found.
              </Text>
            ) : undefined
          }
          renderItem={({ item, index }) =>
            viewMode === 'grid' ? (
              <GridCoverTile
                item={item}
                index={index}
                isActive={currentTrack?.id === item.id}
                isPlaying={isPlaying}
                onPress={() => playTrack(item, displayedResults)}
                onLongPress={() => onAddToPlaylist(item)}
              />
            ) : (
              <TrackRow
                track={item}
                isActive={currentTrack?.id === item.id}
                isPlaying={isPlaying}
                isLiked={likedIds.has(item.id)}
                onPress={() => playTrack(item, displayedResults)}
                onToggleLike={() => toggleLike(item)}
                onAddToPlaylist={() => onAddToPlaylist(item)}
              />
            )
          }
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
