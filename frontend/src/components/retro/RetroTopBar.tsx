"use client";

import React, { useState, useEffect, useRef } from 'react';
import { usePlayer } from '@/context/PlayerContext';

interface RetroTopBarProps {
  onOpenAbout: () => void;
  onOpenStartPage: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
  isWindowMaximized: boolean;
  setIsWindowMaximized: (val: boolean | ((prev: boolean) => boolean)) => void;
  isWindowMinimized: boolean;
  setIsWindowMinimized: (val: boolean | ((prev: boolean) => boolean)) => void;
  lofiFilter: boolean;
  setLofiFilter: (val: boolean | ((prev: boolean) => boolean)) => void;
}

export default function RetroTopBar({
  onOpenAbout,
  onOpenStartPage,
  activeView,
  setActiveView,
  isWindowMaximized,
  setIsWindowMaximized,
  isWindowMinimized,
  setIsWindowMinimized,
  lofiFilter,
  setLofiFilter,
}: RetroTopBarProps) {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    volume,
    setVolume,
    isMuted,
    setIsMuted,
  } = usePlayer();

  const [timeStr, setTimeStr] = useState<string>('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const day = days[now.getDay()];
      const month = months[now.getMonth()];
      const date = now.getDate();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;

      setTimeStr(`${day} ${month} ${date}   ${hours}:${minutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = (menu: string) => {
    setActiveMenu(prev => (prev === menu ? null : menu));
  };

  // Center display title matching screenshot: "Oasis - Wonderwall - Remastered" or "/home/fun - qutebrowser"
  const titleDisplay = currentTrack
    ? `${currentTrack.artist} - ${currentTrack.title}`
    : activeView === 'start'
    ? '/home/fun - qutebrowser'
    : '/home/fun - wavex';

  return (
    <header
      ref={menuRef}
      role="banner"
      style={{
        position: 'relative',
        zIndex: 50,
        margin: '8px 12px 6px',
        height: '36px',
        background: '#F3EFE6',
        border: '2px solid #1A1A1A',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        fontFamily: "'Space Mono', 'Courier New', monospace",
        fontSize: '13px',
        fontWeight: 600,
        color: '#1A1A1A',
        userSelect: 'none',
        boxShadow: '1px 1px 0px #1A1A1A',
      }}
    >
      {/* Left Menu Items */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Retro 'a' Logo Button */}
        <button
          onClick={onOpenAbout}
          title="About WaveX OS"
          style={{
            width: '24px',
            height: '24px',
            background: '#1A1A1A',
            color: '#F3EFE6',
            borderRadius: '5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Space Mono', monospace",
            fontWeight: 700,
            fontSize: '13px',
            lineHeight: 1,
            cursor: 'pointer',
            transition: 'transform 0.1s ease',
          }}
          onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
          onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
        >
          a
        </button>

        {/* Menu Bar Items */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', position: 'relative' }}>
          {/* PLAY MENU */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => toggleMenu('play')}
              style={{
                background: activeMenu === 'play' ? '#1A1A1A' : 'transparent',
                color: activeMenu === 'play' ? '#F3EFE6' : '#1A1A1A',
                padding: '3px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Play
            </button>
            {activeMenu === 'play' && (
              <div
                style={{
                  position: 'absolute',
                  top: '28px',
                  left: 0,
                  background: '#F3EFE6',
                  border: '2px solid #1A1A1A',
                  borderRadius: '6px',
                  boxShadow: '3px 3px 0px #1A1A1A',
                  padding: '6px 0',
                  minWidth: '170px',
                  zIndex: 100,
                }}
              >
                <div
                  onClick={() => { togglePlay(); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  {isPlaying ? '⏸ Pause' : '▶ Play'}
                </div>
                <div
                  onClick={() => { playNext(); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  ⏭ Next Track
                </div>
                <div
                  onClick={() => { playPrev(); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  ⏮ Previous Track
                </div>
                <div style={{ height: '1px', background: '#1A1A1A', margin: '4px 0' }} />
                <div
                  onClick={() => { setIsMuted(!isMuted); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  {isMuted ? '🔊 Unmute' : '🔇 Mute'}
                </div>
                <div
                  onClick={() => { setVolume(volume === 1 ? 0.5 : 1); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  🎚 Set Vol to {volume === 1 ? '50%' : '100%'}
                </div>
              </div>
            )}
          </div>

          {/* EDIT MENU */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => toggleMenu('edit')}
              style={{
                background: activeMenu === 'edit' ? '#1A1A1A' : 'transparent',
                color: activeMenu === 'edit' ? '#F3EFE6' : '#1A1A1A',
                padding: '3px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Edit
            </button>
            {activeMenu === 'edit' && (
              <div
                style={{
                  position: 'absolute',
                  top: '28px',
                  left: 0,
                  background: '#F3EFE6',
                  border: '2px solid #1A1A1A',
                  borderRadius: '6px',
                  boxShadow: '3px 3px 0px #1A1A1A',
                  padding: '6px 0',
                  minWidth: '160px',
                  zIndex: 100,
                }}
              >
                <div
                  onClick={() => { setActiveView('search'); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  🔍 Search Tracks
                </div>
                <div
                  onClick={() => { setActiveView('liked'); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  ♥ Liked Songs
                </div>
                <div
                  onClick={() => { setActiveView('downloads'); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  💾 Downloads
                </div>
              </div>
            )}
          </div>

          {/* VIDEO / VIEW MENU */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => toggleMenu('video')}
              style={{
                background: activeMenu === 'video' ? '#1A1A1A' : 'transparent',
                color: activeMenu === 'video' ? '#F3EFE6' : '#1A1A1A',
                padding: '3px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Video
            </button>
            {activeMenu === 'video' && (
              <div
                style={{
                  position: 'absolute',
                  top: '28px',
                  left: 0,
                  background: '#F3EFE6',
                  border: '2px solid #1A1A1A',
                  borderRadius: '6px',
                  boxShadow: '3px 3px 0px #1A1A1A',
                  padding: '6px 0',
                  minWidth: '180px',
                  zIndex: 100,
                }}
              >
                <div
                  onClick={() => { setActiveView('lyrics'); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  🎤 Show Synchronized Lyrics
                </div>
                <div
                  onClick={() => { setActiveView('home'); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  🏠 WaveX Home Hub
                </div>
                <div
                  onClick={() => { onOpenStartPage(); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  🌐 Start Page / Browser
                </div>
              </div>
            )}
          </div>

          {/* WINDOW MENU */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => toggleMenu('window')}
              style={{
                background: activeMenu === 'window' ? '#1A1A1A' : 'transparent',
                color: activeMenu === 'window' ? '#F3EFE6' : '#1A1A1A',
                padding: '3px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Window
            </button>
            {activeMenu === 'window' && (
              <div
                style={{
                  position: 'absolute',
                  top: '28px',
                  left: 0,
                  background: '#F3EFE6',
                  border: '2px solid #1A1A1A',
                  borderRadius: '6px',
                  boxShadow: '3px 3px 0px #1A1A1A',
                  padding: '6px 0',
                  minWidth: '170px',
                  zIndex: 100,
                }}
              >
                <div
                  onClick={() => {
                    setIsWindowMinimized(false);
                    setIsWindowMaximized(prev => !prev);
                    setActiveMenu(null);
                  }}
                  className="retro-dropdown-item"
                >
                  {isWindowMaximized ? '🗗 Restore Window' : '🗖 Maximize Window'}
                </div>
                <div
                  onClick={() => {
                    setIsWindowMinimized(prev => !prev);
                    setActiveMenu(null);
                  }}
                  className="retro-dropdown-item"
                >
                  {isWindowMinimized ? '👁 Show Window' : '⎯ Minimize to Desktop'}
                </div>
              </div>
            )}
          </div>

          {/* ENJOY MENU */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => toggleMenu('enjoy')}
              style={{
                background: activeMenu === 'enjoy' ? '#1A1A1A' : 'transparent',
                color: activeMenu === 'enjoy' ? '#F3EFE6' : '#1A1A1A',
                padding: '3px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Enjoy
            </button>
            {activeMenu === 'enjoy' && (
              <div
                style={{
                  position: 'absolute',
                  top: '28px',
                  left: 0,
                  background: '#F3EFE6',
                  border: '2px solid #1A1A1A',
                  borderRadius: '6px',
                  boxShadow: '3px 3px 0px #1A1A1A',
                  padding: '6px 0',
                  minWidth: '180px',
                  zIndex: 100,
                }}
              >
                <div
                  onClick={() => { setLofiFilter(prev => !prev); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  {lofiFilter ? '✓ Lo-Fi CRT Filter (ON)' : '📻 Lo-Fi CRT Filter (OFF)'}
                </div>
                <div
                  onClick={() => { onOpenAbout(); setActiveMenu(null); }}
                  className="retro-dropdown-item"
                >
                  ☕ About WaveX Workstation
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center Title: Track Name or Window Path */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          maxWidth: '38%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          letterSpacing: '-0.3px',
          fontWeight: 600,
          color: '#1A1A1A',
          pointerEvents: 'none',
        }}
      >
        {titleDisplay}
      </div>

      {/* Right Live Date & Time */}
      <div
        style={{
          letterSpacing: '0.2px',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          fontSize: '12.5px',
        }}
      >
        {timeStr}
      </div>

      <style>{`
        .retro-dropdown-item {
          padding: 6px 14px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 500;
          color: #1A1A1A;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: background 0.1s ease;
        }
        .retro-dropdown-item:hover {
          background: #1A1A1A;
          color: #F3EFE6;
        }
      `}</style>
    </header>
  );
}
