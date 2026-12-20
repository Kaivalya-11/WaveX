import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Heart, Moon, Play, Sun } from 'lucide-react-native';
import { Track } from '../types/music';
import { CORE_TRACKS, FEATURED_TRACK, POPULAR_ARTISTS_LIST } from '../lib/mediaAssets';
import { fetchFeaturedTracks, searchTracks } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import { FONT_MONO, getCardStyle, RADIUS, SPACING } from '../theme/tokens';
import { TrackRow } from '../components/TrackRow';
import { WaveLoader } from '../components/WaveLoader';

const FILTER_PILLS = ['Browse', 'Top Charts', 'New Releases', 'Shuffle Play'] as const;

interface HomeScreenProps {
  onAddToPlaylist: (track: Track) => void;
  onSearchArtist: (artist: string) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function HomeScreen({ onAddToPlaylist, onSearchArtist }: HomeScreenProps) {
  const { user, pingBackend } = useAuth();
  const { currentTrack, isPlaying, likedIds, recentlyPlayed, playTrack, toggleLike, setShuffle } = usePlayer();
  const { colors, isDark, toggleTheme } = useTheme();
  const [featuredTracks, setFeaturedTracks] = useState<Track[]>(CORE_TRACKS);
  const [activePill, setActivePill] = useState<string>('Browse');
  const [loading, setLoading] = useState(true);

  const cardStyle = getCardStyle(colors);

  const loadHome = async () => {
    setLoading(true);
    await pingBackend();
    const tracks = await fetchFeaturedTracks();
    setFeaturedTracks(tracks);
    setLoading(false);
  };

  useEffect(() => {
    loadHome();
  }, []);

  const handlePillPress = async (pill: string) => {
    setActivePill(pill);
    if (pill === 'Shuffle Play') {
      const pool = featuredTracks.length > 0 ? featuredTracks : CORE_TRACKS;
      setShuffle(true);
      const rand = pool[Math.floor(Math.random() * pool.length)];
      await playTrack(rand, pool);
      return;
    }

    setLoading(true);
    try {
      if (pill === 'Browse') {
        const tracks = await fetchFeaturedTracks();
        setFeaturedTracks(tracks);
      } else if (pill === 'Top Charts') {
        const tracks = await searchTracks('top 50 global hits');
        if (tracks.length > 0) setFeaturedTracks(tracks);
      } else if (pill === 'New Releases') {
        const tracks = await searchTracks('latest new release songs');
        if (tracks.length > 0) setFeaturedTracks(tracks);
      }
    } catch {
      // Keep current tracks on network error
    } finally {
      setLoading(false);
    }
  };

  const featuredLiked = likedIds.has(FEATURED_TRACK.id);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
    >
      {/* Top Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillScroll}
        contentContainerStyle={styles.pillRow}
      >
        {FILTER_PILLS.map((pill) => {
          const active = activePill === pill;
          return (
            <TouchableOpacity
              key={pill}
              style={[
                styles.filterPill,
                cardStyle,
                { backgroundColor: active ? colors.accent : colors.surface },
              ]}
              onPress={() => handlePillPress(pill)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: active ? colors.textOnAccent : colors.text },
                ]}
              >
                {pill}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Greeting + Dark/Light Mode Toggle */}
      <View style={styles.greetingRow}>
        <View style={styles.greetingBlock}>
          <Text style={[styles.greetingTitle, { color: colors.text }]}>
            ☀ {getGreeting()}, {user.name.split(' ')[0]}
          </Text>
          <Text style={[styles.greetingDate, { color: colors.textMuted }]}>
            {getFormattedDate()}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.themeToggleBtn,
            cardStyle,
            { backgroundColor: isDark ? colors.surfaceCard : colors.surface },
          ]}
          onPress={toggleTheme}
          activeOpacity={0.8}
          accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun size={18} color={colors.accent} />
          ) : (
            <Moon size={18} color={colors.text} />
          )}
        </TouchableOpacity>
      </View>

      {/* Curated Featured Track Card */}
      <View style={[styles.heroCard, cardStyle, { backgroundColor: colors.surface }]}>
        <Image
          source={{ uri: FEATURED_TRACK.cover }}
          style={[
            styles.heroCover,
            { backgroundColor: colors.surfaceCard, borderColor: colors.border },
          ]}
        />

        <View style={styles.heroInfo}>
          <Text style={[styles.heroTitle, { color: colors.text }]} numberOfLines={2}>
            {FEATURED_TRACK.title}
          </Text>
          <Text style={[styles.heroArtist, { color: colors.textMuted }]} numberOfLines={1}>
            {FEATURED_TRACK.artist}
          </Text>

          <View style={styles.heroMetaRow}>
            <View
              style={[
                styles.trendingTag,
                { backgroundColor: colors.accent, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.trendingTagText, { color: colors.textOnAccent }]}>
                Malayalam Trending #1
              </Text>
            </View>
            <Text style={[styles.heroDuration, { color: colors.textMuted }]}>• 3:33 min</Text>
          </View>
        </View>

        <View style={styles.heroActions}>
          <TouchableOpacity
            style={[
              styles.heroCircleBtn,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
            onPress={() => toggleLike(FEATURED_TRACK)}
          >
            <Heart
              size={16}
              color={featuredLiked ? colors.danger : colors.text}
              fill={featuredLiked ? colors.danger : 'transparent'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.heroCircleBtn,
              { backgroundColor: colors.accent, borderColor: colors.border },
            ]}
            onPress={() => playTrack(FEATURED_TRACK, featuredTracks)}
          >
            <Play size={16} color={colors.textOnAccent} fill={colors.textOnAccent} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Popular Artists */}
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Popular Artists</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.artistScroll}>
        {POPULAR_ARTISTS_LIST.map((artist, idx) => (
          <TouchableOpacity
            key={artist.name}
            style={styles.artistCard}
            onPress={() => onSearchArtist(artist.name)}
          >
            <View style={[styles.artistImgWrap, cardStyle, { backgroundColor: colors.surface }]}>
              <Image source={{ uri: artist.img }} style={styles.artistImg} />
            </View>
            <Text style={[styles.artistName, { color: colors.text }]} numberOfLines={1}>
              {artist.name}
            </Text>
            <View
              style={[
                styles.artistPill,
                {
                  backgroundColor: idx === 1 ? colors.accent : colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.artistSub,
                  { color: idx === 1 ? colors.textOnAccent : colors.text },
                ]}
                numberOfLines={1}
              >
                {artist.sub}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Jump Back In (Recently Played) */}
      {recentlyPlayed.length > 0 && (
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>JUMP BACK IN</Text>
          {recentlyPlayed.slice(0, 4).map((track) => (
            <TrackRow
              key={`recent-${track.id}`}
              track={track}
              isActive={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              isLiked={likedIds.has(track.id)}
              onPress={() => playTrack(track, recentlyPlayed)}
              onToggleLike={() => toggleLike(track)}
              onAddToPlaylist={() => onAddToPlaylist(track)}
            />
          ))}
        </View>
      )}

      {/* Category Feed */}
      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {activePill === 'Top Charts'
              ? 'Top Charts'
              : activePill === 'New Releases'
                ? 'New Releases'
                : 'Trending Now'}
          </Text>
          {loading && <WaveLoader size="sm" />}
        </View>
        {featuredTracks.map((track) => (
          <TrackRow
            key={track.id}
            track={track}
            isActive={currentTrack?.id === track.id}
            isPlaying={isPlaying}
            isLiked={likedIds.has(track.id)}
            onPress={() => playTrack(track, featuredTracks)}
            onToggleLike={() => toggleLike(track)}
            onAddToPlaylist={() => onAddToPlaylist(track)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  pillScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: SPACING.md,
  },
  pillRow: {
    gap: 8,
    paddingRight: 8,
    paddingVertical: 4,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  filterPillText: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '800',
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: 8,
  },
  greetingBlock: {
    flex: 1,
  },
  greetingTitle: {
    fontFamily: FONT_MONO,
    fontSize: 19,
    fontWeight: '900',
  },
  greetingDate: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 2,
  },
  themeToggleBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
  },
  heroCard: {
    flexDirection: 'row',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm + 4,
    marginBottom: SPACING.lg,
    alignItems: 'center',
  },
  heroCover: {
    width: 82,
    height: 82,
    borderRadius: RADIUS.md,
    borderWidth: 2,
  },
  heroInfo: {
    flex: 1,
    marginLeft: SPACING.sm + 4,
    marginRight: SPACING.xs,
  },
  heroTitle: {
    fontFamily: FONT_MONO,
    fontSize: 14,
    fontWeight: '900',
  },
  heroArtist: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    marginTop: 2,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  trendingTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  trendingTagText: {
    fontFamily: FONT_MONO,
    fontSize: 9,
    fontWeight: '800',
  },
  heroDuration: {
    fontFamily: FONT_MONO,
    fontSize: 10,
  },
  heroActions: {
    gap: 8,
    alignItems: 'center',
  },
  heroCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  sectionTitle: {
    fontFamily: FONT_MONO,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: SPACING.sm + 2,
  },
  artistScroll: {
    marginBottom: SPACING.lg,
  },
  artistCard: {
    width: 112,
    marginRight: SPACING.sm + 4,
    alignItems: 'center',
  },
  artistImgWrap: {
    width: 74,
    height: 74,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: 6,
  },
  artistImg: {
    width: '100%',
    height: '100%',
  },
  artistName: {
    fontFamily: FONT_MONO,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  artistPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  artistSub: {
    fontFamily: FONT_MONO,
    fontSize: 9,
    fontWeight: '700',
  },
  sectionBlock: {
    marginBottom: SPACING.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
