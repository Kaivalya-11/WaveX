const path = require('path');
const fs = require('fs');

// Ensure environment variables are loaded regardless of current working directory
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const { connectDB, getDB } = require('./config/db');
const YTMusic = require('ytmusic-api');
const { execFile } = require('child_process');
const { request: undiciRequest } = require('undici');

// Track ID validation: 11-char YouTube ID or Audius "aud_<id>"
const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const AUDIUS_ID_REGEX = /^aud_[a-zA-Z0-9_-]{3,20}$/;
const AUDIUS_API = 'https://api.audius.co';

function isValidTrackId(id) {
  return Boolean(id && (VIDEO_ID_REGEX.test(id) || AUDIUS_ID_REGEX.test(id)));
}

// Strict extraction deadlines to prevent 504 Gateway Timeouts
const TOTAL_EXTRACTION_TIMEOUT_MS = 20000; // 20 seconds max total extraction budget
const SINGLE_EXECUTION_TIMEOUT_MS = 10000; // 10 seconds max per yt-dlp attempt

// Rate-limiting / IP throttling circuit breaker state
let upstreamRateLimitUntil = 0;

/**
 * Check if an error indicates YouTube 429 rate-limiting or bot detection challenges.
 */
function isRateLimitError(message) {
  if (!message) return false;
  const msg = String(message).toLowerCase();
  return msg.includes('429') ||
         msg.includes('too many requests') ||
         msg.includes('confirm you\'re not a bot') ||
         msg.includes('sign in to confirm') ||
         msg.includes('bot detection') ||
         msg.includes('rate limit');
}

/**
 * Check if an error indicates the video is private, removed, or geo-restricted.
 */
function isUnavailableError(message) {
  if (!message) return false;
  const msg = String(message).toLowerCase();
  return msg.includes('video unavailable') ||
         msg.includes('private video') ||
         msg.includes('this video is unavailable') ||
         msg.includes('has been removed') ||
         msg.includes('copyright');
}

/**
 * Sanitize diagnostic text for logging:
 * - Redacts tokens, signatures, secrets, and auth credentials.
 * - Truncates excessively long output.
 */
function sanitizeDiagnosticText(text) {
  if (!text) return '';
  return String(text)
    .replace(/(token|sig|signature|key|auth|password|secret)=[^&\s]+/gi, '$1=[REDACTED]')
    .replace(/https?:\/\/[^\s"'<>]+/g, (match) => {
      try {
        const u = new URL(match);
        return `${u.protocol}//${u.host}${u.pathname}[URL_PARAMS_REDACTED]`;
      } catch {
        return '[URL_REDACTED]';
      }
    })
    .trim()
    .substring(0, 1000);
}

/**
 * Resolve the yt-dlp binary path with cross-platform awareness:
 * - Windows: searches local appdata Python directories and system PATH.
 * - Linux (Render): rejects invalid Windows paths, checks standard Linux directories and PATH.
 */
function resolveYtDlp() {
  const isWindows = process.platform === 'win32';
  const customPath = process.env.YTDLP_PATH ? process.env.YTDLP_PATH.trim() : '';

  if (customPath) {
    if (!isWindows && (/^[a-zA-Z]:[\\/]/.test(customPath) || customPath.includes('\\'))) {
      console.warn(`[Stream Diagnostic] Ignoring Windows-specific YTDLP_PATH ("${customPath}") on ${process.platform} runtime.`);
    } else if (fs.existsSync(customPath)) {
      return customPath;
    }
  }

  const candidatePaths = isWindows
    ? [
        path.join(process.env.LOCALAPPDATA || '', 'Python', 'pythoncore-3.14-64', 'Scripts', 'yt-dlp.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python312', 'Scripts', 'yt-dlp.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python311', 'Scripts', 'yt-dlp.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Programs', 'Python', 'Python310', 'Scripts', 'yt-dlp.exe'),
        path.join(process.env.APPDATA || '', 'Python', 'Scripts', 'yt-dlp.exe'),
        path.join(__dirname, 'node_modules', '.bin', 'yt-dlp.exe'),
        path.join(__dirname, '..', 'node_modules', '.bin', 'yt-dlp.exe'),
      ]
    : [
        '/usr/local/bin/yt-dlp',
        '/usr/bin/yt-dlp',
        '/opt/render/.local/bin/yt-dlp',
        path.join(process.env.HOME || '', '.local', 'bin', 'yt-dlp'),
        path.join(__dirname, 'node_modules', '.bin', 'yt-dlp'),
        path.join(__dirname, '..', 'node_modules', '.bin', 'yt-dlp'),
      ];

  for (const candidate of candidatePaths) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }

  // Default to custom bare command name (if valid) or PATH lookup
  if (customPath && !customPath.includes('/') && !customPath.includes('\\')) {
    return customPath;
  }
  return 'yt-dlp';
}

const YTDLP_PATH = resolveYtDlp();

/**
 * Startup diagnostic check:
 * Safely tests whether the configured yt-dlp binary is executable and logs its version.
 * If missing or failing, logs clear actionable guidance without crashing the server.
 */
