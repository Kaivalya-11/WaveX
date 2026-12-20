"use client";

import React from 'react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RetroAboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(26, 26, 26, 0.45)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Space Mono', 'Courier New', monospace",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '360px',
          background: '#F3EFE6',
          border: '2.5px solid #1A1A1A',
          borderRadius: '14px',
          boxShadow: '6px 6px 0px #1A1A1A',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          color: '#1A1A1A',
        }}
      >
        {/* Title bar buttons */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span
              onClick={onClose}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: '2px solid #1A1A1A',
                background: '#F4A594',
                cursor: 'pointer',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: '2px solid #1A1A1A',
                background: '#9FD0CB',
                display: 'inline-block',
              }}
            />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700 }}>About WaveX OS</span>
          <div style={{ width: '28px' }} />
        </div>

        {/* Vintage Computer Graphic */}
        <div style={{ fontSize: '38px', margin: '4px 0' }}>🖥️</div>

        <h2 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>WaveX Workstation</h2>
        <p style={{ fontSize: '11.5px', textAlign: 'center', opacity: 0.85, margin: 0, lineHeight: 1.6 }}>
          Version 1.0.0 (Retro Neubrutalist Edition)
          <br />
          Next-generation high-fidelity music streaming, synchronized lyrics & retro OS desktop.
        </p>

        <div
          style={{
            width: '100%',
            background: '#FAF7F0',
            border: '2px solid #1A1A1A',
            borderRadius: '8px',
            padding: '10px',
            fontSize: '11px',
            lineHeight: 1.5,
          }}
        >
          <div>• Press <b>Space</b> to Play / Pause</div>
          <div>• Press <b>L</b> to toggle Lyrics view</div>
          <div>• Double click desktop icons to open apps</div>
        </div>

        <button
          onClick={onClose}
          style={{
            padding: '8px 22px',
            background: '#1A1A1A',
            color: '#F3EFE6',
            border: '2px solid #1A1A1A',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '12px',
            cursor: 'pointer',
            boxShadow: '2px 2px 0px #9FD0CB',
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}

interface MyLifeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLiked: () => void;
}

export function RetroMyLifeModal({ isOpen, onClose, onOpenLiked }: MyLifeModalProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(26, 26, 26, 0.45)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Space Mono', 'Courier New', monospace",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '340px',
          background: '#F3EFE6',
          border: '2.5px solid #1A1A1A',
          borderRadius: '14px',
          boxShadow: '6px 6px 0px #1A1A1A',
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          color: '#1A1A1A',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span
              onClick={onClose}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: '2px solid #1A1A1A',
                background: '#F4A594',
                cursor: 'pointer',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                border: '2px solid #1A1A1A',
                background: '#9FD0CB',
                display: 'inline-block',
              }}
            />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700 }}>~/trash/my_life.txt</span>
          <div style={{ width: '28px' }} />
        </div>

        <div
          style={{
            background: '#FAF7F0',
            border: '2px solid #1A1A1A',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '11.5px',
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '4px' }}>🗑️ My Life Status:</div>
          <div>• Caffeine level: 98%</div>
          <div>• Favorite genre: Indie / Lo-Fi / Rock</div>
          <div>• Motivation: Good music on repeat</div>
          <div>• Liked tracks are safe and sound!</div>
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
          <button
            onClick={() => {
              onOpenLiked();
              onClose();
            }}
            style={{
              padding: '6px 14px',
              background: '#9FD0CB',
              color: '#1A1A1A',
              border: '2px solid #1A1A1A',
              borderRadius: '6px',
              fontWeight: 700,
              fontSize: '11.5px',
              cursor: 'pointer',
              boxShadow: '2px 2px 0px #1A1A1A',
            }}
          >
            View Liked Songs ♥
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '6px 14px',
              background: '#FAF7F0',
              color: '#1A1A1A',
              border: '2px solid #1A1A1A',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '11.5px',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
