"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowsDownUp as ArrowUpDown, DownloadSimple as DownloadCloud, Heart, Pause, Play, Plus, MagnifyingGlass as SearchIcon, X } from '@phosphor-icons/react';
import { usePlayer } from '@/context/PlayerContext';
import { usePlaylists } from '@/context/PlaylistContext';
import { useTheme } from '@/context/ThemeContext';
import { getFallbackCover } from '@/lib/mediaAssets';
import { searchTracks } from '@/services/api';
import { Track } from '@/types/music';

const QUICK_TAGS = ['Arijit Singh', 'The Weeknd', 'Karan Aujla', 'Lo-Fi Beats', 'Sushin Shyam', 'Synthwave'];

export default function SearchView({
  initialQuery = '',
  onAddToPlaylist,
}: {
  initialQuery?: string;
  onAddToPlaylist: (track: Track) => void;
}) {
  const { currentTrack, isPlaying, liked, recentlyPlayed, playTrack, toggleLike, playNextInQueue } = usePlayer();
  const { downloadedTracks, addDownload } = usePlaylists();
  const { colors } = useTheme();

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterMode, setFilterMode] = useState<'songs' | 'artists'>('songs');
  const [sortAsc, setSortAsc] = useState(false);

  const runSearch = useCallback(async (q: string) => {
    const clean = q.trim();
    if (!clean) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await searchTracks(clean);
      setResults(data || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
  }, [initialQuery, runSearch]);

  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setResults([]);
      return;
    }
    if (clean.length < 2) return;
    const t = setTimeout(() => runSearch(clean), 350);
    return () => clearTimeout(t);
  }, [query, runSearch]);

  const isSearching = query.trim().length > 0;
  const list = useMemo(() => {
    const base = isSearching ? results : recentlyPlayed;
    const arr = [...base];
    if (sortAsc) {
      arr.sort((a, b) =>
        filterMode === 'artists' ? a.artist.localeCompare(b.artist) : a.title.localeCompare(b.title)
      );
    }
    return arr;
  }, [filterMode, isSearching, recentlyPlayed, results, sortAsc]);

  return (
    <div style={{ padding: '16px 24px 40px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Top Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <button
          onClick={() => setSortAsc((s) => !s)}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: sortAsc ? colors.accent : colors.surface,
            border: `1px solid ${colors.border}`,
            color: sortAsc ? '#FFFFFF' : colors.text,
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}
        >
          <ArrowUpDown size={17} />
        </button>

        <div style={{ display: 'flex', background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 999, padding: 3 }}>
          {(['songs', 'artists'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setFilterMode(m)}
              style={{
                padding: '6px 16px', borderRadius: 999, border: 'none', cursor: 'pointer',
                background: filterMode === m ? colors.surfaceCard : 'transparent',
                color: filterMode === m ? colors.text : colors.textMuted,
                fontSize: 13, fontWeight: 700, textTransform: 'capitalize',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <div style={{ width: 40 }} />
      </div>

      {/* Pill Search Box */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 999, background: colors.surface, border: `1px solid ${colors.border}`, marginBottom: 14 }}>
        <SearchIcon size={17} color={colors.textMuted} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') runSearch(query); }}
          placeholder="Search..."
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: colors.text, fontSize: 14 }}
        />
        {query.length > 0 && (
          <button onClick={() => { setQuery(''); setResults([]); }} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {/* Quick Filter Chips */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 10, marginBottom: 8 }}>
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            onClick={() => { setQuery(tag); runSearch(tag); }}
            style={{
              padding: '6px 12px', borderRadius: 999, whiteSpace: 'nowrap', cursor: 'pointer',
              background: colors.surface, border: `1px solid ${colors.border}`, color: colors.text, fontSize: 12, fontWeight: 600,
            }}
          >
            {tag}
          </button>
        ))}
      </div>

      {!isSearching && !loading && recentlyPlayed.length > 0 && (
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: colors.eyebrow, marginBottom: 10 }}>
          RECENT HISTORY
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 36, color: colors.textMuted }}>Searching...</div>
      ) : list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 36, color: colors.textMuted, fontSize: 14 }}>
          {isSearching ? 'No tracks found.' : 'Your search & listening history will appear here.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {list.map((track, idx) => {
            const active = currentTrack?.id === track.id;
            const isLiked = liked.has(track.id);
            const isDl = downloadedTracks.some((d) => d.id === track.id);
            return (
              <div
                key={`${track.id}-${idx}`}
                onClick={() => playTrack(track, list)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: 10,
                  borderRadius: 14, background: active ? colors.surfaceRaised : colors.surface,
                  border: `1px solid ${active ? colors.borderActive : colors.border}`, cursor: 'pointer',
                }}
              >
                <div style={{ position: 'relative', width: 48, height: 48, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                  <img src={track.cover || getFallbackCover(track.id)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {active && (
                    <div style={{ position: 'absolute', inset: 0, background: `${colors.accent}cc`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
                      {isPlaying ? <Pause size={16} weight="fill" color="#FFF" /> : <Play size={16} weight="fill" color="#FFF" />}
                    </div>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: active ? colors.accent : colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.title}</div>
                  <div style={{ fontSize: 12, color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{track.artist}</div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); playNextInQueue(track); }}
                  title="Play Next"
                  style={{ padding: '4px 8px', borderRadius: 999, background: colors.surfaceCard, border: `1px solid ${colors.border}`, color: colors.textMuted, fontSize: 10, fontWeight: 700, cursor: 'pointer' }}
                >
                  Next
                </button>
                <button onClick={(e) => { e.stopPropagation(); toggleLike(track); }} style={{ background: 'none', border: 'none', color: isLiked ? colors.danger : colors.textMuted, cursor: 'pointer', padding: 4 }}>
                  <Heart size={16} weight={isLiked ? 'fill' : 'regular'} color={isLiked ? colors.danger : 'currentColor'} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); addDownload(track); }} style={{ background: 'none', border: 'none', color: isDl ? colors.success : colors.textMuted, cursor: 'pointer', padding: 4 }}>
                  <DownloadCloud size={16} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); onAddToPlaylist(track); }} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', padding: 4 }}>
                  <Plus size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