function runStartupDiagnostic(binaryPath) {
  console.log(`[Stream Diagnostic] OS: ${process.platform} (${process.arch}) | Node: ${process.version}`);
  console.log(`[Stream Diagnostic] Configured yt-dlp binary path: ${binaryPath}`);

  execFile(binaryPath, ['--version'], { timeout: 15000 }, (err, stdout, stderr) => {
    if (err) {
      console.warn(`[Stream Diagnostic] [WARNING] yt-dlp executable check failed for "${binaryPath}":`);
      console.warn(`  - Error Code: ${err.code || 'UNKNOWN'}`);
      console.warn(`  - Error Message: ${err.message}`);
      if (stderr) console.warn(`  - Stderr: ${sanitizeDiagnosticText(stderr)}`);
      console.warn(`[Stream Diagnostic] Actionable Guidance:`);
      console.warn(`  - On Render: Set Build Command to: "pip install --upgrade yt-dlp yt-dlp-ejs && npm install" and set YTDLP_PATH="yt-dlp"`);
      console.warn(`  - Fallback extraction strategies are active.`);
    } else {
      console.log(`[Stream Diagnostic] SUCCESS: yt-dlp is available and executable. Version: ${stdout.trim()}`);
    }
  });
}

runStartupDiagnostic(YTDLP_PATH);

// In-memory Cache: videoId -> { url, expires }
const streamUrlCache = new Map();

// In-flight extraction deduplication: videoId -> Promise<string>
// Prevents duplicate concurrent requests for the same track from triggering parallel extraction storms
const inFlightExtractions = new Map();

/**
 * Low-level yt-dlp runner that returns captured output and structured diagnostic details on error.
 */
function executeYtDlp(executable, args, timeoutMs = SINGLE_EXECUTION_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    execFile(executable, args, { timeout: timeoutMs, maxBuffer: 5 * 1024 * 1024 }, (err, stdout, stderr) => {
      const rawStdout = (stdout || '').trim();
      const rawStderr = (stderr || '').trim();

      if (err) {
        const isTimeout = Boolean(err.killed && (err.signal === 'SIGTERM' || err.code === 'ETIMEDOUT'));
        const diagnostic = {
          executable,
          code: err.code !== undefined ? err.code : 'UNKNOWN',
          signal: err.signal || null,
          timedOut: isTimeout,
          rawMessage: err.message || '',
          sanitizedMessage: sanitizeDiagnosticText(err.message || ''),
          sanitizedStderr: sanitizeDiagnosticText(rawStderr),
          sanitizedStdout: sanitizeDiagnosticText(rawStdout.substring(0, 500)),
        };
        return reject(diagnostic);
      }

      resolve({
        stdout: rawStdout,
        stderr: rawStderr,
      });
    });
  });
}

/**
 * Core internal extraction worker with strict deadline and deduplication.
 */
