"use client";

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CaretDown as ChevronDown,
  DownloadSimple as Download,
  Heart,
  Queue as ListMusic,
  ListPlus,
  MicrophoneStage as Mic2,
  Pause,
  Play,
  Repeat,
  RepeatOnce as Repeat1,
  ShareNetwork as Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  Timer,
  X,
} from '@phosphor-icons/react';
import { usePlayer } from '@/context/PlayerContext';
import { usePlaylists } from '@/context/PlaylistContext';
import { useTheme } from '@/context/ThemeContext';
import { getFallbackCover } from '@/lib/mediaAssets';
import { fetchLyrics } from '@/services/api';
import { Track } from '@/types/music';
import { WaveXWordmark } from './WaveXWordmark';

interface LyricLine {
  time: number;
  text: string;
}

function parseLrc(lrc: string): LyricLine[] {
  const out: LyricLine[] = [];
  const regex = /\[(\d{2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const line of lrc.split('\n')) {
    const tags = [...line.matchAll(regex)];
    if (!tags.length) continue;
    const text = line.replace(regex, '').trim();
    if (!text) continue;
    for (const m of tags) {
      const mins = parseInt(m[1], 10);
      const secs = parseInt(m[2], 10);
      const ms = parseInt((m[3] || '000').padEnd(3, '0').slice(0, 3), 10) / 1000;
      out.push({ time: mins * 60 + secs + ms, text });
    }
  }
  return out.sort((a, b) => a.time - b.time);
}

function fmt(sec: number) {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function NowPlayingWebModal({
  visible,
  onClose,
  onAddToPlaylist,
}: {
  visible: boolean;
  onClose: () => void;
  onAddToPlaylist: (track: Track) => void;
}) {
  const {
    currentTrack,
    queue,
    isPlaying,
    isBuffering,
    progress,
    duration,
    shuffle,
    setShuffle,
    repeat,
    setRepeat,
    sleepTimerRemaining,
    setSleepTimer,
    liked,
    togglePlay,
    seek,
    playNext,
    playPrev,
    playTrack,
    moveQueueItem,
    removeFromQueue,
    toggleLike,
  } = usePlayer();
  const { downloadedTracks, addDownload, removeDownload } = usePlaylists();
  const { colors, isDark } = useTheme();

  const [lines, setLines] = useState<LyricLine[]>([]);
  const [plainLyrics, setPlainLyrics] = useState('');
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [shareIdx, setShareIdx] = useState<number | null>(null);
  const [selectedLines, setSelectedLines] = useState<number[]>([]);
  const dragStartX = useRef<number | null>(null);
  const lyricsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible || !currentTrack) return;
    let active = true;
    setLyricsLoading(true);
    setLines([]);
    setPlainLyrics('');
    fetchLyrics(currentTrack.title, currentTrack.artist)
      .then((raw) => {
        if (!active) return;
        const parsed = parseLrc(raw);
        if (parsed.length > 0) setLines(parsed);
        else setPlainLyrics(raw.replace(/\[\d{2}:\d{2}(?:[.:]\d{1,3})?\]/g, '').trim());
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLyricsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [visible, currentTrack?.id]);

  useEffect(() => {
    if (shareIdx === null) return;
    const total = shareableLines.length;
    if (total === 0) return;
    const start = Math.max(0, Math.min(total - 1, shareIdx));
    const end = Math.min(total - 1, start + 2);
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    setSelectedLines(arr);
  }, [shareIdx]);

  if (!visible || !currentTrack) return null;

  const isLiked = liked.has(currentTrack.id);
  const isDownloaded = downloadedTracks.some((d) => d.id === currentTrack.id);
  const pct = duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;
  const curIdx = queue.findIndex((t) => t.id === currentTrack.id);
  const prevTrack = queue.length > 1 ? queue[(curIdx - 1 + queue.length) % queue.length] : null;
  const nextTrack = queue.length > 1 ? queue[(curIdx + 1) % queue.length] : null;
  const upcoming = curIdx >= 0 ? queue.slice(curIdx + 1) : queue;

  const activeLyricIdx = (() => {
    const t = progress + 0.25;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (t >= lines[i].time) return i;
    }
    return -1;
  })();

  const shareableLines =
    lines.length > 0
      ? lines
      : plainLyrics
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((text, idx) => ({ time: idx, text }));

  const coverUrl = currentTrack.cover || getFallbackCover(currentTrack.id);

  const handleShareText = async () => {
    const quote = selectedLines.map((i) => `"${shareableLines[i]?.text}"`).join('\n');
    const text = `${quote}\n\n— ${currentTrack.title} • ${currentTrack.artist}\nListening on WaveX`;
    if (navigator.share) {
      await navigator.share({ title: currentTrack.title, text }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(text).catch(() => {});
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: colors.bg,
        color: colors.text,
        overflowY: 'auto',
      }}
    >
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '16px 20px 48px' }}>
        {/* First Viewport: Player */}
        <div style={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {/* Top Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              onClick={onClose}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: colors.surface, border: `1px solid ${colors.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: colors.text,
              }}
            >
              <ChevronDown size={22} />
            </button>

            <WaveXWordmark size={22} />

            <button
              onClick={() => lyricsRef.current?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: colors.surface, border: `1px solid ${colors.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: colors.accent,
              }}
            >
              <Mic2 size={18} />
            </button>
          </div>

          {/* 3-Card Coverflow with Cover-Matched Ambient Glow */}
          <div
            onPointerDown={(e) => { dragStartX.current = e.clientX; }}
            onPointerUp={(e) => {
              if (dragStartX.current === null) return;
              const dx = e.clientX - dragStartX.current;
              dragStartX.current = null;
              if (dx < -45) playNext();
              else if (dx > 45) playPrev();
            }}
            style={{
              position: 'relative',
              height: 270,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              userSelect: 'none',
              cursor: 'grab',
              overflow: 'hidden',
            }}
          >
            {/* Cover-matched radial ambient glow */}
            <div
              style={{
                position: 'absolute',
                width: 310,
                height: 310,
                borderRadius: '50%',
                backgroundImage: `url(${coverUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'blur(36px)',
                opacity: isDark ? 0.55 : 0.42,
                maskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
                WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 72%)',
                pointerEvents: 'none',
              }}
            />

            {prevTrack && (
              <img
                src={prevTrack.cover || getFallbackCover(prevTrack.id)}
                alt=""
                onClick={playPrev}
                style={{
                  position: 'absolute',
                  width: 170,
                  height: 170,
                  borderRadius: 20,
                  objectFit: 'cover',
                  transform: 'translateX(-68px) scale(0.86) rotate(-7deg)',
                  opacity: 0.82,
                  cursor: 'pointer',
                  zIndex: 1,
                }}
              />
            )}
            {nextTrack && (
              <img
                src={nextTrack.cover || getFallbackCover(nextTrack.id)}
                alt=""
                onClick={playNext}
                style={{
                  position: 'absolute',
                  width: 170,
                  height: 170,
                  borderRadius: 20,
                  objectFit: 'cover',
                  transform: 'translateX(68px) scale(0.86) rotate(7deg)',
                  opacity: 0.82,
                  cursor: 'pointer',
                  zIndex: 1,
                }}
              />
            )}
            <img
              src={coverUrl}
              alt={currentTrack.title}
              style={{
                position: 'relative',
                width: 224,
                height: 224,
                borderRadius: 24,
                objectFit: 'cover',
                border: `1px solid ${colors.border}`,
                boxShadow: '0 18px 40px rgba(0,0,0,0.28)',
                zIndex: 10,
              }}
            />
          </div>

          {/* Metadata */}
          <div style={{ textAlign: 'center', padding: '0 12px' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: colors.textMuted }}>{currentTrack.artist}</div>
            <div style={{ fontSize: 21, fontWeight: 800, color: colors.text, marginTop: 4 }}>{currentTrack.title}</div>
            <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 4 }}>{fmt(duration)} • Hi-Res Audio</div>
          </div>

          {/* Seek Bar */}
          <div>
            <div
              onClick={(e) => {
                if (duration <= 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                seek(ratio * duration);
              }}
              style={{ height: 6, borderRadius: 3, background: colors.surface, cursor: 'pointer', overflow: 'hidden' }}
            >
              <div style={{ width: `${pct}%`, height: '100%', background: colors.accent, borderRadius: 3 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600, color: colors.textMuted, marginTop: 6 }}>
              <span>{fmt(progress)}</span>
              <span>{fmt(duration)}</span>
            </div>
          </div>

          {/* Primary Transport Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
            <button
              onClick={() => setShuffle(!shuffle)}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: shuffle ? colors.accent : colors.surface,
                border: `1px solid ${colors.border}`,
                color: shuffle ? '#FFFFFF' : colors.textMuted,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <Shuffle size={17} />
            </button>

            <button onClick={playPrev} style={{ background: 'none', border: 'none', color: colors.text, cursor: 'pointer' }}>
              <SkipBack size={26} weight="fill" color={colors.text} />
            </button>

            <button
              onClick={togglePlay}
              style={{
                width: 68, height: 68, borderRadius: '50%',
                background: colors.accent, color: '#FFFFFF', border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              {isBuffering ? '...' : isPlaying ? <Pause size={28} weight="fill" color="#FFFFFF" /> : <Play size={28} weight="fill" color="#FFFFFF" />}
            </button>

            <button onClick={playNext} style={{ background: 'none', border: 'none', color: colors.text, cursor: 'pointer' }}>
              <SkipForward size={26} weight="fill" color={colors.text} />
            </button>

            <button
              onClick={() => setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: repeat !== 'off' ? colors.accent : colors.surface,
                border: `1px solid ${colors.border}`,
                color: repeat !== 'off' ? '#FFFFFF' : colors.textMuted,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              {repeat === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}
            </button>
          </div>

          {/* 5 Icon-Only Circular Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-evenly' }}>
            <button
              onClick={() => toggleLike(currentTrack)}
              title="Like"
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: colors.surface, border: `1px solid ${colors.border}`,
                color: isLiked ? colors.danger : colors.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <Heart size={20} weight={isLiked ? 'fill' : 'regular'} color={isLiked ? colors.danger : 'currentColor'} />
            </button>

            <button
              onClick={() => onAddToPlaylist(currentTrack)}
              title="Add to Playlist"
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: colors.surface, border: `1px solid ${colors.border}`,
                color: colors.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <ListPlus size={20} />
            </button>

            <button
              onClick={() => (isDownloaded ? removeDownload(currentTrack.id) : addDownload(currentTrack))}
              title={isDownloaded ? 'Remove Download' : 'Download'}
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: isDownloaded ? colors.accent : colors.surface,
                border: `1px solid ${colors.border}`,
                color: isDownloaded ? '#FFFFFF' : colors.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <Download size={20} />
            </button>

            <button
              onClick={() => {
                if (sleepTimerRemaining === null) setSleepTimer(15);
                else if (sleepTimerRemaining > 45 * 60) setSleepTimer(null);
                else if (sleepTimerRemaining > 30 * 60) setSleepTimer(60);
                else if (sleepTimerRemaining > 15 * 60) setSleepTimer(45);
                else setSleepTimer(30);
              }}
              title={sleepTimerRemaining !== null ? `Sleep Timer: ${fmt(sleepTimerRemaining)}` : 'Sleep Timer'}
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: sleepTimerRemaining !== null ? colors.accent : colors.surface,
                border: `1px solid ${colors.border}`,
                color: sleepTimerRemaining !== null ? '#FFFFFF' : colors.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <Timer size={20} />
            </button>

            <button
              onClick={() => setQueueOpen(true)}
              title="Up Next Queue"
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: colors.surface, border: `1px solid ${colors.border}`,
                color: colors.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}
            >
              <ListMusic size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Synced Lyrics Section Below Action Buttons */}
        <div
          ref={lyricsRef}
          style={{
            marginTop: 28,
            borderRadius: 24,
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            padding: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: colors.text }}>Lyrics</div>
              {shareableLines.length > 0 && (
                <div style={{ fontSize: 11, fontWeight: 600, color: colors.textMuted }}>
                  Click a line to seek • Tap Share Card to export
                </div>
              )}
            </div>
            {shareableLines.length > 0 && (
              <button
                onClick={() => setShareIdx(Math.max(0, activeLyricIdx))}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 999,
                  background: colors.accent, color: '#FFFFFF', border: 'none',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer',
                }}
              >
                <Share2 size={13} /> Share Card
              </button>
            )}
          </div>

          {lyricsLoading ? (
            <div style={{ textAlign: 'center', padding: 24, color: colors.textMuted }}>Loading lyrics...</div>
          ) : lines.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lines.map((line, i) => {
                const active = i === activeLyricIdx;
                return (
                  <div
                    key={`${line.time}-${i}`}
                    onClick={() => seek(line.time)}
                    style={{
                      cursor: 'pointer',
                      fontSize: active ? 19 : 16,
                      fontWeight: active ? 800 : 600,
                      color: active ? colors.accent : colors.textMuted,
                      opacity: active ? 1 : 0.72,
                      lineHeight: 1.5,
                    }}
                  >
                    {line.text}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ fontSize: 15, lineHeight: 1.7, color: colors.text, whiteSpace: 'pre-wrap' }}>
              {plainLyrics || 'No lyrics available.'}
            </div>
          )}
        </div>
      </div>

      {/* Queue Drawer Overlay */}
      {queueOpen && (
        <div
          onClick={() => setQueueOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 250,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: 480, maxHeight: '78vh',
              background: colors.surfaceCard, borderTopLeftRadius: 24, borderTopRightRadius: 24,
              border: `1px solid ${colors.border}`, padding: 20, overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: colors.eyebrow, letterSpacing: 1.2 }}>UP NEXT</div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Playback Queue ({upcoming.length})</div>
              </div>
              <button onClick={() => setQueueOpen(false)} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {upcoming.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 24, color: colors.textMuted, fontSize: 13 }}>
                No upcoming songs queued yet.
              </div>
            ) : (
              upcoming.map((item, idx) => {
                const realIdx = (curIdx >= 0 ? curIdx + 1 : 0) + idx;
                return (
                  <div
                    key={`${item.id}-${idx}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: 8,
                      borderRadius: 12, background: colors.surface, border: `1px solid ${colors.border}`, marginBottom: 8,
                    }}
                  >
                    <div
                      onClick={() => { playTrack(item, queue); setQueueOpen(false); }}
                      style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', minWidth: 0 }}
                    >
                      <img src={item.cover || getFallbackCover(item.id)} alt="" style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                        <div style={{ fontSize: 11, color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.artist}</div>
                      </div>
                    </div>
                    <button disabled={idx === 0} onClick={() => moveQueueItem(realIdx, realIdx - 1)} style={{ background: 'none', border: 'none', color: colors.text, cursor: 'pointer', opacity: idx === 0 ? 0.3 : 1 }}><ArrowUp size={15} /></button>
                    <button disabled={idx === upcoming.length - 1} onClick={() => moveQueueItem(realIdx, realIdx + 1)} style={{ background: 'none', border: 'none', color: colors.text, cursor: 'pointer', opacity: idx === upcoming.length - 1 ? 0.3 : 1 }}><ArrowDown size={15} /></button>
                    <button onClick={() => removeFromQueue(item.id)} style={{ background: 'none', border: 'none', color: colors.danger, cursor: 'pointer' }}><X size={15} /></button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Share Lyric Card Overlay */}
      {shareIdx !== null && (
        <div
          onClick={() => setShareIdx(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 260,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: 440, borderRadius: 24,
              background: colors.surfaceCard, border: `1px solid ${colors.border}`, padding: 20,
              display: 'flex', flexDirection: 'column', gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Share Lyric Card</div>
                <div style={{ fontSize: 12, color: colors.textMuted }}>Select 1–4 lines</div>
              </div>
              <button onClick={() => setShareIdx(null)} style={{ background: 'none', border: 'none', color: colors.textMuted, cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', padding: 20, color: '#FFFFFF' }}>
              <div
                style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${coverUrl})`, backgroundSize: 'cover', backgroundPosition: 'center',
                  filter: 'blur(28px)', transform: 'scale(1.2)',
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,18,0.58)' }} />
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={coverUrl} alt="" style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>{currentTrack.title}</div>
                    <div style={{ fontSize: 12, opacity: 0.8 }}>{currentTrack.artist}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {selectedLines.map((i) => (
                    <div key={i} style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.4 }}>{shareableLines[i]?.text}</div>
                  ))}
                </div>
                <div style={{ alignSelf: 'flex-end', background: 'rgba(255,255,255,0.92)', color: '#0F172A', padding: '3px 10px', borderRadius: 999, fontSize: 13, fontWeight: 800 }}>
                  Wave<span style={{ color: '#3B429F' }}>X</span>
                </div>
              </div>
            </div>

            <div style={{ maxHeight: 140, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {shareableLines.map((l, idx) => {
                const active = selectedLines.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() =>
                      setSelectedLines((prev) =>
                        prev.includes(idx)
                          ? prev.length > 1 ? prev.filter((x) => x !== idx) : prev
                          : prev.length >= 4 ? [...prev.slice(1), idx].sort((a, b) => a - b) : [...prev, idx].sort((a, b) => a - b)
                      )
                    }
                    style={{
                      textAlign: 'left', padding: '8px 12px', borderRadius: 10, cursor: 'pointer',
                      background: active ? `${colors.accent}22` : colors.surface,
                      border: `1px solid ${active ? colors.accent : colors.border}`,
                      color: active ? colors.accent : colors.text, fontSize: 13, fontWeight: 600,
                    }}
                  >
                    {l.text}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleShareText}
              style={{
                padding: '12px 16px', borderRadius: 999, border: 'none',
                background: colors.accent, color: '#FFFFFF', fontWeight: 800, fontSize: 14, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              <Share2 size={16} /> Share Lyrics
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
