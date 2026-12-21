"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Broadcast as Radio, ShareNetwork as Share2, SignOut as LogOut, Play, Pause, SkipBack, SkipForward, UsersThree as Users } from '@phosphor-icons/react';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { useTheme } from '@/context/ThemeContext';
import { CORE_TRACKS, getFallbackCover } from '@/lib/mediaAssets';
import {
  WaveRoomState,
  createWaveRoom,
  fetchWaveRoom,
  joinWaveRoom,
  leaveWaveRoom,
  sendRoomReaction,
  syncWaveRoom,
} from '@/services/api';

const EMOJIS = ['🔥', '❤️', '🎧', '✨', '🙌'];

export default function WaveRoomsView() {
  const { currentUser } = useAuth();
  const {
    currentTrack,
    isPlaying,
    progress,
    playTrack,
    togglePlay,
    seek,
    playNext,
    playPrev,
  } = usePlayer();
  const { colors } = useTheme();

  const [room, setRoom] = useState<WaveRoomState | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const myId = currentUser?.uid || 'wavex-web-guest';
  const myName = currentUser?.displayName || 'Web Listener';
  const myAvatar = currentUser?.photoURL || '';
  const isHost = Boolean(room && room.hostId === myId);

  const stateRef = useRef({ currentTrack, isPlaying, progress });
  stateRef.current = { currentTrack, isPlaying, progress };

  const handleHost = async () => {
    setBusy(true);
    setError(null);
    try {
      const seed = currentTrack || CORE_TRACKS[0];
      if (!currentTrack) playTrack(seed, CORE_TRACKS);
      const created = await createWaveRoom({
        hostId: myId,
        hostName: myName,
        avatar: myAvatar,
        track: seed,
        isPlaying: currentTrack ? isPlaying : true,
        position: currentTrack ? progress : 0,
      });
      setRoom(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create WaveRoom');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.trim().toUpperCase();
    if (clean.length < 4) {
      setError('Enter a valid 6-character room code.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const joined = await joinWaveRoom({
        code: clean,
        userId: myId,
        userName: myName,
        avatar: myAvatar,
      });
      setRoom(joined);
      if (joined.track) {
        playTrack(joined.track);
        if (joined.position > 1) {
          setTimeout(() => seek(joined.position), 600);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Room not found.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = () => {
    if (!room) return;
    const code = room.code;
    setRoom(null);
    leaveWaveRoom(code, myId).catch(() => {});
  };

  const handleCopy = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleReact = async (emoji: string) => {
    if (!room) return;
    try {
      await sendRoomReaction(room.code, { emoji, userName: myName });
      const fresh = await fetchWaveRoom(room.code, {
        userId: myId,
        userName: myName,
        avatar: myAvatar,
      });
      setRoom(fresh);
    } catch {}
  };

  useEffect(() => {
    if (!room || !isHost || !currentTrack) return;
    syncWaveRoom(room.code, {
      hostId: myId,
      track: currentTrack,
      isPlaying,
      position: stateRef.current.progress,
    })
      .then(setRoom)
      .catch(() => {});
  }, [room?.code, isHost, currentTrack?.id, isPlaying]);

  useEffect(() => {
    if (!room?.code) return;
    const code = room.code;
    const timer = setInterval(async () => {
      try {
        if (isHost) {
          const updated = await syncWaveRoom(code, {
            hostId: myId,
            track: stateRef.current.currentTrack,
            isPlaying: stateRef.current.isPlaying,
            position: stateRef.current.progress,
          });
          setRoom(updated);
          return;
        }
        const remote = await fetchWaveRoom(code, {
          userId: myId,
          userName: myName,
          avatar: myAvatar,
        });
        setRoom(remote);
        if (remote.track && remote.track.id !== stateRef.current.currentTrack?.id) {
          playTrack(remote.track);
          if (remote.position > 1) setTimeout(() => seek(remote.position), 500);
          return;
        }
        if (remote.track && remote.isPlaying !== stateRef.current.isPlaying) {
          togglePlay();
        }
        if (remote.track && remote.isPlaying && Math.abs(remote.position - stateRef.current.progress) > 2.8) {
          seek(remote.position);
        }
      } catch {}
    }, 1800);
    return () => clearInterval(timer);
  }, [room?.code, isHost, myId, myName, myAvatar]);

  const cardStyle: React.CSSProperties = {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: '20px',
    padding: '20px',
  };

  if (!room) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1000px', margin: '0 auto', padding: '16px 24px 40px' }}>
        <div>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.4px', color: colors.eyebrow }}>
            SYNCED LISTENING PARTIES
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '4px 0 0', color: colors.text }}>
            WaveRooms
          </h2>
        </div>

        {error && (
          <div style={{ ...cardStyle, borderColor: colors.danger, color: colors.danger, fontSize: '13px', fontWeight: 700 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Radio size={20} color={colors.accent} />
              <strong style={{ fontSize: '16px', color: colors.text }}>Host a Listening Party</strong>
            </div>
            <p style={{ fontSize: '13px', color: colors.textMuted, margin: 0 }}>
              Share a 6-character code so mobile &amp; web friends listen in sync.
            </p>
            <button
              onClick={handleHost}
              disabled={busy}
              style={{
                marginTop: 'auto',
                padding: '12px 16px',
                borderRadius: '999px',
                border: 'none',
                background: colors.accent,
                color: '#FFFFFF',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {busy ? 'Starting...' : 'Start WaveRoom'}
            </button>
          </div>

          <form onSubmit={handleJoin} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Users size={20} color={colors.accent} />
              <strong style={{ fontSize: '16px', color: colors.text }}>Join with Room Code</strong>
            </div>
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="WX4K9P"
              maxLength={6}
              style={{
                padding: '10px 12px',
                borderRadius: '12px',
                border: `1px solid ${colors.border}`,
                fontWeight: 800,
                fontSize: '16px',
                letterSpacing: '0.2em',
                textAlign: 'center',
                background: colors.surfaceCard,
                color: colors.text,
              }}
            />
            <button
              type="submit"
              disabled={busy}
              style={{
                padding: '12px 16px',
                borderRadius: '999px',
                border: 'none',
                background: colors.accent,
                color: '#FFFFFF',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Join Room
            </button>
          </form>
        </div>
      </div>
    );
  }

  const active = room.track || currentTrack;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '1000px', margin: '0 auto', padding: '16px 24px 40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.2px', color: colors.accent }}>
            {isHost ? 'HOSTING LIVE' : `SYNCED WITH ${room.hostName.toUpperCase()}`}
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, color: colors.text }}>
            Room {room.code}
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleCopy}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderRadius: '999px',
              border: `1px solid ${colors.border}`, background: colors.surface,
              fontWeight: 700, fontSize: '12px', cursor: 'pointer', color: colors.text,
            }}
          >
            <Share2 size={14} /> {copied ? 'Copied!' : 'Copy Code'}
          </button>
          <button
            onClick={handleLeave}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderRadius: '999px',
              border: `1px solid ${colors.danger}`, background: colors.surface,
              fontWeight: 700, fontSize: '12px', cursor: 'pointer', color: colors.danger,
            }}
          >
            <LogOut size={14} /> Leave
          </button>
        </div>
      </div>

      {active && (
        <div style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <img
            src={active.cover || getFallbackCover(active.id)}
            alt={active.title}
            style={{ width: '72px', height: '72px', borderRadius: '14px', objectFit: 'cover' }}
          />
          <div style={{ flex: 1, minWidth: '180px' }}>
            <div style={{ fontSize: '16px', fontWeight: 800, color: colors.text }}>{active.title}</div>
            <div style={{ fontSize: '13px', color: colors.textMuted }}>{active.artist}</div>
          </div>
          {isHost && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button onClick={playPrev} style={{ padding: '8px', cursor: 'pointer', background: 'none', border: 'none', color: colors.text }}><SkipBack size={18} /></button>
              <button
                onClick={togglePlay}
                style={{
                  width: '42px', height: '42px', borderRadius: '50%',
                  background: colors.accent, color: '#FFF', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>
              <button onClick={playNext} style={{ padding: '8px', cursor: 'pointer', background: 'none', border: 'none', color: colors.text }}><SkipForward size={18} /></button>
            </div>
          )}
        </div>
      )}

      <div style={cardStyle}>
        <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.2px', color: colors.eyebrow, marginBottom: '10px' }}>
          LISTENING NOW ({room.listeners.length})
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {room.listeners.map((l) => (
            <span
              key={l.userId}
              style={{
                padding: '5px 12px', borderRadius: '999px',
                border: `1px solid ${colors.border}`, background: colors.surfaceCard,
                fontSize: '12px', fontWeight: 700, color: colors.text,
              }}
            >
              {l.userName}{l.userId === room.hostId ? ' (Host)' : ''}
            </span>
          ))}
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1.2px', color: colors.eyebrow, marginBottom: '10px' }}>
          LIVE REACTIONS
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleReact(emoji)}
              style={{
                padding: '8px 14px', borderRadius: '12px',
                border: `1px solid ${colors.border}`, background: colors.surfaceCard,
                fontSize: '18px', cursor: 'pointer',
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
        {room.reactions.length > 0 && (
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '10px', fontSize: '12px', color: colors.textMuted, fontWeight: 600 }}>
            {room.reactions.slice(-5).reverse().map((r) => (
              <span key={r.id}>{r.emoji} {r.userName}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