async function extractStreamUrlInternal(videoId) {
  const startTime = Date.now();
  const ytUrl = `https://www.youtube.com/watch?v=${videoId}`;

  // Check rate limit circuit-breaker
  if (upstreamRateLimitUntil > Date.now()) {
    const remainingSec = Math.ceil((upstreamRateLimitUntil - Date.now()) / 1000);
    const rateLimitErr = new Error(`YouTube rate-limiting active on backend. Cooldown in progress (${remainingSec}s remaining).`);
    rateLimitErr.status = 429;
    throw rateLimitErr;
  }

  // Tiers to execute within time budget.
  // Note: We avoid forcing restrictive client combinations like "player_client=mweb,web" which break
  // when YouTube alters web formats. We allow yt-dlp's default client hierarchy to find valid streams.
  const STREAM_USER_AGENT = 'Mozilla/5.0';

  const tiers = [
    {
      name: 'yt-dlp Tier 1 (Universal audio/m4a)',
      args: [
        '--no-warnings',
        '--no-playlist',
        '--user-agent', STREAM_USER_AGENT,
        '-f', 'bestaudio[ext=m4a]/bestaudio/best',
        '--get-url',
        ytUrl,
      ],
    },
    {
      name: 'yt-dlp Tier 2 (Standard with Node runtime)',
      args: [
        '--no-warnings',
        '--no-playlist',
        '--user-agent', STREAM_USER_AGENT,
        '-f', 'bestaudio/best',
        '--get-url',
        '--js-runtimes', 'node',
        ytUrl,
      ],
    },
  ];

  let lastDiag = null;

  for (const tier of tiers) {
    const elapsed = Date.now() - startTime;
    if (elapsed >= TOTAL_EXTRACTION_TIMEOUT_MS - 3000) {
      console.warn(`[Stream] Approaching total extraction deadline (${elapsed}ms). Skipping ${tier.name}.`);
      break;
    }

    try {
      console.log(`[Stream] Executing ${tier.name} for ${videoId}`);
      const remainingTime = Math.max(3000, TOTAL_EXTRACTION_TIMEOUT_MS - (Date.now() - startTime));
      const attemptTimeout = Math.min(SINGLE_EXECUTION_TIMEOUT_MS, remainingTime);

      const result = await executeYtDlp(YTDLP_PATH, tier.args, attemptTimeout);
      const lines = result.stdout.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const url = lines.find(l => l.startsWith('http://') || l.startsWith('https://'));
      if (url) {
        console.log(`[Stream] Success with ${tier.name} for ${videoId}`);
        streamUrlCache.set(videoId, { url, expires: Date.now() + 90 * 60 * 1000 });
        return url;
      }
    } catch (diag) {
      lastDiag = diag;
      const combinedErrMsg = `${diag.sanitizedMessage} ${diag.sanitizedStderr}`;

      // Check for rate limit / bot detection: TRIP CIRCUIT BREAKER & STOP
      if (isRateLimitError(combinedErrMsg)) {
        upstreamRateLimitUntil = Date.now() + 60000;
        console.error(`[Stream CircuitBreaker] YouTube rate-limiting / bot-check detected during ${tier.name}. Tripping circuit breaker for 60s.`);
        const err = new Error('YouTube rate-limit reached (HTTP 429). Upstream datacenter IP throttled.');
        err.status = 429;
        throw err;
      }

      // Check for unavailable / copyright / private video: STOP
      if (isUnavailableError(combinedErrMsg)) {
        console.warn(`[Stream] Video ${videoId} is confirmed unavailable on YouTube.`);
        const err = new Error(`Video ${videoId} is unavailable on YouTube.`);
        err.status = 404;
        throw err;
      }

      console.warn(`[Stream Diagnostic] ${tier.name} failed for ${videoId}:`);
      console.warn(`  - Exit Code: ${diag.code} | Signal: ${diag.signal || 'none'} | TimedOut: ${diag.timedOut}`);
      if (diag.sanitizedStderr) {
        console.warn(`  - Stderr: ${diag.sanitizedStderr}`);
      }
    }
  }

  // Tier 3: Pure Node.js fallback via play-dl
  // ONLY attempted if:
  // 1. We are NOT rate-limited.
  // 2. The previous errors were NOT rate-limits or unavailable videos.
  // 3. We still have budget within the total extraction timeout.
  const elapsedBeforeNode = Date.now() - startTime;
  if (upstreamRateLimitUntil <= Date.now() && elapsedBeforeNode < TOTAL_EXTRACTION_TIMEOUT_MS - 3500) {
    try {
      console.log(`[Stream] Attempting Tier 3 Node fallback (play-dl) for ${videoId}`);
      const playdl = require('play-dl');

      const playPromise = playdl.video_info(ytUrl);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('play-dl extraction timeout')), 3500)
      );

      const info = await Promise.race([playPromise, timeoutPromise]);
      const formats = info.format || [];
      const audioFmt = formats.find(f => f.mimeType && f.mimeType.startsWith('audio/mp4')) ||
                       formats.find(f => f.mimeType && f.mimeType.startsWith('audio/')) ||
                       formats.find(f => f.url && f.audio_channels);

      if (audioFmt && audioFmt.url) {
        console.log(`[Stream] Tier 3 (play-dl) successful for ${videoId}`);
        streamUrlCache.set(videoId, { url: audioFmt.url, expires: Date.now() + 90 * 60 * 1000 });
        return audioFmt.url;
      }
    } catch (nodeErr) {
      if (isRateLimitError(nodeErr.message)) {
        upstreamRateLimitUntil = Date.now() + 60000;
        console.error(`[Stream CircuitBreaker] play-dl reported 429. Tripping circuit breaker for 60s.`);
        const err = new Error('YouTube rate-limit reached (HTTP 429).');
        err.status = 429;
        throw err;
      }
      console.warn(`[Stream Diagnostic] Tier 3 play-dl fallback failed: ${sanitizeDiagnosticText(nodeErr.message)}`);
    }
  }

  const finalError = new Error(
    `Failed to extract audio stream for ${videoId}. ${
      lastDiag && lastDiag.sanitizedStderr ? lastDiag.sanitizedStderr : (lastDiag?.sanitizedMessage || 'All extraction tiers exhausted.')
    }`
  );
  finalError.status = 502;
  finalError.diagnostic = lastDiag;
  throw finalError;
}

/**
 * Public getStreamUrl with cache check and singleflight request deduplication.
 */
function getStreamUrl(videoId) {
  if (!VIDEO_ID_REGEX.test(videoId)) {
    const badIdErr = new Error(`Invalid YouTube video ID format: ${videoId}`);
    badIdErr.status = 400;
    return Promise.reject(badIdErr);
  }

  // 1. Check in-memory URL cache (TTL 90m)
  const cached = streamUrlCache.get(videoId);
  if (cached && cached.expires > Date.now()) {
    return Promise.resolve(cached.url);
  }

  // 2. Check in-flight extraction promise (Singleflight deduplication)
  if (inFlightExtractions.has(videoId)) {
    console.log(`[Stream Singleflight] Deduplicating request for ${videoId}`);
    return inFlightExtractions.get(videoId);
  }

  // 3. Initiate single extraction and cache the promise while running
  const extractionPromise = extractStreamUrlInternal(videoId).finally(() => {
    inFlightExtractions.delete(videoId);
  });

  inFlightExtractions.set(videoId, extractionPromise);
  return extractionPromise;
}

