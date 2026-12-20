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
import {
  CORE_TRACKS,
  FEATURED_TRACK,
  POPULAR_ARTISTS_LIST,
  getHighResCoverUrl,
} from '../lib/mediaAssets';
import { fetchFeaturedTracks, getApiBaseUrl, searchTracks } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';
import {
  FONT_SANS,
  FONT_SERIF,
  getCardStyle,
  RADIUS,
  SPACING,
} from '../theme/tokens';
import { TrackRow } from '../components/TrackRow';
import { WaveLoader } from '../components/WaveLoader';

const FILTER_PILLS = ['Browse', 'Top Charts', 'New Releases', 'Shuffle Play'] as const;

interface HomeScreenProps {
  onAddToPlaylist: (track: Track) => void;
  onSearchArtist: (artist: string) => void;
}

export function HomeScreen({ onAddToPlaylist, onSearchArtist }: HomeScreenProps) {
  const { user, backendOnline, pingBackend } = useAuth();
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

    const base = getApiBaseUrl();
    tracks.slice(0, 3).forEach((t) => {
      fetch(`${base}/api/stream/prefetch?videoId=${encodeURIComponent(t.id)}`).catch(() => {});
    });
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
  const blastPair = featuredTracks.slice(0, 2);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header: Avatar + WaveX Wordmark + Theme Toggle */}
      <View style={styles.topHeader}>
        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: user.avatar }}
            style={[styles.avatar, { borderColor: colors.border }]}
          />
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: backendOnline ? colors.badgeGreen : colors.badgePink,
                borderColor: colors.bg,
              },
            ]}
          />
        </View>

        <Text style={[styles.wordmark, { color: colors.text }]}>WaveX</Text>

        <TouchableOpacity
          style={[
            styles.themeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={toggleTheme}
          activeOpacity={0.8}
          accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun size={18} color={colors.accent} />
          ) : (
            <Moon size={18} color={colors.accent} />
          )}
        </TouchableOpacity>
      </View>

      {/* Exclusive Featured Landscape Card (Velora Light + Atmospheric Dark Scrim) */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>EXCLUSIVE PLAYLIST</Text>
        <Text style={[styles.heroHeading, { color: colors.text }]}>Best Picks for You</Text>

        <TouchableOpacity
          style={[styles.heroCard, cardStyle]}
          activeOpacity={0.9}
          onPress={() => playTrack(FEATURED_TRACK, featuredTracks)}
        >
          <Image
            source={{ uri: getHighResCoverUrl(FEATURED_TRACK.cover, FEATURED_TRACK.id) }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroScrim} />

          <View style={styles.heroTopRow}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>Trending #1</Text>
            </View>
            <TouchableOpacity
              style={styles.heroGlassBtn}
              onPress={(e) => {
                e.stopPropagation();
                toggleLike(FEATURED_TRACK);
              }}
            >
              <Heart
                size={16}
                color={featuredLiked ? '#EF4444' : '#FFFFFF'}
                fill={featuredLiked ? '#EF4444' : 'transparent'}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.heroBottomRow}>
            <View style={styles.heroTextCol}>
              <Text style={styles.heroTitle} numberOfLines={1}>
                {FEATURED_TRACK.title}
              </Text>
              <Text style={styles.heroSub} numberOfLines={1}>
                {FEATURED_TRACK.artist}
              </Text>
            </View>

            <View style={styles.heroPlayCircle}>
              <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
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
                {
                  backgroundColor: active ? colors.accent : colors.surface,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}
              onPress={() => handlePillPress(pill)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: active ? colors.textOnAccent : colors.textMuted },
                ]}
              >
                {pill}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Blast Today — 2-Column Tactile Vinyl-Ring Cards */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>BLAST TODAY</Text>
        <View style={styles.blastGrid}>
          {blastPair.map((track, idx) => (
            <TouchableOpacity
              key={`blast-${track.id}`}
              style={[styles.blastTile, cardStyle, { backgroundColor: colors.surface }]}
              activeOpacity={0.85}
              onPress={() => playTrack(track, featuredTracks)}
            >
              <View style={[styles.vinylRing, { borderColor: colors.border }]}>
                <Image
                  source={{ uri: getHighResCoverUrl(track.cover, track.id) }}
                  style={styles.vinylArt}
                />
                <View
                  style={[
                    styles.vinylBadge,
                    { backgroundColor: idx === 0 ? colors.badgeGreen : colors.badgeIndigo },
                  ]}
                >
                  <Play size={10} color="#FFFFFF" fill="#FFFFFF" />
                </View>
              </View>

              <Text style={[styles.blastEyebrow, { color: colors.eyebrow }]}>
                {idx === 0 ? 'PUBLIC MIX' : 'DAILY DROP'}
              </Text>
              <Text style={[styles.blastTitle, { color: colors.text }]} numberOfLines={1}>
                {track.title}
              </Text>
              <Text style={[styles.blastSub, { color: colors.textMuted }]} numberOfLines={1}>
                {track.artist}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Popular Artists — 3D Extruded Colored "Box" Tiles (from Dark mode DESIGN.md) */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>POPULAR ARTISTS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.artistRow}>
          {POPULAR_ARTISTS_LIST.map((artist, idx) => {
            const rimColor = colors.boxColors[idx % colors.boxColors.length];
            return (
              <TouchableOpacity
                key={artist.name}
                style={styles.artistBoxWrap}
                activeOpacity={0.85}
                onPress={() => onSearchArtist(artist.name)}
              >
                {/* 3D Extruded Depth Base */}
                <View style={[styles.artistBoxDepth, { backgroundColor: rimColor }]} />
                <View
                  style={[
                    styles.artistBoxFace,
                    { borderColor: rimColor, backgroundColor: colors.surfaceCard },
                  ]}
                >
                  <Image source={{ uri: artist.img }} style={styles.artistImg} />
                </View>
                <Text style={[styles.artistName, { color: colors.text }]} numberOfLines={1}>
                  {artist.name}
                </Text>
                <Text style={[styles.artistSub, { color: colors.textMuted }]} numberOfLines={1}>
                  {artist.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Jump Back In */}
      {recentlyPlayed.length > 0 && (
        <View style={styles.sectionBlock}>
          <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>JUMP BACK IN</Text>
          {recentlyPlayed.slice(0, 3).map((track) => (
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

      {/* Ranked Category Feed */}
      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.eyebrow, { color: colors.eyebrow }]}>
            {activePill === 'Top Charts'
              ? 'TOP CHARTS'
              : activePill === 'New Releases'
                ? 'NEW RELEASES'
                : 'TRENDING NOW'}
          </Text>
          {loading && <WaveLoader size="sm" />}
        </View>
        {featuredTracks.map((track, idx) => (
          <TrackRow
            key={track.id}
            track={track}
            rank={idx + 1}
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
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 165,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    marginBottom: SPACING.lg,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
  },
  statusDot: {
    position: 'absolute',
    right: -1,
    top: -1,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
  wordmark: {
    fontFamily: FONT_SERIF,
    fontSize: 25,
    fontWeight: '700',
    fontStyle: 'italic',
    paddingHorizontal: 10,
    paddingVertical: 2,
    letterSpacing: 0.3,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBlock: {
    marginBottom: SPACING.lg,
  },
  eyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 6,
  },
  heroHeading: {
    fontFamily: FONT_SANS,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginBottom: SPACING.sm + 4,
  },
  heroCard: {
    height: 184,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8, 10, 20, 0.42)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  heroPillText: {
    color: '#FFFFFF',
    fontFamily: FONT_SANS,
    fontSize: 11,
    fontWeight: '600',
  },
  heroGlassBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroTextCol: {
    flex: 1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontFamily: FONT_SANS,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  heroSub: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontFamily: FONT_SANS,
    fontSize: 13,
    marginTop: 2,
  },
  heroPlayCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillScroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: SPACING.lg,
  },
  pillRow: {
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  filterPillText: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '600',
  },
  blastGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  blastTile: {
    flex: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    alignItems: 'center',
  },
  vinylRing: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.full,
    borderWidth: 3,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  vinylArt: {
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.full,
  },
  vinylBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  blastEyebrow: {
    fontFamily: FONT_SANS,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  blastTitle: {
    fontFamily: FONT_SANS,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
    textAlign: 'center',
  },
  blastSub: {
    fontFamily: FONT_SANS,
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  artistRow: {
    gap: 14,
    paddingTop: 4,
    paddingBottom: 6,
  },
  artistBoxWrap: {
    width: 96,
    alignItems: 'center',
    position: 'relative',
  },
  artistBoxDepth: {
    position: 'absolute',
    top: 6,
    width: 84,
    height: 84,
    borderRadius: RADIUS.lg,
    opacity: 0.75,
  },
  artistBoxFace: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.lg,
    borderWidth: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  artistImg: {
    width: '100%',
    height: '100%',
  },
  artistName: {
    fontFamily: FONT_SANS,
    fontSize: 12,
    fontWeight: '700',
  },
  artistSub: {
    fontFamily: FONT_SANS,
    fontSize: 10,
    marginTop: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
});
