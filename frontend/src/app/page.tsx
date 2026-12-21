"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  House as Home,
  MagnifyingGlass as Search,
  Plus,
  Books as Library,
  Broadcast as Radio,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Queue as ListMusic,
  ArrowsOutSimple as Maximize2,
  MusicNotes as Music2,
  SpinnerGap as Loader2,
  Sparkle as Sparkles,
  Sun,
  Moon,
  Gear as Settings,
} from "@phosphor-icons/react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { usePlayer } from "@/context/PlayerContext";
import { Track } from "@/types/music";
import { WaveXWordmark } from "@/components/WaveXWordmark";
import HomeView from "@/views/HomeView";
import SearchView from "@/views/SearchView";
import { LibraryWebView } from "@/views/LibraryWebView";
import WaveRoomsView from "@/views/WaveRoomsView";
import { NowPlayingWebModal } from "@/components/NowPlayingWebModal";
import { SettingsWebModal } from "@/components/SettingsWebModal";
import AddToPlaylistModal from "@/components/AddToPlaylistModal";

type TabKey = "home" | "search" | "library" | "rooms";

const fmtTime = (secs: number) => {
  if (!secs || isNaN(secs)) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

export default function WaveXPage() {
  const { isDark, colors, toggleTheme } = useTheme();
  const { currentUser, loginWithGoogle } = useAuth();
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    progress,
    duration,
    liked,
    shuffle,
    setShuffle,
    repeat,
    setRepeat,
    togglePlay,
    playNext,
    playPrev,
    seek,
    toggleLike,
  } = usePlayer();

  const [guestSkipped, setGuestSkipped] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [searchSeed, setSearchSeed] = useState<string>("");
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [playlistModalTrack, setPlaylistModalTrack] = useState<Track | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const locoRef = useRef<{ destroy: () => void; scrollTo?: (target: number, opts?: { immediate?: boolean }) => void } | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const LocomotiveScroll = (await import("locomotive-scroll")).default;
        if (!mounted) return;
        const instance = new LocomotiveScroll({
          lenisOptions: {
            lerp: 0.085,
            smoothWheel: true,
          },
        });
        locoRef.current = instance as unknown as typeof locoRef.current;
      } catch (e) {
        console.warn("[LocomotiveScroll] init skipped:", e);
      }
    })();
    return () => {
      mounted = false;
      locoRef.current?.destroy();
      locoRef.current = null;
    };
  }, []);

  useEffect(() => {
    locoRef.current?.scrollTo?.(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [activeTab]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      await loginWithGoogle();
    } catch (e) {
      console.error("[Login] Google sign-in error:", e);
    } finally {
      setSigningIn(false);
    }
  };

  if (!currentUser && !guestSkipped) {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
          position: "relative",
          overflow: "hidden",
          backgroundColor: colors.bg,
          color: colors.text,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -110,
            left: "50%",
            transform: "translateX(-50%)",
            width: 520,
            height: 520,
            borderRadius: "999px",
            filter: "blur(90px)",
            pointerEvents: "none",
            opacity: 0.22,
            backgroundColor: colors.accent,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 10,
            width: "100%",
            maxWidth: 420,
            borderRadius: 28,
            padding: 32,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            backgroundColor: colors.surfaceCard,
            border: `1px solid ${colors.border}`,
            boxShadow: isDark
              ? "0 24px 60px rgba(0,0,0,0.65)"
              : "0 24px 60px rgba(15,23,42,0.10)",
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <WaveXWordmark size={38} />
          </div>

          <p
            style={{
              fontSize: 14,
              lineHeight: 1.6,
              marginBottom: 28,
              color: colors.textMuted,
            }}
          >
            Stream hi-res music, host synced WaveRooms listening parties, and share custom lyric cards.
          </p>

          <div
            style={{
              width: "100%",
              borderRadius: 18,
              padding: 16,
              marginBottom: 28,
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.surfaceRaised,
              display: "flex",
              alignItems: "center",
              gap: 12,
              textAlign: "left",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                backgroundColor: colors.accentSoft,
                color: colors.accent,
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: colors.text }}>
                Cloud Sync &amp; WaveRooms
              </div>
              <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                Sign in with Google to sync playlists, likes, and listening parties across devices.
              </div>
            </div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={signingIn}
            style={{
              width: "100%",
              padding: "14px 20px",
              borderRadius: 999,
              border: "none",
              fontWeight: 700,
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              cursor: signingIn ? "not-allowed" : "pointer",
              opacity: signingIn ? 0.6 : 1,
              backgroundColor: colors.accent,
              color: "#FFFFFF",
              boxShadow: "0 8px 24px rgba(59, 66, 159, 0.35)",
            }}
          >
            {signingIn ? (
              <>
                <Loader2 size={18} />
                Signing in...
              </>
            ) : (
              "Continue with Google"
            )}
          </button>

          <button
            onClick={() => setGuestSkipped(true)}
            style={{
              marginTop: 16,
              fontSize: 12,
              fontWeight: 600,
              padding: "8px 16px",
              borderRadius: 999,
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: colors.textMuted,
            }}
          >
            Continue as Guest
          </button>
        </div>
      </div>
    );
  }

  const activeNavColor = isDark ? "#FFFFFF" : "#000000";
  const inactiveNavColor = colors.textMuted;
  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;
  const isCurrentLiked = currentTrack ? liked.has(currentTrack.id) : false;

  const avatar =
    currentUser?.photoURL?.replace(/=s96-c/, "=s200-c") ||
    `https://api.dicebear.com/9.x/thumbs/png?seed=${encodeURIComponent(
      currentUser?.displayName || "WaveX"
    )}`;

  const handlePlusAction = () => {
    if (currentTrack) {
      setPlaylistModalTrack(currentTrack);
    } else {
      setActiveTab("library");
    }
  };

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "home", label: "Home", icon: <Home size={19} weight={activeTab === "home" ? "fill" : "regular"} /> },
    { key: "search", label: "Search", icon: <Search size={19} weight={activeTab === "search" ? "bold" : "regular"} /> },
    { key: "library", label: "Library", icon: <Library size={19} weight={activeTab === "library" ? "fill" : "regular"} /> },
    { key: "rooms", label: "WaveRooms", icon: <Radio size={19} weight={activeTab === "rooms" ? "fill" : "regular"} /> },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        backgroundColor: colors.bg,
        color: colors.text,
      }}
    >
      {/* Desktop Left Sidebar */}
      {!isMobile && (
        <aside
          aria-label="Sidebar navigation"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            bottom: currentTrack ? 84 : 0,
            width: 244,
            backgroundColor: colors.surface,
            borderRight: `1px solid ${colors.border}`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "22px 16px 18px",
            zIndex: 25,
          }}
        >
          <div>
            {/* Brand Wordmark */}
            <div style={{ padding: "2px 10px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <WaveXWordmark size={26} />
              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 999,
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.surfaceCard,
                  color: colors.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>

            {/* Primary Nav */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {navItems.map((item) => {
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => setActiveTab(item.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "11px 14px",
                      borderRadius: 14,
                      border: active ? `1px solid ${colors.borderActive}` : "1px solid transparent",
                      backgroundColor: active ? colors.surfaceRaised : "transparent",
                      color: active ? activeNavColor : inactiveNavColor,
                      fontWeight: active ? 700 : 600,
                      fontSize: 14,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Prominent Purple + Action */}
            <button
              onClick={handlePlusAction}
              style={{
                marginTop: 18,
                width: "100%",
                padding: "11px 14px",
                borderRadius: 999,
                border: "none",
                backgroundColor: "#3B429F",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(59, 66, 159, 0.35)",
              }}
            >
              <Plus size={18} weight="bold" />
              <span>{currentTrack ? "Add to Playlist" : "New Playlist"}</span>
            </button>
          </div>

          {/* Bottom Account / Settings Pill */}
          <button
            onClick={() => setSettingsOpen(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 16,
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.surfaceCard,
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
            }}
          >
            <img
              src={avatar}
              alt="Profile"
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                objectFit: "cover",
                border: `1px solid ${colors.border}`,
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: colors.text,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentUser?.displayName || "Guest Listener"}
              </div>
              <div style={{ fontSize: 11, color: colors.textMuted }}>Account &amp; Settings</div>
            </div>
            <Settings size={15} style={{ color: colors.textMuted, flexShrink: 0 }} />
          </button>
        </aside>
      )}

      {/* Main Web Content */}
      <main
        style={{
          flex: 1,
          marginLeft: isMobile ? 0 : 244,
          minWidth: 0,
          paddingBottom: isMobile ? (currentTrack ? 176 : 112) : currentTrack ? 104 : 32,
        }}
      >
        {activeTab === "home" && (
          <HomeView
            hideHeader={!isMobile}
            onOpenSettings={() => setSettingsOpen(true)}
            onSearchArtist={(artist) => {
              setSearchSeed(artist);
              setActiveTab("search");
            }}
          />
        )}

        {activeTab === "search" && (
          <SearchView
            initialQuery={searchSeed}
            onAddToPlaylist={(track) => setPlaylistModalTrack(track)}
          />
        )}

        {activeTab === "library" && (
          <LibraryWebView onAddToPlaylist={(track) => setPlaylistModalTrack(track)} />
        )}

        {activeTab === "rooms" && <WaveRoomsView />}
      </main>

      {/* Desktop Docked Full-Width Web Player Bar */}
      {!isMobile && currentTrack && (
        <footer
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            height: 84,
            zIndex: 35,
            backgroundColor: colors.dockBg,
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            borderTop: `1px solid ${colors.border}`,
            padding: "0 24px",
            display: "grid",
            gridTemplateColumns: "1fr minmax(280px, 520px) 1fr",
            alignItems: "center",
            gap: 16,
          }}
        >
          {/* Left: Track Info + Like */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div
              onClick={() => setNowPlayingOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setNowPlayingOpen(true);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                minWidth: 0,
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  overflow: "hidden",
                  flexShrink: 0,
                  backgroundColor: colors.surfaceRaised,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {currentTrack.cover ? (
                  <img
                    src={currentTrack.cover}
                    alt={currentTrack.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <Music2 size={20} style={{ color: colors.textMuted }} />
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: colors.text,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {currentTrack.title}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {currentTrack.artist}
                </div>
              </div>
            </div>

            <button
              onClick={() => toggleLike(currentTrack)}
              aria-label="Like track"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: isCurrentLiked ? "#EF4444" : colors.textMuted,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 6,
                flexShrink: 0,
              }}
            >
              <Heart size={18} weight={isCurrentLiked ? "fill" : "regular"} />
            </button>
          </div>

          {/* Center: Controls + Seek Bar */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button
                onClick={() => setShuffle(!shuffle)}
                aria-label="Shuffle"
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: shuffle ? colors.accent : colors.textMuted,
                }}
              >
                <Shuffle size={16} />
              </button>
              <button
                onClick={playPrev}
                aria-label="Previous"
                style={{ border: "none", background: "transparent", cursor: "pointer", color: colors.text }}
              >
                <SkipBack size={19} weight="fill" />
              </button>
              <button
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  border: "none",
                  backgroundColor: colors.accent,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {isBuffering ? (
                  <Loader2 size={17} />
                ) : isPlaying ? (
                  <Pause size={17} weight="fill" />
                ) : (
                  <Play size={17} weight="fill" style={{ marginLeft: 2 }} />
                )}
              </button>
              <button
                onClick={playNext}
                aria-label="Next"
                style={{ border: "none", background: "transparent", cursor: "pointer", color: colors.text }}
              >
                <SkipForward size={19} weight="fill" />
              </button>
              <button
                onClick={() => setRepeat(repeat === "off" ? "all" : repeat === "all" ? "one" : "off")}
                aria-label="Repeat"
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: repeat !== "off" ? colors.accent : colors.textMuted,
                }}
              >
                <Repeat size={16} />
              </button>
            </div>

            <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 11, color: colors.textMuted, minWidth: 34, textAlign: "right" }}>
                {fmtTime(progress)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={progress || 0}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek track"
                style={{
                  flex: 1,
                  accentColor: colors.accent,
                  height: 4,
                  cursor: "pointer",
                }}
              />
              <span style={{ fontSize: 11, color: colors.textMuted, minWidth: 34 }}>
                {fmtTime(duration)}
              </span>
            </div>
          </div>

          {/* Right: Playlist + Now Playing / Lyrics / Queue */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
            <button
              onClick={() => setPlaylistModalTrack(currentTrack)}
              title="Add to Playlist"
              style={{
                padding: "7px 12px",
                borderRadius: 999,
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.surface,
                color: colors.text,
                fontSize: 12,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
              }}
            >
              <Plus size={14} />
              <span>Save</span>
            </button>
            <button
              onClick={() => setNowPlayingOpen(true)}
              title="Open Now Playing, Lyrics & Queue"
              style={{
                padding: "7px 12px",
                borderRadius: 999,
                border: `1px solid ${colors.borderActive}`,
                backgroundColor: colors.surfaceRaised,
                color: colors.accent,
                fontSize: 12,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
              }}
            >
              <ListMusic size={14} />
              <span>Lyrics &amp; Queue</span>
              <Maximize2 size={12} />
            </button>
          </div>
        </footer>
      )}

      {/* Mobile Fallback: Floating Liquid-Glass MiniPlayer + Floating Bottom Navbar */}
      {isMobile && currentTrack && (
        <div
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 84,
            zIndex: 30,
            padding: "0 16px",
            pointerEvents: "none",
          }}
        >
          <div
            onClick={() => setNowPlayingOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setNowPlayingOpen(true);
            }}
            style={{
              maxWidth: 576,
              margin: "0 auto",
              borderRadius: 18,
              padding: "10px 12px",
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.surfaceGlass,
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              boxShadow: isDark
                ? "0 16px 40px rgba(0,0,0,0.55)"
                : "0 14px 34px rgba(15,23,42,0.12)",
              pointerEvents: "auto",
              cursor: "pointer",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: 2.5,
                backgroundColor: colors.border,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${pct}%`,
                  backgroundColor: colors.accent,
                  transition: "width 0.3s linear",
                }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  overflow: "hidden",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.surfaceRaised,
                }}
              >
                {currentTrack.cover ? (
                  <img
                    src={currentTrack.cover}
                    alt={currentTrack.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <Music2 size={18} style={{ color: colors.textMuted }} />
                )}
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: colors.text,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {currentTrack.title}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {currentTrack.artist}
                </div>
              </div>

              <div
                style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => togglePlay()}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    backgroundColor: colors.accent,
                    color: "#FFFFFF",
                  }}
                >
                  {isBuffering ? (
                    <Loader2 size={16} />
                  ) : isPlaying ? (
                    <Pause size={16} weight="fill" />
                  ) : (
                    <Play size={16} weight="fill" style={{ marginLeft: 2 }} />
                  )}
                </button>
                <button
                  onClick={() => playNext()}
                  aria-label="Next track"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    border: "none",
                    background: "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: colors.text,
                  }}
                >
                  <SkipForward size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isMobile && (
        <nav
          aria-label="Primary navigation"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 12,
            zIndex: 40,
            padding: "0 16px",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              maxWidth: 448,
              height: 64,
              margin: "0 auto",
              borderRadius: 999,
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.dockBg,
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              boxShadow: isDark
                ? "0 20px 50px rgba(0,0,0,0.65)"
                : "0 16px 40px rgba(15,23,42,0.14)",
              padding: "0 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pointerEvents: "auto",
              position: "relative",
            }}
          >
            <button
              onClick={() => setActiveTab("home")}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                width: 56,
                padding: "4px 0",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: activeTab === "home" ? activeNavColor : inactiveNavColor,
              }}
            >
              <Home size={20} weight={activeTab === "home" ? "fill" : "regular"} />
              <span style={{ fontSize: 10, fontWeight: 700 }}>Home</span>
            </button>

            <button
              onClick={() => setActiveTab("search")}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                width: 56,
                padding: "4px 0",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: activeTab === "search" ? activeNavColor : inactiveNavColor,
              }}
            >
              <Search size={20} weight={activeTab === "search" ? "bold" : "regular"} />
              <span style={{ fontSize: 10, fontWeight: 700 }}>Search</span>
            </button>

            <div
              style={{
                position: "relative",
                top: -14,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <button
                onClick={handlePlusAction}
                aria-label={currentTrack ? "Add current track to playlist" : "Open library"}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 999,
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  backgroundColor: "#3B429F",
                  color: "#FFFFFF",
                  boxShadow: "0 8px 22px rgba(59, 66, 159, 0.45)",
                }}
              >
                <Plus size={26} weight="bold" />
              </button>
            </div>

            <button
              onClick={() => setActiveTab("library")}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                width: 56,
                padding: "4px 0",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: activeTab === "library" ? activeNavColor : inactiveNavColor,
              }}
            >
              <Library size={20} weight={activeTab === "library" ? "fill" : "regular"} />
              <span style={{ fontSize: 10, fontWeight: 700 }}>Library</span>
            </button>

            <button
              onClick={() => setActiveTab("rooms")}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                width: 56,
                padding: "4px 0",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: activeTab === "rooms" ? activeNavColor : inactiveNavColor,
              }}
            >
              <Radio size={20} weight={activeTab === "rooms" ? "fill" : "regular"} />
              <span style={{ fontSize: 10, fontWeight: 700 }}>Rooms</span>
            </button>
          </div>
        </nav>
      )}

      {/* Modals */}
      <NowPlayingWebModal
        visible={nowPlayingOpen}
        onClose={() => setNowPlayingOpen(false)}
        onAddToPlaylist={(track) => setPlaylistModalTrack(track)}
      />

      <SettingsWebModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <AddToPlaylistModal
        track={playlistModalTrack}
        onClose={() => setPlaylistModalTrack(null)}
      />
    </div>
  );
}
