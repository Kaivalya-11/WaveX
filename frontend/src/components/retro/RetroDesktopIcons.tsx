"use client";

import React, { useState } from 'react';

interface RetroDesktopIconsProps {
  onToggleDesktop: () => void;
  onOpenDownloads: () => void;
  onOpenInternet: () => void;
  onOpenMyLife: () => void;
  isWindowMinimized: boolean;
}

export default function RetroDesktopIcons({
  onToggleDesktop,
  onOpenDownloads,
  onOpenInternet,
  onOpenMyLife,
  isWindowMinimized,
}: RetroDesktopIconsProps) {
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  const icons = [
    {
      id: 'desktop',
      label: 'Desktop',
      action: onToggleDesktop,
      renderIcon: () => (
        <svg width="40" height="36" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* CRT Monitor */}
          <rect x="4" y="2" width="32" height="24" rx="4" fill="#F3EFE6" stroke="#1A1A1A" strokeWidth="2.2" />
          <rect x="8" y="5" width="24" height="15" rx="2" fill="#9FD0CB" stroke="#1A1A1A" strokeWidth="1.8" />
          {/* Stand */}
          <path d="M 14 26 L 10 33 L 30 33 L 26 26 Z" fill="#F3EFE6" stroke="#1A1A1A" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: 'downloads',
      label: 'Downloads',
      action: onOpenDownloads,
      renderIcon: () => (
        <svg width="40" height="36" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Folder Tab Back */}
          <path d="M 5 10 L 16 10 L 20 14 L 35 14 L 35 30 L 5 30 Z" fill="#FAF7F0" stroke="#1A1A1A" strokeWidth="2.2" strokeLinejoin="round" />
          {/* File Sheet poking out */}
          <rect x="12" y="5" width="16" height="14" rx="2" fill="#FFFFFF" stroke="#1A1A1A" strokeWidth="1.8" />
          <line x1="16" y1="9" x2="24" y2="9" stroke="#1A1A1A" strokeWidth="1.5" />
          <line x1="16" y1="13" x2="22" y2="13" stroke="#1A1A1A" strokeWidth="1.5" />
          {/* Folder Front Flap */}
          <path d="M 4 14 L 36 14 L 33 32 L 7 32 Z" fill="#9FD0CB" stroke="#1A1A1A" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      id: 'internet',
      label: 'Internet',
      action: onOpenInternet,
      renderIcon: () => (
        <svg width="40" height="36" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Planet Sphere */}
          <circle cx="20" cy="18" r="11" fill="#F3EFE6" stroke="#1A1A1A" strokeWidth="2.2" />
          {/* Saturn Ring */}
          <ellipse cx="20" cy="18" rx="17" ry="6" fill="none" stroke="#1A1A1A" strokeWidth="2.2" strokeDasharray="30 2 10" />
          {/* Latitude line */}
          <path d="M 10 18 Q 20 22 30 18" fill="none" stroke="#1A1A1A" strokeWidth="1.5" />
        </svg>
      ),
    },
    {
      id: 'mylife',
      label: 'My Life',
      action: onOpenMyLife,
      renderIcon: () => (
        <svg width="40" height="36" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Paper Trash / Tote Bag */}
          <path d="M 8 7 L 32 7 L 29 32 L 11 32 Z" fill="#F3EFE6" stroke="#1A1A1A" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Folded Top Lip */}
          <rect x="6" y="4" width="28" height="4" rx="2" fill="#9FD0CB" stroke="#1A1A1A" strokeWidth="2" />
          {/* Smiley Face Inside Circle */}
          <circle cx="20" cy="20" r="6" fill="#FAF7F0" stroke="#1A1A1A" strokeWidth="1.5" />
          <circle cx="18" cy="18.5" r="1" fill="#1A1A1A" />
          <circle cx="22" cy="18.5" r="1" fill="#1A1A1A" />
          <path d="M 18 22 Q 20 24 22 22" fill="none" stroke="#1A1A1A" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  return (
    <div
      aria-label="Desktop Shortcuts"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px',
        width: '84px',
        flexShrink: 0,
        userSelect: 'none',
        fontFamily: "'Space Mono', 'Courier New', monospace",
      }}
    >
      {icons.map(item => {
        const isSelected = selectedIcon === item.id;
        return (
          <div
            key={item.id}
            onClick={() => {
              setSelectedIcon(item.id);
              item.action();
            }}
            onDoubleClick={item.action}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 8px',
              borderRadius: '8px',
              cursor: 'pointer',
              background: isSelected ? 'rgba(26, 26, 26, 0.12)' : 'transparent',
              border: isSelected ? '1.5px dashed #1A1A1A' : '1.5px solid transparent',
              transition: 'transform 0.15s ease, background 0.15s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                filter: isSelected ? 'drop-shadow(2px 2px 0px #1A1A1A)' : 'none',
              }}
            >
              {item.renderIcon()}
            </div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#1A1A1A',
                textAlign: 'center',
                whiteSpace: 'nowrap',
                letterSpacing: '-0.3px',
              }}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
