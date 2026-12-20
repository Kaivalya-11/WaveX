"use client";

import React, { useState, useEffect } from 'react';
import { usePlayer } from '@/context/PlayerContext';

export default function RetroLeftWidget() {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    volume,
    setVolume,
    isBuffering,
  } = usePlayer();

  const [timeStr, setTimeStr] = useState('11:28 AM');
  const [cpuUsage, setCpuUsage] = useState(45);
  const [ramUsage, setRamUsage] = useState(30);

  // Live ticking clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      setTimeStr(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Subtle CPU/RAM load jitter for retro authenticity
  useEffect(() => {
    const jitter = setInterval(() => {
      if (isPlaying) {
        setCpuUsage(Math.floor(48 + Math.random() * 24));
        setRamUsage(Math.floor(28 + Math.random() * 10));
      } else {
        setCpuUsage(Math.floor(18 + Math.random() * 8));
        setRamUsage(25);
      }
    }, 2000);
    return () => clearInterval(jitter);
  }, [isPlaying]);

  // Volume slider click handler
  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newVol = Math.max(0, Math.min(1, clickX / rect.width));
    setVolume(newVol);
  };

  const trackTitle = currentTrack?.title || "Where Did You Sleep";
  const trackArtist = currentTrack?.artist || "Nirvana - MTV";
  const trackAlbum = currentTrack?.album || "Unplugged In New York";

  // Split title if long for the bottom memo card
  const titleWords = trackTitle.split(' ');
  const titleLine1 = titleWords.slice(0, 4).join(' ');
  const titleLine2 = titleWords.length > 4 ? titleWords.slice(4).join(' ') : (currentTrack ? '' : 'Last Night');

  return (
    <aside
      aria-label="Retro Desktop Widgets"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '210px',
        flexShrink: 0,
        fontFamily: "'Space Mono', 'Courier New', monospace",
        color: '#1A1A1A',
        userSelect: 'none',
      }}
    >
      {/* ─── 1. TOP MACINTOSH WIDGET CARD ─── */}
      <div
        style={{
          background: '#F3EFE6',
          border: '2.5px solid #1A1A1A',
          borderRadius: '16px',
          boxShadow: '4px 4px 0px #1A1A1A',
          padding: '16px 14px 14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        {/* Retro Macintosh CRT Icon Illustration */}
        <div
          style={{
            width: '64px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="60"
            height="56"
            viewBox="0 0 60 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Monitor Outer Shell */}
            <rect
              x="5"
              y="2"
              width="50"
              height="44"
              rx="6"
              fill="#F3EFE6"
              stroke="#1A1A1A"
              strokeWidth="2.5"
            />
            {/* CRT Screen Inset */}
            <rect
              x="11"
              y="7"
              width="38"
              height="26"
              rx="4"
              fill="#9FD0CB"
              stroke="#1A1A1A"
              strokeWidth="2"
            />
            {/* Cute Pixel Smile Face on Screen */}
            <circle cx="24" cy="18" r="2" fill="#1A1A1A" />
            <circle cx="36" cy="18" r="2" fill="#1A1A1A" />
            <path
              d="M 25 24 Q 30 28 35 24"
              stroke="#1A1A1A"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Floppy Drive Slot */}
            <rect x="14" y="37" width="24" height="3" rx="1.5" fill="#1A1A1A" />
            {/* Tiny drive LED */}
            <circle cx="43" cy="38.5" r="1.5" fill={isPlaying ? '#FF4B4B' : '#1A1A1A'} />
            {/* Base Stand */}
            <path
              d="M 12 46 L 6 54 L 54 54 L 48 46 Z"
              fill="#F3EFE6"
              stroke="#1A1A1A"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Digital Monospace Clock */}
        <div
          style={{
            fontSize: '20px',
            fontWeight: 700,
            letterSpacing: '-0.5px',
            color: '#1A1A1A',
            marginTop: '-4px',
          }}
        >
          {timeStr}
        </div>

        {/* System Stat Meters */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* VOL METER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, width: '24px', textTransform: 'lowercase' }}>
              vol
            </span>
            <div
              onClick={handleVolumeClick}
              title={`Volume: ${Math.round(volume * 100)}% (Click to adjust)`}
              style={{
                flex: 1,
                height: '14px',
                border: '2px solid #1A1A1A',
                borderRadius: '7px',
                background: '#FAF7F0',
                overflow: 'hidden',
                position: 'relative',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.round(volume * 100)}%`,
                  background: '#9FD0CB',
                  transition: 'width 0.1s ease',
                }}
              />
            </div>
          </div>

          {/* CPU METER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, width: '24px', textTransform: 'lowercase' }}>
              cpu
            </span>
            <div
              style={{
                flex: 1,
                height: '14px',
                border: '2px solid #1A1A1A',
                borderRadius: '7px',
                background: '#FAF7F0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${cpuUsage}%`,
                  background: '#9FD0CB',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>

          {/* RAM METER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, width: '24px', textTransform: 'lowercase' }}>
              ram
            </span>
            <div
              style={{
                flex: 1,
                height: '14px',
                border: '2px solid #1A1A1A',
                borderRadius: '7px',
                background: '#FAF7F0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${ramUsage}%`,
                  background: '#F4A594',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        </div>

        {/* Mini Player Box inside Macintosh Card */}
        <div
          style={{
            width: '100%',
            marginTop: '4px',
            padding: '8px',
            background: '#FAF7F0',
            border: '2px solid #1A1A1A',
            borderRadius: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Mini Album Cover Thumbnail */}
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '6px',
                border: '1.5px solid #1A1A1A',
                overflow: 'hidden',
                flexShrink: 0,
                background: '#1A1A1A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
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
                <div style={{ fontSize: '16px' }}>🎸</div>
              )}
            </div>

            {/* Title */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  color: '#1A1A1A',
                }}
              >
                {trackTitle}
              </div>
              <div
                style={{
                  fontSize: '9.5px',
                  color: '#666',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {trackArtist}
              </div>
            </div>
          </div>

          {/* Mini Playback Controls: ⏮ ⏸ ⏭ */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              paddingTop: '2px',
            }}
          >
            <button
              onClick={playPrev}
              title="Previous Track"
              style={{
                cursor: 'pointer',
                fontSize: '13px',
                color: '#1A1A1A',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              ⏮
            </button>
            <button
              onClick={togglePlay}
              title={isPlaying ? "Pause" : "Play"}
              style={{
                cursor: 'pointer',
                fontSize: '14px',
                color: '#1A1A1A',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {isBuffering ? '⏳' : isPlaying ? '⏸' : '▶'}
            </button>
            <button
              onClick={playNext}
              title="Next Track"
              style={{
                cursor: 'pointer',
                fontSize: '13px',
                color: '#1A1A1A',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              ⏭
            </button>
          </div>
        </div>
      </div>

      {/* ─── 2. STICKY NOTE / TRACK MEMO CARD ─── */}
      <div
        style={{
          background: '#F3EFE6',
          border: '2px solid #1A1A1A',
          borderRadius: '12px',
          boxShadow: '3px 3px 0px #1A1A1A',
          padding: '12px 14px',
          fontSize: '11px',
          lineHeight: 1.5,
          fontWeight: 600,
          color: '#1A1A1A',
        }}
      >
        <div>{titleLine1}</div>
        {titleLine2 && <div>{titleLine2}</div>}
        <div style={{ marginTop: '2px', opacity: 0.85 }}>{trackArtist}</div>
        <div style={{ opacity: 0.7, fontSize: '10px' }}>{trackAlbum}</div>
      </div>
    </aside>
  );
}
