// device.js — things that touch the phone: Spotify hand-off, screen wake lock, sound.

import { db } from './store.js';

// ---- Spotify ----------------------------------------------------------------
// The app does not play music itself. It opens the Spotify app on the playlist
// you saved in Settings, and Spotify keeps playing in the background.

const KINDS = 'playlist|album|artist|track|show|episode';

export function parseSpotify(link) {
  const s = (link || '').trim();
  let m = new RegExp(`open\\.spotify\\.com/(?:intl-[a-z-]+/)?(${KINDS})/([A-Za-z0-9]+)`).exec(s) || new RegExp(`^spotify:(${KINDS}):([A-Za-z0-9]+)$`).exec(s);
  if (m) return { uri: `spotify:${m[1]}:${m[2]}`, url: `https://open.spotify.com/${m[1]}/${m[2]}`, kind: m[1] };
  // Short share links (spotify.link/…) cannot be turned into an app link, so open them as they are.
  if (/^https:\/\/(spotify\.link|spotify\.app\.link)\//.test(s)) return { uri: s, url: s, kind: 'link' };
  return null;
}

export function spotifyTarget() {
  return parseSpotify(db.spotify) || { uri: 'spotify:', url: 'https://open.spotify.com/', kind: 'app' };
}

// The Music button is a plain link to the spotify: address, so the tap itself
// hands over to the Spotify app. Call this alongside the tap: if the app never
// takes over the screen (it is not installed), onFail runs so we can offer the
// web player instead.
export function watchSpotifyLaunch(onFail) {
  let left = false;
  const mark = () => { left = true; };
  const onHide = () => { if (document.hidden) left = true; };
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', mark);
  window.addEventListener('blur', mark);
  setTimeout(() => {
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', mark);
    window.removeEventListener('blur', mark);
    if (!left && !document.hidden) onFail();
  }, 2500);
}

// ---- Keep the screen on -----------------------------------------------------

let lock = null, wanted = false;

export async function keepAwake(on) {
  wanted = on && db.awake;
  try {
    if (wanted && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen');
    else if (lock) { await lock.release(); lock = null; }
  } catch { /* not supported or not allowed right now */ }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && wanted) keepAwake(true);
});

// ---- Sound ------------------------------------------------------------------
// Off by default. On iPhone a web page that makes sound can interrupt other
// audio, so we ask for the "ambient" audio session, which mixes with music.

let ctx = null;

export function unlockSound() {
  if (!db.beep) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* no audio available */ }
}

export function beep(notes = [880, 1320]) {
  if (!db.beep || !ctx) return;
  try {
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.16;
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.17);
    });
  } catch { /* ignore */ }
}
