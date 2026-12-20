"use client";

import React from 'react';

export default function RetroBackground() {
  return (
    <div
      tabIndex={-1}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: '#F3EFE6',
      }}
    >
      <svg
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="1440" height="900" fill="#F3EFE6" />

        {/* Top-Right to Center-Left Wave Band */}
        <path
          d="M 680 0 
             C 720 180, 850 260, 1100 240 
             C 1280 220, 1380 140, 1440 90
             L 1440 0 Z"
          fill="#9FD0CB"
          opacity="0.85"
        />

        {/* Wide Mid-Canvas Diagonal Flowing Ribbon */}
        <path
          d="M 0 160 
             C 240 180, 480 340, 750 300 
             C 1020 260, 1200 420, 1440 450 
             L 1440 580 
             C 1220 540, 960 380, 710 410 
             C 440 440, 200 270, 0 240 Z"
          fill="#9FD0CB"
          opacity="0.95"
        />

        {/* Lower Left & Center Organic Wave */}
        <path
          d="M 0 680 
             C 180 620, 340 730, 520 700 
             C 700 670, 840 820, 960 900 
             L 0 900 Z"
          fill="#9FD0CB"
          opacity="0.9"
        />

        {/* Bottom Right Corner Accent */}
        <path
          d="M 1200 900 
             C 1250 820, 1340 780, 1440 760 
             L 1440 900 Z"
          fill="#9FD0CB"
          opacity="0.8"
        />
      </svg>
    </div>
  );
}