async function fetchAudiusJson(urlPath) {
  const resp = await undiciRequest(`${AUDIUS_API}${urlPath}`, {
    method: 'GET',
    headers: { Accept: 'application/json', 'User-Agent': 'WaveX/1.0' },
  });
  const text = await resp.body.text();
  if (resp.statusCode >= 400) throw new Error(`Audius HTTP ${resp.statusCode}`);
  const json = JSON.parse(text);
  return Array.isArray(json.data) ? json.data : [];
}

function mapAudiusTrack(t) {
  const trackId = `aud_${t.id}`;
  const art = t.artwork || {};
  const cover = art['1000x1000'] || art['480x480'] || art['150x150'] || '';
  return {
    id: trackId,
    title: t.title || 'Unknown Title',
    artist: (t.user && t.user.name) || 'Audius Artist',
    album: t.genre || 'Audius',
    genre: t.genre || 'Music',
    duration: t.duration || 0,
    cover,
    src: `${API_BASE_URL}/api/stream?videoId=${trackId}`,
  };
}

async function resolveAudiusStreamUrl(audiusId) {
  const directUrl = `${AUDIUS_API}/v1/tracks/${encodeURIComponent(audiusId)}/stream?app_name=WaveX`;
  const resp = await undiciRequest(directUrl, {
    method: 'GET',
    headers: { 'User-Agent': 'WaveX/1.0', Range: 'bytes=0-0' },
  });
  if (resp.body && typeof resp.body.destroy === 'function') resp.body.destroy();
  const resolved = resp.headers['location'] || directUrl;
  streamUrlCache.set(`aud_${audiusId}`, {
    url: resolved,
    expires: Date.now() + 50 * 60 * 1000,
  });
  return resolved;
}

function getStreamUrl(videoId) {
  if (!isValidTrackId(videoId)) {
    const badIdErr = new Error(`Invalid track ID format: ${videoId}`);
    badIdErr.status = 400;
    return Promise.reject(badIdErr);
  }

  const cached = streamUrlCache.get(videoId);
  if (cached && cached.expires > Date.now()) {
    return Promise.resolve(cached.url);
  }

  if (inFlightExtractions.has(videoId)) {
    console.log(`[Stream Singleflight] Deduplicating request for ${videoId}`);
    return inFlightExtractions.get(videoId);
  }

  const extractionPromise = (AUDIUS_ID_REGEX.test(videoId)
    ? resolveAudiusStreamUrl(videoId.slice(4))
    : extractStreamUrlInternal(videoId)
  ).finally(() => {
    inFlightExtractions.delete(videoId);
  });

  inFlightExtractions.set(videoId, extractionPromise);
  return extractionPromise;
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Process Error] Unhandled Rejection at:', promise, 'reason:', sanitizeDiagnosticText(reason));
});
process.on('uncaughtException', (err) => {
  console.error('[Process Error] Uncaught Exception:', sanitizeDiagnosticText(err.message));
});

const PORT = process.env.PORT || 5000;
const API_BASE_URL = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

const app = express();
app.use(cors());
app.use(express.json());

const usersRoutes = require('./routes/users');
const likesRoutes = require('./routes/likes');
const playlistsRoutes = require('./routes/playlists');
const historyRoutes = require('./routes/history');
const downloadsRoutes = require('./routes/downloads');

