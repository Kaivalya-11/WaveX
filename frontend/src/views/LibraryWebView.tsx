"use client";

import React, { useState } from 'react';
import { ArrowLeft, FolderPlus, Heart, MusicNotes as Music, Pause, Play, Plus, Trash as Trash2 } from '@phosphor-icons/react';
import { usePlayer } from '@/context/PlayerContext';
import { usePlaylists } from '@/context/PlaylistContext';
import { useTheme } from '@/context/ThemeContext';
import { getFallbackCover } from '@/lib/mediaAssets';
import { Playlist, Track } from '@/types/music';

type LibTab = 'liked' | 'playlists' | 'downloads';

export function LibraryWebView({ onAddToPlaylist }: { onAddToPlaylist: (track: Track) => void }) {
  const { currentTrack, isPlaying, liked, likedTracks, playTrack, toggleLike } = usePlayer();
  const { customPlaylists, downloadedTracks, createPlaylist, deletePlaylist, removeDownload } = usePlaylists();
  const { colors } = useTheme();

  const [tab, setTab] = useState<LibTab>('liked');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  const [newName, setNewName] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await createPlaylist(newName.trim());
    setNewName('');
  };

  const renderRow = (track: Track, list: Track[], onRemove?: () => void) => {
    const active = currentTrack?.id === track.id;
    const isLiked = liked.has(track.id);
    return (
      <div
        key={track.id}
        onClick={() => playTrack(track, list)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: 10,
          borderRadius: 14,
          background: active ? colors.surfaceRaised : colors.surface,
          border: `1px solid ${active ? colors.borderActive : colors.border}`,
          cursor: 'pointer',
          marginBottom: 8,
        }}
      >
        <div style={{ position: 'relative', width: 48, height: 48, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
          <img
            src={track.cover || getFallbackCover(track.id)}
            alt={track.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {active && (
            <div style={{ position: 'absolute', inset: 0, background: `${colors.accent}cc`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
              {isPlaying ? <Pause size={16} weight="fill" color="#FFF" /> : <Play size={16} weight="fill" color="#FFF" />}
            </div>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: active ? colors.accent : colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {track.title}
          </div>
          <div style={{ fontSize: 12, color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {track.artist}
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
          style={{ background: 'none', border: 'none', color: isLiked ? colors.danger : colors.textMuted, cursor: 'pointer', padding: 6 }}
        >
          <Heart size={16} weight={isLiked ? 'fill' : 'regular'} color={isLiked ? colors.danger : 'currentColor'} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onAddToPlaylist(track); }}
          style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer', padding: 6 }}
        >
          <Plus size={16} />
        </button>
        {onRemove && (
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            style={{ background: 'none', border: 'none', color: colors.danger, cursor: 'pointer', padding: 6 }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    );
  };

  if (selectedPlaylist) {
    const livePl = customPlaylists.find((p) => p.id === selectedPlaylist.id) || selectedPlaylist;
    const tracks = livePl.tracks || [];
    return (
      <div style={{ padding: '16px 24px 40px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button
            onClick={() => setSelectedPlaylist(null)}
            style={{
              width: 38, height: 38, borderRadius: '50%',
              background: colors.surface, border: `1px solid ${colors.border}`,
              color: colors.text, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: colors.text }}>{livePl.name}</div>
            <div style={{ fontSize: 12, color: colors.textMuted }}>{tracks.length} songs</div>
          </div>
        </div>
        {tracks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 36, color: colors.textMuted }}>No songs in this playlist yet.</div>
        ) : (
          tracks.map((t) => renderRow(t, tracks))
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: '16px 24px 40px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: colors.eyebrow, marginBottom: 4 }}>YOUR COLLECTION</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: colors.text, margin: '0 0 16px' }}>Library</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        {(['liked', 'playlists', 'downloads'] as LibTab[]).map((k) => {
          const active = tab === k;
          const label = k === 'liked' ? `Liked (${likedTracks.length})` : k === 'playlists' ? `Playlists (${customPlaylists.length})` : `Downloads (${downloadedTracks.length})`;
          return (
            <button
              key={k}
              onClick={() => setTab(k)}
              style={{
                flex: 1, padding: '10px 8px', borderRadius: 999,
                border: `1px solid ${active ? colors.accent : colors.border}`,
                background: active ? colors.accent : colors.surface,
                color: active ? '#FFFFFF' : colors.textMuted,
                fontSize: 12, fontWeight: 700, cursor: 'pointer',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {tab === 'liked' && (
        likedTracks.length === 0
          ? <div style={{ textAlign: 'center', padding: 36, color: colors.textMuted }}>Tap the heart on any song to save it here.</div>
          : likedTracks.map((t) => renderRow(t, likedTracks))
      )}

      {tab === 'playlists' && (
        <div>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New playlist name..."
              style={{
                flex: 1, height: 44, borderRadius: 12, padding: '0 14px',
                background: colors.surface, border: `1px solid ${colors.border}`, color: colors.text, outline: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                width: 44, height: 44, borderRadius: 12, border: 'none',
                background: colors.accent, color: '#FFFFFF',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <FolderPlus size={18} />
            </button>
          </form>

          {customPlaylists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => setSelectedPlaylist(pl)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: 12,
                borderRadius: 14, background: colors.surface, border: `1px solid ${colors.border}`,
                marginBottom: 8, cursor: 'pointer',
              }}
            >
              <div style={{ width: 42, height: 42, borderRadius: 10, background: colors.accent, color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Music size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: colors.text }}>{pl.name}</div>
                <div style={{ fontSize: 12, color: colors.textMuted }}>{pl.tracks?.length || 0} songs</div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); deletePlaylist(pl.id); }}
                style={{ background: 'none', border: 'none', color: colors.danger, cursor: 'pointer', padding: 6 }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'downloads' && (
        downloadedTracks.length === 0
          ? <div style={{ textAlign: 'center', padding: 36, color: colors.textMuted }}>Download songs from the player to keep them here.</div>
          : downloadedTracks.map((t) => renderRow(t, downloadedTracks, () => removeDownload(t.id)))
      )}
    </div>
  );
}
