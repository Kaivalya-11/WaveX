"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  Home,
  Compass,
  Library,
  Plus,
  Heart,
  Radio,
  Globe,
  Mic,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  ListMusic,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import { usePlaylists } from '@/context/PlaylistContext';
import { useNotification } from '@/context/NotificationContext';
import { Playlist, Track } from '@/types/music';
import { fetchLyrics } from '@/services/api';

import HomeView from '@/views/HomeView';
import SearchView from '@/views/SearchView';
import PlaylistView from '@/views/PlaylistView';
import DownloadsView from '@/views/DownloadsView';
import DashboardView from '@/views/DashboardView';
import AiPlaylistView from '@/views/AiPlaylistView';

interface LyricLine {
  time: number;
  text: string;
}

function parseLRC(lrcText: string): LyricLine[] {
  if (!lrcText) return [];
  const lines = lrcText.split('\n');
  return lines
    .map(line => {
      const match = line.match(/\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
      if (!match) return null;
      const min = parseInt(match[1], 10);
      const sec = parseFloat(match[2]);
      return {
        time: min * 60 + sec,
        text: match[3].trim(),
      };
    })
    .filter(Boolean) as LyricLine[];
}

function formatDuration(sec: number): string {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface RetroWindowProps {
  activeView: string;
  setActiveView: (view: string) => void;
  activePlaylist: Playlist | null;
  setActivePlaylist: (playlist: Playlist | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isMaximized: boolean;
  setIsMaximized: (val: boolean | ((prev: boolean) => boolean)) => void;
  isMinimized: boolean;
  setIsMinimized: (val: boolean | ((prev: boolean) => boolean)) => void;
  onOpenCreatePlaylist?: () => void;
}

export default function RetroWindow({
  activeView,
  setActiveView,
  activePlaylist,
  setActivePlaylist,
  searchQuery,
  setSearchQuery,
  isMaximized,
  setIsMaximized,
  setIsMinimized,
}: RetroWindowProps) {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    progress,
    duration,
    seek,
    volume,
    setVolume,
    isMuted,
    setIsMuted,
    liked,
    toggleLike,
    shuffle,
    setShuffle,
    repeat,
    setRepeat,
    isBuffering,
  } = usePlayer();

  const { createPlaylist } = usePlaylists();
  const { showPrompt } = useNotification();

  // Lyrics state
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [loadingLyrics, setLoadingLyrics] = useState<boolean>(false);
  const lyricsScrollRef = useRef<HTMLDivElement>(null);

  // Browser start page search state
  const [browserInput, setBrowserInput] = useState<string>('');

  // Fetch lyrics when currentTrack changes
  useEffect(() => {
    if (!currentTrack) {
      setLyrics([]);
      return;
    }

    setLoadingLyrics(true);
    fetchLyrics(currentTrack.title, currentTrack.artist)
      .then(res => {
        const parsed = parseLRC(res);
        if (parsed.length > 0) {
          setLyrics(parsed);
        } else {
          // Fallback lyrics for demonstration
          setLyrics([
            { time: 0, text: "We're no strangers to love" },
            { time: 5, text: "You know the rules and so do I" },
            { time: 9, text: "A full commitment's what I'm thinking of" },
            { time: 14, text: "You wouldn't get this from any other guy" },
            { time: 18, text: "I just wanna tell you how I'm feeling" },
            { time: 23, text: "Gotta make you understand" },
            { time: 27, text: "Never gonna give you up" },
            { time: 30, text: "Never gonna let you down" },
            { time: 34, text: "Never gonna run around and desert you" },
          ]);
        }
        setLoadingLyrics(false);
      })
      .catch(() => {
        setLyrics([
          { time: 0, text: "We're no strangers to love" },
          { time: 5, text: "You know the rules and so do I" },
          { time: 9, text: "A full commitment's what I'm thinking of" },
          { time: 14, text: "You wouldn't get this from any other guy" },
          { time: 18, text: "I just wanna tell you how I'm feeling" },
          { time: 23, text: "Gotta make you understand" },
          { time: 27, text: "Never gonna give you up" },
          { time: 30, text: "Never gonna let you down" },
        ]);
        setLoadingLyrics(false);
      });
  }, [currentTrack]);

  // Find active lyric index
  const activeLyricIndex = lyrics.findIndex((line, i) => {
    return (
      progress >= line.time &&
      (i === lyrics.length - 1 || progress < lyrics[i + 1].time)
    );
  });

  // Auto scroll lyrics into view
  useEffect(() => {
    if (lyricsScrollRef.current && activeLyricIndex >= 0) {
      const activeEl = lyricsScrollRef.current.children[activeLyricIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeLyricIndex]);

  const handleCreatePlaylistPrompt = async () => {
    const name = window.prompt('Enter new playlist name:', 'My Retro Mixtape');
    if (!name?.trim()) return;
    try {
      const pl = await createPlaylist(name.trim());
      if (pl) {
        setActivePlaylist(pl);
        setActiveView('playlist');
        showPrompt(`Created "${name.trim()}"`, 'success');
      }
    } catch {
      showPrompt('Failed to create playlist', 'error');
    }
  };

  // Seek bar click
  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seek(ratio * duration);
  };

  const isCurrentLiked = currentTrack ? liked.has(currentTrack.id) : false;

  // Window title text
  const windowTitle =
    activeView === 'start'
      ? '/home/fun - qutebrowser'
      : currentTrack
        ? `${currentTrack.artist} - ${currentTrack.title}`
        : 'Oasis - Wonderwall - Remastered';

  return (
    <main
      role="region"
      aria-label="Main Application Window"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        height: isMaximized ? '100%' : 'calc(100% - 8px)',
        maxHeight: '100%',
        background: '#F3EFE6',
        border: '2.5px solid #1A1A1A',
        borderRadius: '14px',
        boxShadow: isMaximized ? 'none' : '5px 5px 0px #1A1A1A',
        overflow: 'hidden',
        position: 'relative',
        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* ─── 1. WINDOW TITLE BAR ─── */}
      <header
        style={{
          height: '38px',
          background: '#F3EFE6',
          borderBottom: '2.5px solid #1A1A1A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          userSelect: 'none',
          fontFamily: "'Space Mono', 'Courier New', monospace",
          flexShrink: 0,
        }}
      >
        {/* Left circular window buttons ○ ○ matching screenshot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setIsMinimized(true)}
            title="Minimize Window"
            style={{
              width: '13px',
              height: '13px',
              borderRadius: '50%',
              border: '2px solid #1A1A1A',
              background: '#FAF7F0',
              cursor: 'pointer',
              display: 'inline-block',
              padding: 0,
              transition: 'background 0.15s ease, transform 0.1s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F4A594')}
            onMouseLeave={e => (e.currentTarget.style.background = '#FAF7F0')}
          />
          <button
            onClick={() => setIsMaximized(prev => !prev)}
            title={isMaximized ? "Restore" : "Maximize"}
            style={{
              width: '13px',
              height: '13px',
              borderRadius: '50%',
              border: '2px solid #1A1A1A',
              background: '#FAF7F0',
              cursor: 'pointer',
              display: 'inline-block',
              padding: 0,
              transition: 'background 0.15s ease, transform 0.1s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#9FD0CB')}
            onMouseLeave={e => (e.currentTarget.style.background = '#FAF7F0')}
          />
        </div>

        {/* Center Title */}
        <div
          style={{
            fontSize: '12.5px',
            fontWeight: 700,
            color: '#1A1A1A',
            letterSpacing: '-0.2px',
            maxWidth: '65%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {windowTitle}
        </div>

        {/* Right Toggle View Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setActiveView(activeView === 'start' ? 'lyrics' : 'start')}
            title={activeView === 'start' ? "Switch to Music Workstation" : "Switch to Start Page / Browser"}
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              border: '1.5px solid #1A1A1A',
              borderRadius: '6px',
              background: activeView === 'start' ? '#9FD0CB' : '#FAF7F0',
              color: '#1A1A1A',
              cursor: 'pointer',
            }}
          >
            {activeView === 'start' ? '🎵 Music' : '🌐 Browser'}
          </button>
        </div>
      </header>

      {/* ─── 2. WINDOW BODY: (Browser Start Page OR Music App) ─── */}
      {activeView === 'start' ? (
        /* ─── BROWSER START PAGE (Top Screenshot from user) ─── */
        <div
          style={{
            flex: 1,
            background: '#80C2C3',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px 20px',
            gap: '24px',
            overflowY: 'auto',
            fontFamily: "'Space Mono', 'Courier New', monospace",
          }}
        >
          {/* Search Box */}
          <form
            onSubmit={e => {
              e.preventDefault();
              if (browserInput.trim()) {
                setSearchQuery(browserInput.trim());
                setActiveView('search');
              }
            }}
            style={{ width: '100%', maxWidth: '440px' }}
          >
            <div
              style={{
                width: '100%',
                background: '#FAF7F0',
                border: '2.5px solid #1A1A1A',
                borderRadius: '12px',
                boxShadow: '3px 3px 0px #1A1A1A',
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <span style={{ fontSize: '14px', opacity: 0.6 }}>🔍</span>
              <input
                type="text"
                value={browserInput}
                onChange={e => setBrowserInput(e.target.value)}
                placeholder="Search music, artists, or web..."
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontFamily: "'Space Mono', monospace",
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#1A1A1A',
                }}
              />
            </div>
          </form>

          {/* Welcome Card (Exact replica from Top Screenshot) */}
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#FAF7F0',
              border: '2.5px solid #1A1A1A',
              borderRadius: '16px',
              boxShadow: '4px 4px 0px #1A1A1A',
              padding: '32px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#1A1A1A' }}>
              Welcome!
            </h1>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#555' }}>
              WaveX Workstation
            </div>

            {/* Social Pill Buttons */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {['@github', '@reddit', '@tumblr', '@spotify'].map(handle => (
                <button
                  key={handle}
                  onClick={() => {
                    setSearchQuery(handle.replace('@', ''));
                    setActiveView('search');
                  }}
                  style={{
                    padding: '6px 14px',
                    background: '#F3EFE6',
                    border: '2px solid #1A1A1A',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#1A1A1A',
                    cursor: 'pointer',
                    boxShadow: '2px 2px 0px #1A1A1A',
                  }}
                >
                  {handle}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Quick Launch Icons (YouTube, Google, Reddit, GitHub) */}
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#FAF7F0',
              border: '2.5px solid #1A1A1A',
              borderRadius: '14px',
              boxShadow: '3px 3px 0px #1A1A1A',
              padding: '12px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
            }}
          >
            <button
              onClick={() => {
                setSearchQuery('Lofi Beats');
                setActiveView('search');
              }}
              title="YouTube / Search Music"
              style={{ fontSize: '20px', cursor: 'pointer' }}
            >
              ▶️
            </button>
            <button
              onClick={() => {
                setSearchQuery('Trending Hits');
                setActiveView('search');
              }}
              title="Google / Discover"
              style={{ fontSize: '20px', cursor: 'pointer', fontWeight: 900 }}
            >
              G
            </button>
            <button
              onClick={() => setActiveView('lyrics')}
              title="Lyrics View"
              style={{ fontSize: '20px', cursor: 'pointer' }}
            >
              🎤
            </button>
            <button
              onClick={() => setActiveView('home')}
              title="WaveX Home"
              style={{ fontSize: '20px', cursor: 'pointer' }}
            >
              🐙
            </button>
          </div>
        </div>
      ) : (
        /* ─── MUSIC WORKSTATION (Bottom Screenshot from user) ─── */
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
          {/* ─── RETRO SIDEBAR (Left Column inside Window) ─── */}
          <nav
            aria-label="Retro App Navigation"
            style={{
              width: '190px',
              background: '#18191E',
              borderRight: '2px solid #1A1A1A',
              display: 'flex',
              flexDirection: 'column',
              padding: '18px 10px',
              gap: '6px',
              flexShrink: 0,
              userSelect: 'none',
              fontFamily: "'Space Mono', 'Courier New', monospace",
            }}
          >
            {/* Nav Items */}
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'search', label: 'Search', icon: Compass },
              { id: 'lyrics', label: 'Lyrics', icon: Mic },
              { id: 'playlist', label: 'Your Library', icon: Library },
            ].map(item => {
              const isActive = activeView === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    if (item.id === 'playlist') setActivePlaylist(null);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: isActive ? '#FFFFFF' : '#9E9EA7',
                    background: isActive ? '#262830' : 'transparent',
                    border: isActive ? '1px solid #3A3D4A' : '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={16} color={isActive ? '#9FD0CB' : '#9E9EA7'} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div style={{ height: '1px', background: '#2E303B', margin: '6px 4px' }} />

            {/* Create Playlist Button */}
            <button
              onClick={handleCreatePlaylistPrompt}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#9E9EA7',
                cursor: 'pointer',
              }}
            >
              <Plus size={16} />
              <span>Create Playlist</span>
            </button>

            {/* Liked Songs */}
            <button
              onClick={() => {
                setActiveView('liked');
                setActivePlaylist(null);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: activeView === 'liked' ? '#FFFFFF' : '#9E9EA7',
                background: activeView === 'liked' ? '#262830' : 'transparent',
                border: activeView === 'liked' ? '1px solid #3A3D4A' : '1px solid transparent',
                cursor: 'pointer',
              }}
            >
              <Heart
                size={16}
                color={activeView === 'liked' ? '#F4A594' : '#9E9EA7'}
                fill={activeView === 'liked' ? '#F4A594' : 'none'}
              />
              <span>Liked Songs</span>
            </button>

            {/* Your Episodes / AI Radio */}
            <button
              onClick={() => setActiveView('ai')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: activeView === 'ai' ? '#FFFFFF' : '#9E9EA7',
                background: activeView === 'ai' ? '#262830' : 'transparent',
                cursor: 'pointer',
              }}
            >
              <Radio size={16} />
              <span>Your Episodes</span>
            </button>

            {/* On Record with Glowing Red Dot (from screenshot) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#9E9EA7',
                marginTop: 'auto',
              }}
            >
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: isPlaying ? '#FF4444' : '#777',
                  boxShadow: isPlaying ? '0 0 8px #FF4444' : 'none',
                  display: 'inline-block',
                }}
              />
              <span>On Record</span>
            </div>
          </nav>

          {/* ─── MAIN VIEW CONTENT AREA ─── */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: activeView === 'lyrics' ? '#0F82B8' : '#F3EFE6',
            }}
          >
            {/* LYRICS VIEW (Matching Bottom Screenshot!) */}
            {activeView === 'lyrics' && (
              <div
                style={{
                  flex: 1,
                  background: '#0F82B8',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '40px 24px 60px',
                  position: 'relative',
                  fontFamily: "'Space Mono', 'Courier New', monospace",
                }}
              >
                {/* Lyrics Content */}
                <div
                  ref={lyricsScrollRef}
                  style={{
                    width: '100%',
                    maxWidth: '680px',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '22px',
                    padding: '20px 0',
                  }}
                >
                  {loadingLyrics ? (
                    <div style={{ color: '#FFFFFF', fontSize: '20px', fontWeight: 700 }}>
                      Loading synced lyrics...
                    </div>
                  ) : lyrics.length > 0 ? (
                    lyrics.map((line, idx) => {
                      const isActive = idx === activeLyricIndex;
                      return (
                        <div
                          key={idx}
                          onClick={() => seek(line.time)}
                          style={{
                            fontSize: isActive ? '32px' : '24px',
                            fontWeight: 700,
                            lineHeight: 1.35,
                            color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.45)',
                            cursor: 'pointer',
                            transition: 'all 0.25s ease',
                            letterSpacing: '-0.4px',
                            transform: isActive ? 'translateX(8px)' : 'none',
                          }}
                        >
                          {line.text}
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ color: '#FFFFFF', fontSize: '24px', fontWeight: 700 }}>
                      No lyrics found for this track.
                    </div>
                  )}
                </div>

                {/* Attribution Bottom Left (Exact match from bottom screenshot) */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '16px',
                    left: '24px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.65)',
                    fontWeight: 600,
                    userSelect: 'none',
                  }}
                >
                  Lyrics provided by Musixmatch
                </div>
              </div>
            )}

            {/* HOME VIEW */}
            {activeView === 'home' && (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <HomeView
                  onOpenSettings={() => setActiveView('settings')}
                  onSearchArtist={(q) => {
                    setSearchQuery(q);
                    setActiveView('search');
                  }}
                />
              </div>
            )}

            {/* SEARCH VIEW */}
            {activeView === 'search' && (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <SearchView
                  initialQuery={searchQuery}
                  onAddToPlaylist={() => {}}
                />
              </div>
            )}

            {/* PLAYLIST / LIKED VIEW */}
            {(activeView === 'playlist' || activeView === 'liked') && (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <PlaylistView
                  activeView={activeView}
                  activePlaylist={activePlaylist}
                  setActivePlaylist={setActivePlaylist}
                  setActiveView={setActiveView}
                />
              </div>
            )}

            {/* DOWNLOADS VIEW */}
            {activeView === 'downloads' && (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <DownloadsView setActiveView={setActiveView} />
              </div>
            )}

            {/* DASHBOARD / SETTINGS */}
            {activeView === 'dashboard' && (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <DashboardView />
              </div>
            )}

            {/* AI RADIO */}
            {activeView === 'ai' && (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <AiPlaylistView />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── 3. BOTTOM RETRO PLAYER BAR (Inside Window) ─── */}
      <footer
        role="region"
        aria-label="Playback Controls"
        style={{
          height: '66px',
          background: '#F3EFE6',
          borderTop: '2.5px solid #1A1A1A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          userSelect: 'none',
          fontFamily: "'Space Mono', 'Courier New', monospace",
          color: '#1A1A1A',
          flexShrink: 0,
        }}
      >
        {/* Left Playback Controls: Shuffle, Prev, Play/Pause, Next, Repeat */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', width: '22%' }}>
          <button
            onClick={() => setShuffle(!shuffle)}
            title="Shuffle"
            style={{
              cursor: 'pointer',
              color: shuffle ? '#0F82B8' : '#1A1A1A',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Shuffle size={16} />
          </button>

          <button
            onClick={playPrev}
            title="Previous"
            style={{ cursor: 'pointer', color: '#1A1A1A', display: 'flex', alignItems: 'center' }}
          >
            <SkipBack size={18} />
          </button>

          <button
            onClick={togglePlay}
            title={isPlaying ? "Pause" : "Play"}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#1A1A1A',
              color: '#F3EFE6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'transform 0.1s ease',
            }}
            onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
            onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            {isBuffering ? (
              <span style={{ fontSize: '11px' }}>⏳</span>
            ) : isPlaying ? (
              <Pause size={16} fill="#F3EFE6" />
            ) : (
              <Play size={16} fill="#F3EFE6" style={{ marginLeft: '2px' }} />
            )}
          </button>

          <button
            onClick={playNext}
            title="Next"
            style={{ cursor: 'pointer', color: '#1A1A1A', display: 'flex', alignItems: 'center' }}
          >
            <SkipForward size={18} />
          </button>

          <button
            onClick={() => setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')}
            title="Repeat"
            style={{
              cursor: 'pointer',
              color: repeat !== 'off' ? '#0F82B8' : '#1A1A1A',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {repeat === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
          </button>
        </div>

        {/* Center: Track Artwork, Title, Artist, Heart & Seek Bar */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            maxWidth: '52%',
          }}
        >
          {/* Track Info Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Thumbnail */}
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '5px',
                border: '1.5px solid #1A1A1A',
                overflow: 'hidden',
                background: '#1A1A1A',
                flexShrink: 0,
              }}
            >
              {currentTrack?.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentTrack.cover}
                  alt={currentTrack.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ color: '#fff', fontSize: '12px', textAlign: 'center', lineHeight: '30px' }}>🎵</div>
              )}
            </div>

            <div style={{ textAlign: 'left', minWidth: 0, maxWidth: '280px' }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: '#1A1A1A',
                }}
              >
                {currentTrack?.title || 'Never Gonna Give You Up'}
              </div>
              <div
                style={{
                  fontSize: '10px',
                  color: '#555',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {currentTrack?.artist || 'Rick Astley'}
              </div>
            </div>

            {/* Heart button */}
            {currentTrack && (
              <button
                onClick={() => toggleLike(currentTrack)}
                title={isCurrentLiked ? "Unlike" : "Like"}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <Heart
                  size={15}
                  color={isCurrentLiked ? '#FF4444' : '#1A1A1A'}
                  fill={isCurrentLiked ? '#FF4444' : 'none'}
                />
              </button>
            )}
          </div>

          {/* Seek Bar Row */}
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '10px', fontWeight: 600, minWidth: '28px', textAlign: 'right' }}>
              {formatDuration(progress)}
            </span>
            <div
              onClick={handleSeekClick}
              style={{
                flex: 1,
                height: '8px',
                background: '#FAF7F0',
                border: '1.5px solid #1A1A1A',
                borderRadius: '4px',
                overflow: 'hidden',
                position: 'relative',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${duration ? Math.min(100, (progress / duration) * 100) : 0}%`,
                  background: '#9FD0CB',
                }}
              />
            </div>
            <span style={{ fontSize: '10px', fontWeight: 600, minWidth: '28px' }}>
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        {/* Right: Lyrics Button, Volume Slider */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', width: '22%' }}>
          {/* Lyrics toggle button */}
          <button
            onClick={() => setActiveView(activeView === 'lyrics' ? 'home' : 'lyrics')}
            title="Toggle Synchronized Lyrics"
            style={{
              cursor: 'pointer',
              color: activeView === 'lyrics' ? '#0F82B8' : '#1A1A1A',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Mic size={17} />
          </button>

          {/* Mute button */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? "Unmute" : "Mute"}
            style={{ cursor: 'pointer', color: '#1A1A1A', display: 'flex', alignItems: 'center' }}
          >
            {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          {/* Volume slider */}
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={e => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            title={`Volume: ${Math.round(volume * 100)}%`}
            style={{
              width: '70px',
              accentColor: '#1A1A1A',
              cursor: 'pointer',
            }}
          />
        </div>
      </footer>
    </main>
  );
}
