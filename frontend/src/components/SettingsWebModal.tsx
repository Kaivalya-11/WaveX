"use client";

import React, { useState } from 'react';
import { SignIn as LogIn, SignOut as LogOut, Moon, Sun, Trash as Trash2, X } from '@phosphor-icons/react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export function SettingsWebModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { currentUser, loginWithGoogle, logout } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const [notice, setNotice] = useState<string | null>(null);

  if (!visible) return null;

  const avatar =
    currentUser?.photoURL?.replace(/=s96-c/, '=s200-c') ||
    `https://api.dicebear.com/9.x/thumbs/png?seed=${encodeURIComponent(currentUser?.displayName || 'WaveX')}`;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 210,
        background: colors.bg,
        color: colors.text,
        overflowY: 'auto',
      }}
    >
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '20px 20px 48px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, color: colors.eyebrow }}>PREFERENCES</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Account &amp; Settings</h2>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 38, height: 38, borderRadius: '50%',
              background: colors.surface, border: `1px solid ${colors.border}`,
              color: colors.text, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ borderRadius: 20, background: colors.surface, border: `1px solid ${colors.border}`, padding: 20, textAlign: 'center' }}>
          {currentUser ? (
            <>
              <img src={avatar} alt="" style={{ width: 76, height: 76, borderRadius: 18, border: `3px solid ${colors.badgeIndigo}`, objectFit: 'cover', marginBottom: 10 }} />
              <div style={{ fontSize: 18, fontWeight: 800 }}>{currentUser.displayName || 'WaveX Listener'}</div>
              <div style={{ fontSize: 13, color: colors.textMuted, marginBottom: 14 }}>{currentUser.email}</div>
              <button
                onClick={logout}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px',
                  borderRadius: 999, background: colors.surfaceCard, border: `1px solid ${colors.border}`,
                  color: colors.danger, fontWeight: 700, cursor: 'pointer',
                }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </>
          ) : (
            <>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Sign in with Google</div>
              <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 14 }}>
                Sync your liked songs, playlists, and listening history across Web and WaveX Mobile.
              </div>
              <button
                onClick={() => loginWithGoogle().catch(() => {})}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                  borderRadius: 999, background: colors.accent, color: '#FFFFFF', border: 'none',
                  fontWeight: 700, cursor: 'pointer',
                }}
              >
                <LogIn size={16} /> Continue with Google
              </button>
            </>
          )}
        </div>

        <div style={{ borderRadius: 20, background: colors.surface, border: `1px solid ${colors.border}`, padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isDark ? <Moon size={18} /> : <Sun size={18} />}
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>Appearance</div>
              <div style={{ fontSize: 12, color: colors.textMuted }}>{isDark ? 'Dark Mode' : 'Light Mode'}</div>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            style={{
              padding: '8px 16px', borderRadius: 999,
              background: colors.accent, color: '#FFFFFF', border: 'none',
              fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}
          >
            Switch to {isDark ? 'Light' : 'Dark'}
          </button>
        </div>

        <button
          onClick={() => {
            try { localStorage.removeItem('wavex_liked_songs'); } catch {}
            setNotice('Local cache cleared.');
            setTimeout(() => setNotice(null), 2000);
          }}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: 14, borderRadius: 16, background: colors.surface, border: `1px solid ${colors.border}`,
            color: colors.danger, fontWeight: 700, cursor: 'pointer',
          }}
        >
          <Trash2 size={16} /> Clear Cache
        </button>

        {notice && <div style={{ textAlign: 'center', fontSize: 12, color: colors.success, fontWeight: 700 }}>{notice}</div>}
      </div>
    </div>
  );
}
