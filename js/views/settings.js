// settings.js — name, weekly goal, Spotify link, workout options, backup.

import { db, save, replaceAll, reset, dayKey } from '../store.js';
import { parseSpotify } from '../device.js';
import { esc, toast, ask } from '../ui.js';
import { musicLink } from './common.js';

const toggle = (key, title, text) => `
  <div class="field">
    <span>${title}<small>${text}</small></span>
    <button class="switch ${db[key] ? 'on' : ''}" role="switch" aria-checked="${!!db[key]}" aria-label="${title}" data-action="toggle" data-key="${key}"><i></i></button>
  </div>`;

function spotifyState() {
  if (!db.spotify.trim()) return 'No link saved yet. The Music button will simply open Spotify.';
  const t = parseSpotify(db.spotify);
  if (!t) return '<span class="warn">That does not look like a Spotify link. Copy it again from the Share menu.</span>';
  return `<span class="ok">Saved.</span> The Music button will open this ${t.kind === 'link' ? 'link' : t.kind}.`;
}

export function render() {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone || window.self !== window.top;
  return `
  <header class="top"><h1 class="title">Settings</h1></header>
  ${installed ? '' : `<section class="card note"><b>Put Shape on your Home Screen</b>
    <p class="muted">In Safari, tap the Share button, then “Add to Home Screen”. Shape then opens full screen like any other app and works without a connection.</p></section>`}

  <h3 class="sec">You</h3>
  <section class="card form">
    <label class="field"><span>Your name</span><input type="text" data-set="name" value="${esc(db.name)}" placeholder="Optional" maxlength="24" autocomplete="given-name"></label>
    <div class="field"><span>Weekly goal<small>Workouts per week. Three or four is plenty.</small></span>
      <div class="stepper"><button data-action="goal" data-step="-1" aria-label="Fewer">−</button><b>${db.goal}</b><button data-action="goal" data-step="1" aria-label="More">+</button></div>
    </div>
  </section>

  <h3 class="sec">Music</h3>
  <section class="card form">
    <label class="field col"><span>Spotify playlist link</span>
      <input type="url" inputmode="url" data-set="spotify" value="${esc(db.spotify)}" placeholder="https://open.spotify.com/playlist/…" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
    <p class="muted small">${spotifyState()}</p>
    ${musicLink('Open Spotify', 'btn spotify wide')}
    <p class="muted small">In Spotify, open a playlist, tap the three dots, then Share and Copy link, and paste it here. Tap Music before or during a workout and it keeps playing while you train.</p>
  </section>

  <h3 class="sec">During workouts</h3>
  <section class="card form">
    ${toggle('awake', 'Keep screen on', 'Stops the phone from locking mid-workout.')}
    ${toggle('beep', 'Sound when a timer ends', 'A short tone after rests and holds. Switch it off if it interrupts your music.')}
  </section>

  <h3 class="sec">Your data</h3>
  <section class="card form">
    <p class="muted small">Your history is stored on this phone only. Export a backup before you change phones or clear Safari data.</p>
    <button class="btn ghost wide" data-action="export">Export backup</button>
    <label class="btn ghost wide">Import backup<input type="file" accept="application/json,.json" data-change="import" hidden></label>
    <button class="link danger" data-action="reset">Erase all data</button>
  </section>
  <p class="muted small center">Shape 1.0</p>`;
}

export const actions = {
  toggle(el) {
    db[el.dataset.key] = !db[el.dataset.key];
    save();
    return 'render';
  },
  goal(el) {
    db.goal = Math.min(7, Math.max(1, db.goal + +el.dataset.step));
    save();
    return 'render';
  },
  async export() {
    const { session, ...keep } = db;
    const file = new File([JSON.stringify(keep, null, 2)], `shape-backup-${dayKey()}.json`, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: 'Shape backup' });
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  async reset() {
    if (!(await ask('Erase everything?', 'Your whole workout history and your settings will be deleted. This cannot be undone.', 'Erase all data', { danger: true }))) return;
    reset();
    toast('All data erased.');
    return 'render';
  },
};

export const changes = {
  async import(el) {
    const file = el.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!next || !Array.isArray(next.history)) throw new Error('not a backup');
      if (db.history.length && !(await ask('Restore this backup?', `It holds ${next.history.length} workouts and will replace the history on this phone.`, 'Replace my history'))) return;
      replaceAll({ ...next, session: null });
      toast('Backup restored.');
      return 'render';
    } catch {
      toast('That file is not a Shape backup.');
    }
  },
};
