"use client";

import React, { useState, useEffect } from 'react';
import { Monitor, AppWindow } from 'lucide-react';
import { Playlist } from '@/types/music';
import { getTokenFromUrl } from '@/services/spotify';

import RetroBackground from '@/components/retro/RetroBackground';
import RetroTopBar from '@/components/retro/RetroTopBar';
import RetroLeftWidget from '@/components/retro/RetroLeftWidget';
import RetroDesktopIcons from '@/components/retro/RetroDesktopIcons';
import RetroWindow from '@/components/retro/RetroWindow';
import { RetroAboutModal, RetroMyLifeModal } from '@/components/retro/RetroModals';
import ImportModal from '@/components/ImportModal';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 860);
    handler();
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  return isMobile;
}

export default function App() {
  const isMobile = useIsMobile();
  const [mounted, setMounted] = useState(false);

  const [activeView, setActiveView] = useState<string>("lyrics");
  const [activePlaylist, setActivePlaylist] = useState<Playlist | null>(null);
  const [search, setSearch] = useState<string>("");
  const [spotifyToken, setSpotifyToken] = useState<string | null>(null);

  // Retro Window state
  const [isWindowMaximized, setIsWindowMaximized] = useState<boolean>(false);
  const [isWindowMinimized, setIsWindowMinimized] = useState<boolean>(false);

  // Modals state
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [myLifeOpen, setMyLifeOpen] = useState<boolean>(false);
  const [lofiFilter, setLofiFilter] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    try {
      const savedView = localStorage.getItem("soundify_active_view");
      if (savedView) setActiveView(savedView);

      const token = getTokenFromUrl();
      if (token) {
        localStorage.setItem("spotify_token", token);
        setSpotifyToken(token);
      } else {
        const existingToken = localStorage.getItem("spotify_token");
        if (existingToken) setSpotifyToken(existingToken);
      }
    } catch (e) {
      console.warn("Could not read localStorage:", e);
    }
  }, []);

  const saveActiveView = (view: string) => {
    setActiveView(view);
    if (isWindowMinimized) setIsWindowMinimized(false);
    try {
      localStorage.setItem("soundify_active_view", view);
    } catch {}
  };

  const saveActivePlaylist = (playlist: Playlist | null) => {
    setActivePlaylist(playlist);
    try {
      if (playlist?.id) {
        localStorage.setItem("soundify_active_playlist", playlist.id);
      } else {
        localStorage.removeItem("soundify_active_playlist");
      }
    } catch {}
  };

  // SSR hydration safety
  if (!mounted) {
    return (
      <div
        className="retro-desktop-root flex-center"
        style={{ height: '100vh', width: '100vw', gap: '16px' }}
      >
        <Monitor size={32} strokeWidth={1.75} aria-hidden="true" />
        <span style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.02em' }}>
          Starting WaveX OS...
        </span>
      </div>
    );
  }

  return (
    <div className="retro-desktop-root">
      {/* ─── 1. RETRO BACKGROUND ─── */}
      <RetroBackground />

      {/* ─── 2. OPTIONAL LO-FI CRT FILTER OVERLAY ─── */}
      {lofiFilter && <div className="lofi-scanlines" aria-hidden="true" />}

      {/* ─── 3. SYSTEM TOP MENU BAR ─── */}
      <RetroTopBar
        onOpenAbout={() => setAboutOpen(true)}
        onOpenStartPage={() => saveActiveView('start')}
        activeView={activeView}
        setActiveView={saveActiveView}
        isWindowMaximized={isWindowMaximized}
        setIsWindowMaximized={setIsWindowMaximized}
        isWindowMinimized={isWindowMinimized}
        setIsWindowMinimized={setIsWindowMinimized}
        lofiFilter={lofiFilter}
        setLofiFilter={setLofiFilter}
      />

      {/* ─── 4. DESKTOP WORKSPACE CANVAS ─── */}
      <main className="retro-desktop-workspace">
        {/* Left Macintosh Widget Dock (Hidden if window is maximized or on mobile) */}
        {!isWindowMaximized && !isMobile && (
          <aside className="retro-desktop-side" aria-label="Desktop widgets">
            <RetroLeftWidget />
          </aside>
        )}

        {/* Center Main OS Window */}
        {!isWindowMinimized ? (
          <RetroWindow
            activeView={activeView}
            setActiveView={saveActiveView}
            activePlaylist={activePlaylist}
            setActivePlaylist={saveActivePlaylist}
            searchQuery={search}
            setSearchQuery={setSearch}
            isMaximized={isWindowMaximized}
            setIsMaximized={setIsWindowMaximized}
            isMinimized={isWindowMinimized}
            setIsMinimized={setIsWindowMinimized}
          />
        ) : (
          /* Minimized Desktop Restore Button */
          <div className="flex-center" style={{ flex: 1 }}>
            <button
              type="button"
              onClick={() => setIsWindowMinimized(false)}
              className="retro-restore-window-btn"
              aria-label="Restore WaveX window"
            >
              <AppWindow size={16} strokeWidth={2} aria-hidden="true" />
              <span>Restore WaveX Window</span>
            </button>
          </div>
        )}

        {/* Right Desktop Icons (Hidden if window is maximized or on mobile) */}
        {!isWindowMaximized && !isMobile && (
          <aside className="retro-desktop-side" aria-label="Desktop shortcuts">
            <RetroDesktopIcons
              onToggleDesktop={() => setIsWindowMinimized(prev => !prev)}
              onOpenDownloads={() => saveActiveView('downloads')}
              onOpenInternet={() => saveActiveView('start')}
              onOpenMyLife={() => setMyLifeOpen(true)}
              isWindowMinimized={isWindowMinimized}
            />
          </aside>
        )}
      </main>

      {/* ─── 5. RETRO MODALS ─── */}
      <RetroAboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
      <RetroMyLifeModal
        isOpen={myLifeOpen}
        onClose={() => setMyLifeOpen(false)}
        onOpenLiked={() => saveActiveView('liked')}
      />

      {/* Spotify Import Modal */}
      {spotifyToken && (
        <ImportModal token={spotifyToken} onClose={() => setSpotifyToken(null)} />
      )}
    </div>
  );
}
