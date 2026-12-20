import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Search as SearchIcon, X } from 'lucide-react-native';
import { Track } from '../types/music';
import { searchTracks } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { TrackRow } from '../components/TrackRow';
import { WaveLoader } from '../components/WaveLoader';

const QUICK_TAGS = ['Arijit Singh', 'The Weeknd', 'Karan Aujla', 'Lo-Fi Beats', 'Sushin Shyam', 'Synthwave'];

interface SearchScreenProps {
  initialQuery?: string;
  onAddToPlaylist: (track: Track) => void;
}

export function SearchScreen({ initialQuery = '', onAddToPlaylist }: SearchScreenProps) {
  const { currentTrack, isPlaying, likedIds, playTrack, toggleLike } = usePlayer();
  const { colors } = useTheme();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
        setResults(tracks);
      }
    } catch (err) {
      if (seq === searchSeqRef.current) {
        setError(err instanceof Error ? err.message : 'Search failed. Is backend running?');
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

  // Live debounced search as the user types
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

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={[styles.heading, { color: colors.text }]}>Search</Text>

      <View style={[styles.searchBox, cardStyle, { backgroundColor: colors.surface }]}>
        <SearchIcon size={17} color={colors.text} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => runSearch(query)}
          placeholder="Search songs, artists, albums.."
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
            <X size={17} color={colors.text} />
          </TouchableOpacity>
        )}
      </View>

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

      {loading && (
        <View style={styles.centerState}>
          <WaveLoader />
        </View>
      )}

      {error && !loading && (
        <View style={[styles.errorBox, { backgroundColor: colors.salmon, borderColor: colors.border }]}>
          <Text style={[styles.errorText, { color: colors.textOnAccent }]}>{error}</Text>
        </View>
      )}

      {!loading && (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            !error ? (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                Search for any song & artists.
              </Text>
            ) : undefined
          }
          renderItem={({ item }) => (
            <TrackRow
              track={item}
              isActive={currentTrack?.id === item.id}
              isPlaying={isPlaying}
              isLiked={likedIds.has(item.id)}
              onPress={() => playTrack(item, results)}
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
  heading: {
    fontFamily: FONT_MONO,
    fontSize: 20,
    fontWeight: '900',
    marginBottom: SPACING.sm + 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.sm,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: FONT_MONO,
    fontSize: 13,
  },
  chipsScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: SPACING.sm + 4,
    marginBottom: SPACING.sm,
  },
  chipsContent: {
    gap: 8,
    alignItems: 'center',
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    borderWidth: 2,
  },
  chipText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '700',
  },
  centerState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    gap: 10,
  },
  stateText: {
    fontFamily: FONT_MONO,
    fontSize: 12,
  },
  errorBox: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    borderWidth: 2,
  },
  errorText: {
    fontFamily: FONT_MONO,
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
  emptyText: {
    fontFamily: FONT_MONO,
    textAlign: 'center',
    marginTop: SPACING.xl,
    fontSize: 12,
  },
});