app.use('/api/users', usersRoutes);
app.use('/api/likes', likesRoutes);
app.use('/api/playlists', playlistsRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/downloads', downloadsRoutes);

const ytmusic = new YTMusic();
let initialized = false;
ytmusic.initialize().then(() => initialized = true).catch(console.error);

const handleUpstreamError = (res, err, endpoint) => {
  if (res.headersSent) {
    return;
  }
  const errMsg = err.message || err.toString();
  let status = err.status || 500;

  if (isRateLimitError(errMsg)) {
    status = 429;
  } else if (isUnavailableError(errMsg)) {
    status = 404;
  } else if (errMsg.includes('403') || errMsg.includes('Forbidden')) {
    status = 403;
  } else if (errMsg.includes('timeout') || errMsg.includes('ECONNRESET') || errMsg.includes('ETIMEDOUT') || errMsg.includes('504')) {
    status = 504;
  } else if (errMsg.includes('400') || errMsg.includes('Invalid')) {
    status = 400;
  }

  console.error(`[Upstream Error] ${new Date().toISOString()} | Endpoint: ${endpoint} | Status: ${status} | Error: ${sanitizeDiagnosticText(errMsg)}`);

  res.status(status).json({
    error: status === 429
      ? "YouTube rate-limited or requires verification. Datacenter IP throttled."
      : status === 404
      ? "Audio track is unavailable or removed."
      : status === 504
      ? "Streaming upstream timed out."
      : "Streaming service error",
    status,
    message: sanitizeDiagnosticText(errMsg)
  });
};

app.get('/', (req, res) => res.send('Soundify Backend Running!'));

app.get('/api/health', (req, res) => {
  const db = getDB();
  res.json({
    status: db ? "ok" : "degraded",
    service: "wavex-api",
    database: db ? "connected" : "disconnected",
    uptime: process.uptime(),
    rateLimited: upstreamRateLimitUntil > Date.now(),
  });
});

function getHighResCover(thumbnails, videoId) {
  if (!thumbnails || thumbnails.length === 0) {
    return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=800';
  }
  let url = thumbnails[thumbnails.length - 1].url;
  if (url.includes('googleusercontent.com') || url.includes('ggpht.com')) {
    url = url.replace(/=w\d+-h\d+[^&?\s]*/i, '=w800-h800-l90-rj').replace(/=s\d+[^&?\s]*/i, '=s800-l90-rj');
  } else if (url.includes('i.ytimg.com')) {
    url = url.replace('/default.jpg', '/hqdefault.jpg').replace('/mqdefault.jpg', '/hqdefault.jpg');
  }
  return url;
}

app.get('/api/search', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.status(400).json({ error: "Missing query parameter" });

  if (!initialized) {
    await ytmusic.initialize();
    initialized = true;
  }

  try {
    // Use Audius API first for 24/7 datacenter-friendly streaming without YouTube IP blocks
    let tracks = [];
    try {
      const qLower = query.toLowerCase();
      const audiusPath =
        qLower.includes('trending') || qLower.includes('top 50')
          ? '/v1/tracks/trending?limit=15&app_name=WaveX'
          : `/v1/tracks/search?query=${encodeURIComponent(query)}&limit=15&app_name=WaveX`;
      const audiusRows = await fetchAudiusJson(audiusPath);
      tracks = audiusRows.filter((t) => t && t.id && t.is_streamable !== false).map(mapAudiusTrack);
    } catch (audErr) {
      console.warn('[Audius Search Fallback]', audErr.message);
    }

    if (tracks.length === 0) {
      const results = await ytmusic.searchSongs(query);
      tracks = results.map(v => {
        let artistName = "Unknown Artist";
        if (typeof v.artist === 'string') artistName = v.artist;
        else if (v.artist && typeof v.artist.name === 'string') artistName = v.artist.name;
        else if (Array.isArray(v.artists)) artistName = v.artists.map(a => a.name).join(", ");
        else if (v.author) artistName = typeof v.author === 'string' ? v.author : v.author.name;

        return {
          id: v.videoId,
          title: v.name || v.title || "Unknown Title",
          artist: artistName || "Unknown Artist",
          album: v.album ? (typeof v.album === 'string' ? v.album : v.album.name) : "YouTube Release",
          genre: "Music",
          duration: v.duration || 0,
          cover: getHighResCover(v.thumbnails, v.videoId),
          src: `${API_BASE_URL}/api/stream?videoId=${v.videoId}`,
        };
      });
    }

    // Pre-warm stream URLs for top 4 search results in background to cut play latency
    const topIds = tracks.slice(0, 4).map(t => t.id).filter(id => isValidTrackId(id));
    Promise.allSettled(topIds.map(id => getStreamUrl(id))).catch(() => {});

    res.json(tracks);
  } catch (err) {
    handleUpstreamError(res, err, '/api/search');
  }
});

app.get('/api/track', async (req, res) => {
  const id = req.query.id;
  if (!id) return res.status(400).json({ error: "Missing id parameter" });

  if (!initialized) {
    await ytmusic.initialize();
    initialized = true;
  }

  try {
    const v = await ytmusic.getSong(id);

    let artistName = "Unknown Artist";
    if (typeof v.artist === 'string') artistName = v.artist;
    else if (v.artist && typeof v.artist.name === 'string') artistName = v.artist.name;
    else if (Array.isArray(v.artists)) artistName = v.artists.map(a => a.name).join(", ");
    else if (v.author) artistName = typeof v.author === 'string' ? v.author : v.author.name;

    const track = {
      id: v.videoId,
      title: v.name || v.title || "Unknown Title",
      artist: artistName || "Unknown Artist",
      album: v.album ? (typeof v.album === 'string' ? v.album : v.album.name) : "YouTube Release",
      genre: "Music",
      duration: v.duration || 0,
      cover: getHighResCover(v.thumbnails, v.videoId),
      src: `${API_BASE_URL}/api/stream?videoId=${v.videoId}`,
    };

    res.json(track);
  } catch (err) {
    handleUpstreamError(res, err, '/api/track');
  }
});

function buildCdnHeaders(req) {
  const headers = {
    'User-Agent': 'Mozilla/5.0',
  };
  if (req.headers['range']) {
    headers['Range'] = req.headers['range'];
  }
  if (req.headers['if-range']) {
    headers['If-Range'] = req.headers['if-range'];
  }
  return headers;
}

