import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import { fetchLyrics } from '../services/api';
import { LyricLine, Track } from '../types/music';

export function parseLrc(lrc: string): LyricLine[] {
  const lines = lrc.split('\n');
  const parsed: LyricLine[] = [];
  const timeTagRegex = /\[(\d{2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const line of lines) {
    const tags = [...line.matchAll(timeTagRegex)];
    if (tags.length === 0) continue;
    const text = line.replace(timeTagRegex, '').trim();
    if (!text) continue;
    for (const match of tags) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const msRaw = match[3] ? match[3].padEnd(3, '0') : '000';
      const ms = parseInt(msRaw.slice(0, 3), 10) / 1000;
      parsed.push({ time: mins * 60 + secs + ms, text });
    }
  }
  return parsed.sort((a, b) => a.time - b.time);
}

export function getActiveLyricIndex(lines: LyricLine[], progress: number): number {
  if (lines.length === 0) return -1;
  const effectiveTime = progress + 0.25;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (effectiveTime >= lines[i].time) return i;
  }
  return -1;
}

export function useTrackLyrics(track: Track | null) {
  const [lines, setLines] = useState<LyricLine[]>([]);
  const [plainLyrics, setPlainLyrics] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!track) {
      setLines([]);
      setPlainLyrics('');
      setError('');
      return;
    }

    (async () => {
      setLoading(true);
      setError('');
      setLines([]);
      setPlainLyrics('');
      try {
        let raw = '';
        if (Platform.OS !== 'web') {
          try {
            const localLrc = new File(Paths.document, 'wavex_downloads', `${track.id}.lrc`);
            if (localLrc.exists) {
              raw = await localLrc.text();
            }
          } catch {
            // Fall back to network lyrics fetch
          }
        }
        if (!raw) {
          raw = await fetchLyrics(track.title, track.artist, track.duration);
        }
        if (!active) return;
        const parsed = parseLrc(raw);
        if (parsed.length > 0) {
          setLines(parsed);
        } else if (raw && raw.trim().length > 0 && !raw.includes('No lyrics found')) {
          setPlainLyrics(raw.replace(/\[\d{2}:\d{2}(?:[.:]\d{1,3})?\]/g, '').trim());
        } else {
          setError('No lyrics found for this track.');
        }
      } catch {
        if (active) setError('Could not load lyrics right now.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [track?.id]);

  return { lines, plainLyrics, loading, error };
}
