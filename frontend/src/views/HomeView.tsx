"use client";

import React, { useEffect, useState } from 'react';
import { Heart, Moon, Pause, Play, Sun } from '@phosphor-icons/react';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { useTheme } from '@/context/ThemeContext';
import { CORE_TRACKS, FEATURED_TRACK, POPULAR_ARTISTS_LIST, getFallbackCover } from '@/lib/mediaAssets';
import { fetchFeaturedTracks, searchTracks } from '@/services/api';
import { Track } from '@/types/music';
import { WaveXWordmark } from '@/components/WaveXWordmark';

interface HomeViewProps {
  onOpenSettings: () => void;
  onSearchArtist: (artist: string) => void;
  hideHeader?: boolean;
}

export default function HomeView({ onOpenSettings, onSearchArtist, hideHeader = false }: HomeViewProps) {
  const { currentUser } = useAuth();
  const { currentTrack, isPlaying, liked, recentlyPlayed, playTrack, toggleLike } = usePlayer();
  const { colors, isDark, toggleTheme } = useTheme();

  const [featuredTracks, setFeaturedTracks] = useState<Track[]>(CORE_TRACKS);
  const [topCharts, setTopCharts] = useState<Track[]>([]);
  const [newReleases, setNewReleases] = useState<Track[]>([]);

  useEffect(() => {
    Promise.allSettled([
      fetchFeaturedTracks(),
      searchTracks('top 50 global hits'),
      searchTracks('latest new release songs'),
    ]).then(([featRes, chartsRes, relRes]) => {
      if (featRes.status === 'fulfilled' && featRes.value.length > 0) setFeaturedTracks(featRes.value);
      if (chartsRes.status === 'fulfilled' && chartsRes.value.length > 0) setTopCharts(chartsRes.value.slice(0, 6));
      if (relRes.status === 'fulfilled' && relRes.value.length > 0) setNewReleases(relRes.value.slice(0, 6));
    });
  }, []);

  const avatar =
    currentUser?.photoURL?.replace(/=s96-c/, '=s200-c') ||
    `https://api.dicebear.com/9.x/thumbs/png?seed=${encodeURIComponent(currentUser?.displayName || 'WaveX')}`;

  const renderGridCard = (track: Track, list: Track[], keyPrefix: string, rank?: number) => {
    const active = currentTrack?.id === track.id;
    const isLiked = liked.has(track.id);
    return (
      <div
        key={`${keyPrefix}-${track.id}`}
        onClick={() => playTrack(track, list)}
        style={{
          background: active ? colors.surfaceRaised : colors.surface,
          border: `1px solid ${active ? colors.borderActive : colors.border}`,
          borderRadius: 16,
          padding: 8,
          cursor: 'pointer',
        }}
      >
        <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', borderRadius: 12, overflow: 'hidden', marginBottom: 8 }}>
          <img
            src={track.cover || getFallbackCover(track.id)}
            alt={track.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {typeof rank === 'number' && (
            <span style={{ position: 'absolute', top: 6, left: 6, background: 'rgba(15,23,42,0.75)', color: '#FFF', fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 999 }}>
              #{rank}
            </span>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
            style={{
              position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: '50%',
              background: 'rgba(15,23,42,0.55)', border: 'none', color: isLiked ? '#EF4444' : '#FFF',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <Heart size={13} weight={isLiked ? 'fill' : 'regular'} color={isLiked ? '#EF4444' : '#FFF'} />
          </button>
          {active && (
            <div style={{ position: 'absolute', bottom: 6, right: 6, width: 26, height: 26, borderRadius: '50%', background: colors.accent, color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isPlaying ? <Pause size={12} weight="fill" color="#FFF" /> : <Play size={12} weight="fill" color="#FFF" />}
            </div>
          )}
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: active ? colors.accent : colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {track.title}
        </div>
        <div style={{ fontSize: 11, color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {track.artist}
        </div>
      </div>
    );
  };

  const blastPair = featuredTracks.slice(0, 2);
  const topTrending = featuredTracks.slice(0, 10);
  const featuredLiked = liked.has(FEATURED_TRACK.id);

  return (
    <div style={{ padding: '16px 24px 40px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Top Header: Avatar + WaveXWordmark + Icon-Only Theme Toggle (shown on mobile) */}
      {!hideHeader && (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
        <button
          onClick={onOpenSettings}
          title="Account & Settings"
          style={{ position: 'relative', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
        >
          <img src={avatar} alt="Profile" style={{ width: 38, height: 38, borderRadius: '50%', border: `1.5px solid ${colors.border}`, objectFit: 'cover' }} />
          <span style={{ position: 'absolute', right: -1, top: -1, width: 11, height: 11, borderRadius: '50%', background: colors.badgeGreen, border: `2px solid ${colors.bg}` }} />
        </button>

        <WaveXWordmark size={25} />

        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          style={{
            width: 38, height: 38, borderRadius: '50%',
            background: colors.surface, border: `1px solid ${colors.border}`,
            color: colors.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
      )}

      {/* Exclusive Playlist Hero */}
      <div style={{ marginBottom: 26 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.4, color: colors.eyebrow, marginBottom: 4 }}>EXCLUSIVE PLAYLIST</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: colors.text, margin: '0 0 12px' }}>Best Picks for You</h2>
        <div
          onClick={() => playTrack(FEATURED_TRACK, featuredTracks)}
          style={{ position: 'relative', height: 210, borderRadius: 24, overflow: 'hidden', cursor: 'pointer' }}
        >
          <img src={FEATURED_TRACK.cover} alt={FEATURED_TRACK.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,12,24,0.82), rgba(10,12,24,0.12))' }} />
          <div style={{ position: 'absolute', top: 14, left: 14, right: 14, display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ background: 'rgba(15,23,42,0.55)', color: '#FFF', padding: '5px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>
              Trending #1
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); toggleLike(FEATURED_TRACK); }}
              style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.22)', border: 'none', color: featuredLiked ? '#EF4444' : '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Heart size={16} weight={featuredLiked ? 'fill' : 'regular'} color={featuredLiked ? '#EF4444' : '#FFF'} />
            </button>
          </div>
          <div style={{ position: 'absolute', bottom: 14, left: 16, right: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#FFF' }}>{FEATURED_TRACK.title}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.84)' }}>{FEATURED_TRACK.artist}</div>
            </div>
            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(255,255,255,0.24)', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Play size={18} weight="fill" color="#FFF" />
            </div>
          </div>
        </div>
      </div>

      {/* New Releases (Grid View above Blast Today) */}
      {newReleases.length > 0 && (
        <div style={{ marginBottom: 26 }}>
          <h3 style={{ fontSize: 19, fontWeight: 800, color: colors.text, margin: '0 0 10px' }}>New Releases</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 14 }}>
            {newReleases.map((t) => renderGridCard(t, newReleases, 'rel'))}
          </div>
        </div>
      )}

      {/* Blast Today */}
      <div style={{ marginBottom: 26 }}>
        <h3 style={{ fontSize: 19, fontWeight: 800, color: colors.text, margin: '0 0 10px' }}>Blast Today</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {blastPair.map((track, idx) => (
            <div
              key={`blast-${track.id}`}
              onClick={() => playTrack(track, featuredTracks)}
              style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 20, padding: 14, textAlign: 'center', cursor: 'pointer' }}
            >
              <div style={{ position: 'relative', width: 82, height: 82, borderRadius: '50%', border: `3px solid ${colors.border}`, padding: 4, margin: '0 auto 10px' }}>
                <img src={track.cover || getFallbackCover(track.id)} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                <span style={{ position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, borderRadius: '50%', background: idx === 0 ? colors.badgeGreen : colors.badgeIndigo, color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #FFF' }}>
                  <Play size={10} weight="fill" color="#FFF" />
                </span>
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: colors.eyebrow }}>{idx === 0 ? 'PUBLIC MIX' : 'DAILY DROP'}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</div>
              <div style={{ fontSize: 11, color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Artists */}
      <div style={{ marginBottom: 26 }}>
        <h3 style={{ fontSize: 19, fontWeight: 800, color: colors.text, margin: '0 0 10px' }}>Popular Artists</h3>
        <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 6 }}>
          {POPULAR_ARTISTS_LIST.map((artist, idx) => {
            const rim = colors.boxColors[idx % colors.boxColors.length];
            return (
              <div
                key={artist.name}
                onClick={() => onSearchArtist(artist.name)}
                style={{ width: 92, flexShrink: 0, textAlign: 'center', cursor: 'pointer' }}
              >
                <img
                  src={artist.img}
                  alt={artist.name}
                  style={{ width: 82, height: 82, borderRadius: 16, border: `4px solid ${rim}`, objectFit: 'cover', boxShadow: `0 6px 0 ${rim}`, marginBottom: 8 }}
                />
                <div style={{ fontSize: 12, fontWeight: 700, color: colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{artist.name}</div>
                <div style={{ fontSize: 10, color: colors.textMuted }}>{artist.sub}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Jump Back In (Grid View) */}
      {recentlyPlayed.length > 0 && (
        <div style={{ marginBottom: 26 }}>
          <h3 style={{ fontSize: 19, fontWeight: 800, color: colors.text, margin: '0 0 10px' }}>Jump Back In</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 14 }}>
            {recentlyPlayed.slice(0, 4).map((t) => renderGridCard(t, recentlyPlayed, 'recent'))}
          </div>
        </div>
      )}

      {/* Trending Now (Top 10 Grid View) */}
      <div style={{ marginBottom: 26 }}>
        <h3 style={{ fontSize: 19, fontWeight: 800, color: colors.text, margin: '0 0 10px' }}>Trending Now</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 14 }}>
          {topTrending.map((t, idx) => renderGridCard(t, topTrending, 'trend', idx + 1))}
        </div>
      </div>

      {/* Top Charts (Grid View) */}
      {topCharts.length > 0 && (
        <div style={{ marginBottom: 26 }}>
          <h3 style={{ fontSize: 19, fontWeight: 800, color: colors.text, margin: '0 0 10px' }}>Top Charts</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 14 }}>
            {topCharts.map((t, idx) => renderGridCard(t, topCharts, 'chart', idx + 1))}
          </div>
        </div>
      )}
    </div>
  );
}