app.head('/api/stream', async (req, res) => {
  const videoId = req.query.videoId;
  if (!isValidTrackId(videoId)) {
    return res.status(400).end();
  }

  try {
    let audioUrl = await getStreamUrl(videoId);
    let upstreamResp = await undiciRequest(audioUrl, {
      method: 'HEAD',
      headers: buildCdnHeaders(req),
    });

    if (upstreamResp.statusCode === 403) {
      streamUrlCache.delete(videoId);
      audioUrl = await getStreamUrl(videoId);
      upstreamResp = await undiciRequest(audioUrl, {
        method: 'HEAD',
        headers: buildCdnHeaders(req),
      });
    }

    if (upstreamResp.body && typeof upstreamResp.body.destroy === 'function') {
      upstreamResp.body.destroy();
    }

    if (upstreamResp.statusCode >= 400) {
      return res.status(upstreamResp.statusCode).end();
    }

    res.setHeader('Content-Type', upstreamResp.headers['content-type'] || 'audio/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
    if (upstreamResp.headers['content-length']) {
      res.setHeader('Content-Length', upstreamResp.headers['content-length']);
    }
    if (upstreamResp.headers['content-range']) {
      res.setHeader('Content-Range', upstreamResp.headers['content-range']);
    }
    if (upstreamResp.headers['etag']) {
      res.setHeader('ETag', upstreamResp.headers['etag']);
    }
    if (upstreamResp.headers['last-modified']) {
      res.setHeader('Last-Modified', upstreamResp.headers['last-modified']);
    }
    res.setHeader('Cache-Control', 'public, max-age=3600');

    res.status(upstreamResp.statusCode).end();
  } catch (err) {
    if (!res.headersSent) {
      const status = err.status || 500;
      res.status(status).end();
    }
  }
});

const INITIAL_CHUNK_BYTES = 256 * 1024; // Fast 256 KB first chunk for instant playback start
const STREAM_CHUNK_BYTES = 1024 * 1024; // 1 MB subsequent chunks avoid YouTube's ~30 KB/s throttle

async function fetchCdnRange(audioUrl, rangeHeader, videoId) {
  let currentUrl = audioUrl;
  let resp = await undiciRequest(currentUrl, {
    method: 'GET',
    headers: { 'User-Agent': 'Mozilla/5.0', Range: rangeHeader },
  });

  if (resp.statusCode === 403) {
    if (resp.body && typeof resp.body.destroy === 'function') resp.body.destroy();
    streamUrlCache.delete(videoId);
    currentUrl = await getStreamUrl(videoId);
    resp = await undiciRequest(currentUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'Mozilla/5.0', Range: rangeHeader },
    });
  }
  return { resp, audioUrl: currentUrl };
}

async function streamChunkedToResponse(req, res, initialUrl, videoId, startByte) {
  let aborted = false;
  let activeBody = null;
  const onClose = () => {
    aborted = true;
    if (activeBody && typeof activeBody.destroy === 'function') activeBody.destroy();
  };
  req.on('close', onClose);
  res.on('finish', () => req.off('close', onClose));

  let offset = startByte;
  let totalSize = null;
  let audioUrl = initialUrl;

  try {
    while (!aborted && (totalSize === null || offset < totalSize)) {
      const chunkSize = offset === startByte ? INITIAL_CHUNK_BYTES : STREAM_CHUNK_BYTES;
      const endByte = totalSize !== null
        ? Math.min(offset + chunkSize - 1, totalSize - 1)
        : offset + chunkSize - 1;
      const result = await fetchCdnRange(audioUrl, `bytes=${offset}-${endByte}`, videoId);
      audioUrl = result.audioUrl;
      const upstream = result.resp;
      activeBody = upstream.body;

      if (upstream.statusCode >= 400) {
        if (activeBody && typeof activeBody.destroy === 'function') activeBody.destroy();
        if (!res.headersSent) {
          return res.status(upstream.statusCode).json({
            error: `Upstream audio provider returned HTTP ${upstream.statusCode}`,
            status: upstream.statusCode,
          });
        }
        return res.end();
      }

      if (!res.headersSent) {
        const contentRange = upstream.headers['content-range'];
        const match = contentRange && String(contentRange).match(/\/(\d+)$/);
        totalSize = match ? parseInt(match[1], 10) : null;

        res.setHeader('Content-Type', upstream.headers['content-type'] || 'audio/mp4');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        if (totalSize !== null) {
          res.setHeader('Content-Length', String(totalSize - startByte));
          if (startByte > 0) {
            res.setHeader('Content-Range', `bytes ${startByte}-${totalSize - 1}/${totalSize}`);
            res.status(206);
          } else {
            res.status(200);
          }
        } else {
          res.status(upstream.statusCode);
        }
      }

      let bytesInChunk = 0;
      for await (const buf of upstream.body) {
        if (aborted) break;
        bytesInChunk += buf.length;
        if (!res.write(buf)) {
          await new Promise((resolve) => res.once('drain', resolve));
        }
      }
      activeBody = null;

      if (bytesInChunk === 0) break;
      offset += bytesInChunk;
      if (totalSize === null && upstream.statusCode === 200) break;
    }

    if (!aborted && !res.writableEnded) res.end();
  } catch (err) {
    if (!aborted && !res.headersSent) {
      handleUpstreamError(res, err, '/api/stream');
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}

app.get('/api/stream/prefetch', async (req, res) => {
  const videoId = req.query.videoId;
  if (!isValidTrackId(videoId)) {
    return res.status(400).json({ error: 'A valid track ID is required.' });
  }
  getStreamUrl(videoId).catch(() => {});
  res.json({ queued: true, videoId });
});

app.get('/api/stream', async (req, res) => {
  const videoId = req.query.videoId;
  if (!isValidTrackId(videoId)) {
    return res.status(400).json({ error: 'A valid track ID is required.' });
  }
  const rangeHeader = req.headers['range'];
  console.log(`[Stream Req] ${videoId} | Range: ${rangeHeader || 'none'} | UA: ${(req.headers['user-agent'] || '').slice(0, 40)}`);

  try {
    let audioUrl = await getStreamUrl(videoId);

    // Unbounded requests (no Range or open-ended "bytes=N-") are chunked to bypass YouTube's 30 KB/s throttle
    const openRangeMatch = rangeHeader ? rangeHeader.match(/^bytes=(\d+)-$/i) : null;
    if (!rangeHeader || openRangeMatch) {
      const startByte = openRangeMatch ? parseInt(openRangeMatch[1], 10) : 0;
      return await streamChunkedToResponse(req, res, audioUrl, videoId, startByte);
    }

    let upstreamResp = await undiciRequest(audioUrl, {
      method: 'GET',
      headers: buildCdnHeaders(req),
    });

    if (upstreamResp.statusCode === 403) {
      console.warn(`[Stream] Upstream returned 403 for ${videoId}. Invalidating cache and retrying extraction...`);
      streamUrlCache.delete(videoId);
      audioUrl = await getStreamUrl(videoId);
      upstreamResp = await undiciRequest(audioUrl, {
        method: 'GET',
        headers: buildCdnHeaders(req),
      });
    }

    if (upstreamResp.statusCode >= 400) {
      if (upstreamResp.body && typeof upstreamResp.body.destroy === 'function') {
        upstreamResp.body.destroy();
      }
      return res.status(upstreamResp.statusCode).json({
        error: `Upstream audio provider returned HTTP ${upstreamResp.statusCode}`,
        status: upstreamResp.statusCode,
      });
    }

    const contentType = upstreamResp.headers['content-type'] || 'audio/mp4';
    const contentLength = upstreamResp.headers['content-length'];
    const contentRange = upstreamResp.headers['content-range'];

    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');
    if (contentLength) res.setHeader('Content-Length', contentLength);
    if (contentRange) res.setHeader('Content-Range', contentRange);
    res.setHeader('Cache-Control', 'public, max-age=3600');

    res.status(upstreamResp.statusCode);

    const clientAbortHandler = () => {
      if (upstreamResp.body && typeof upstreamResp.body.destroy === 'function') {
        upstreamResp.body.destroy();
      }
    };
    req.on('close', clientAbortHandler);
    res.on('finish', () => {
      req.off('close', clientAbortHandler);
    });

    upstreamResp.body.on('error', (err) => {
      if (req.destroyed || err.message === 'Request aborted') return;
      console.error('[Stream Pipe Error] for', videoId, err.message);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Audio stream pipe failed' });
      } else {
        res.end();
      }
    });

    upstreamResp.body.pipe(res);
  } catch (err) {
    handleUpstreamError(res, err, '/api/stream');
  }
});

app.get('/api/download', async (req, res) => {
  const videoId = req.query.videoId;
  const title = req.query.title || 'WaveX Track';
  if (!isValidTrackId(videoId)) {
    return res.status(400).json({ error: 'A valid track ID is required.' });
  }

  try {
    let audioUrl = await getStreamUrl(videoId);
    let upstreamResp = await undiciRequest(audioUrl, {
      method: 'GET',
      headers: buildCdnHeaders(req),
    });

    if (upstreamResp.statusCode === 403) {
      streamUrlCache.delete(videoId);
      audioUrl = await getStreamUrl(videoId);
      upstreamResp = await undiciRequest(audioUrl, {
        method: 'GET',
        headers: buildCdnHeaders(req),
      });
    }

    if (upstreamResp.statusCode >= 400) {
      if (upstreamResp.body && typeof upstreamResp.body.destroy === 'function') {
        upstreamResp.body.destroy();
      }
      return res.status(upstreamResp.statusCode).json({
        error: `Upstream audio provider returned HTTP ${upstreamResp.statusCode}`,
        status: upstreamResp.statusCode,
      });
    }

    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(title)}.m4a"`);
    res.setHeader('Content-Type', upstreamResp.headers['content-type'] || 'audio/mp4');
    if (upstreamResp.headers['content-length']) {
      res.setHeader('Content-Length', upstreamResp.headers['content-length']);
    }

    const clientAbortHandler = () => {
      if (upstreamResp.body && typeof upstreamResp.body.destroy === 'function') {
        upstreamResp.body.destroy();
      }
    };
    req.on('close', clientAbortHandler);
    res.on('finish', () => {
      req.off('close', clientAbortHandler);
    });

    upstreamResp.body.on('error', (err) => {
      console.error('[Download Pipe Error] for', videoId, err.message);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Download stream pipe failed' });
      } else {
        res.end();
      }
    });

    upstreamResp.body.pipe(res);
  } catch (err) {
    handleUpstreamError(res, err, '/api/download');
  }
});

// ==========================================
// LIVE WAVEROOMS (Synced Listening Parties)
// ==========================================
const waveRooms = new Map();
const ROOM_TTL_MS = 4 * 60 * 60 * 1000;
const LISTENER_STALE_MS = 18000;

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return waveRooms.has(code) ? generateRoomCode() : code;
}

function serializeRoom(room) {
  const now = Date.now();
  for (const [id, l] of room.listeners.entries()) {
    if (now - l.lastSeen > LISTENER_STALE_MS) room.listeners.delete(id);
  }
  const livePos = room.isPlaying
    ? Math.max(0, room.position + (now - room.updatedAt) / 1000)
    : Math.max(0, room.position);
  return {
    code: room.code,
    hostId: room.hostId,
    hostName: room.hostName,
    track: room.track,
    isPlaying: room.isPlaying,
    position: livePos,
    serverNow: now,
    listeners: Array.from(room.listeners.values()),
    reactions: room.reactions.filter((r) => now - r.ts < 8000),
  };
}

app.post('/api/rooms/create', (req, res) => {
  const { hostId, hostName, avatar, track, isPlaying, position } = req.body || {};
  if (!hostId) return res.status(400).json({ error: 'hostId is required.' });

  const now = Date.now();
  for (const [c, r] of waveRooms.entries()) {
    if (now - r.createdAt > ROOM_TTL_MS) waveRooms.delete(c);
  }

  const code = generateRoomCode();
  const room = {
    code,
    hostId: String(hostId),
    hostName: String(hostName || 'WaveX Host'),
    track: track || null,
    isPlaying: Boolean(isPlaying),
    position: Number(position) || 0,
    updatedAt: now,
    createdAt: now,
    listeners: new Map([
      [String(hostId), { id: String(hostId), name: String(hostName || 'Host'), avatar: avatar || '', isHost: true, lastSeen: now }],
    ]),
    reactions: [],
  };
  waveRooms.set(code, room);
  res.json(serializeRoom(room));
});

app.post('/api/rooms/join', (req, res) => {
  const code = String((req.body && req.body.code) || '').trim().toUpperCase();
  const { userId, userName, avatar } = req.body || {};
  const room = waveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'WaveRoom not found. Check the 6-character code.' });

  const now = Date.now();
  const uid = String(userId || `guest-${Math.random().toString(36).slice(2, 7)}`);
  room.listeners.set(uid, {
    id: uid,
    name: String(userName || 'Listener'),
    avatar: avatar || '',
    isHost: uid === room.hostId,
    lastSeen: now,
  });
  res.json(serializeRoom(room));
});

app.get('/api/rooms/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = waveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'WaveRoom ended or does not exist.' });

  const uid = req.query.userId ? String(req.query.userId) : '';
  if (uid) {
    room.listeners.set(uid, {
      id: uid,
      name: String(req.query.userName || 'Listener'),
      avatar: String(req.query.avatar || ''),
      isHost: uid === room.hostId,
      lastSeen: Date.now(),
    });
  }
  res.json(serializeRoom(room));
});

app.post('/api/rooms/:code/sync', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = waveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'WaveRoom not found.' });

  const { hostId, track, isPlaying, position } = req.body || {};
  if (String(hostId) !== room.hostId) {
    return res.status(403).json({ error: 'Only the host can control playback.' });
  }
  if (track !== undefined) room.track = track;
  if (typeof isPlaying === 'boolean') room.isPlaying = isPlaying;
  if (typeof position === 'number' && Number.isFinite(position)) room.position = Math.max(0, position);
  room.updatedAt = Date.now();
  res.json(serializeRoom(room));
});

app.post('/api/rooms/:code/react', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = waveRooms.get(code);
  if (!room) return res.status(404).json({ error: 'WaveRoom not found.' });

  const { emoji, userName } = req.body || {};
  if (!emoji) return res.status(400).json({ error: 'emoji is required.' });
  const now = Date.now();
  room.reactions.push({
    id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
    emoji: String(emoji).slice(0, 8),
    userName: String(userName || 'Listener'),
    ts: now,
  });
  if (room.reactions.length > 15) room.reactions = room.reactions.slice(-15);
  res.json({ ok: true });
});

app.post('/api/rooms/:code/leave', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const room = waveRooms.get(code);
  if (!room) return res.json({ ok: true });

  const uid = String((req.body && req.body.userId) || '');
  if (uid === room.hostId) {
    waveRooms.delete(code);
  } else if (uid) {
    room.listeners.delete(uid);
  }
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Soundify backend listening on port ${PORT}`);
  connectDB().catch(console.error);
  // Pre-warm featured track so first tap on Home plays immediately
  setTimeout(() => {
    getStreamUrl('S1jo8K4kDJc').catch(() => {});
  }, 1500);
});

module.exports = { app, resolveYtDlp, getStreamUrl, sanitizeDiagnosticText, isRateLimitError, isUnavailableError };
