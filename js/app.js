// app.js — routing, the tab bar, and one click handler for the whole app.

import { db, save } from './store.js';
import * as session from './session.js';
import { watchSpotifyLaunch, spotifyTarget, unlockSound } from './device.js';
import { WORKOUTS } from './data/programs.js';
import { sheet, closeSheets, toast, ask, $ } from './ui.js';
import { icon } from './icons.js';
import { openHowTo } from './views/common.js';
import * as home from './views/home.js';
import * as workout from './views/workout.js';
import * as player from './views/player.js';
import * as done from './views/done.js';
import * as progress from './views/progress.js';
import * as report from './views/report.js';
import * as library from './views/library.js';
import * as settings from './views/settings.js';

const ROUTES = [
  { re: /^#w-([\w-]+)$/, view: workout, params: (m) => ({ id: m[1] }) },
  { re: /^#play$/, view: player },
  { re: /^#done$/, view: done },
  { re: /^#progress$/, view: progress, tab: 'progress' },
  { re: /^#report$/, view: report, tab: 'progress' },
  { re: /^#day-(\d{4}-\d{2}-\d{2})$/, view: report.day, params: (m) => ({ date: m[1] }), tab: 'progress' },
  { re: /^#moves$/, view: library, tab: 'moves' },
  { re: /^#prefs$/, view: settings, tab: 'prefs' },
  { re: /^.*$/, view: home, tab: 'train' },
];

const TABS = [
  ['train', '#train', 'Train', icon.bolt],
  ['progress', '#progress', 'Progress', icon.calendar],
  ['moves', '#moves', 'Moves', icon.grid],
  ['prefs', '#prefs', 'Settings', icon.sliders],
];

const app = $('#app'), tabbar = $('#tabbar');
let cleanup = null, shownHash = null;

function show() {
  const hash = location.hash || '#train';
  const route = ROUTES.find((r) => r.re.test(hash));
  const params = route.params ? route.params(route.re.exec(hash)) : {};
  cleanup?.();
  cleanup = null;
  if (hash !== shownHash) closeSheets();
  app.innerHTML = route.view.render(params);
  app.dataset.view = route.tab || 'full';
  cleanup = route.view.mount?.(app, params) || null;
  tabbar.hidden = !route.tab;
  tabbar.innerHTML = TABS.map(([id, href, label, ic]) => `<a href="${href}" class="${id === route.tab ? 'on' : ''}" ${id === route.tab ? 'aria-current="page"' : ''}>${ic}<span>${label}</span></a>`).join('');
  if (hash !== shownHash) window.scrollTo(0, 0);
  shownHash = hash;
}

// Actions that are not tied to one screen.
const globalActions = {
  // Back to wherever you came from, or to a sensible parent if this was the first screen.
  back(el) {
    if (history.length > 1) history.back();
    else location.hash = el.dataset.fallback || '#train';
  },
  // The Music link is a real <a href="spotify:…">, so the tap itself opens the
  // app. We only watch for the case where nothing happened.
  music(el) {
    if (el.target === '_blank') return;
    watchSpotifyLaunch(() => {
      sheet(`<h2>Spotify did not open</h2>
        <p class="muted">If the Spotify app is not installed on this phone, you can use the web player instead.</p>
        <a class="btn spotify wide" href="${spotifyTarget().url}" target="_blank" rel="noopener" data-close>Open Spotify in the browser</a>
        <button class="btn ghost wide" data-close>Close</button>`);
    });
  },
  async 'end-session'() {
    if (!(await ask('End this workout?', 'What you have done so far will be saved to your history.', 'End and save'))) return;
    session.finish(true);
    toast('Saved to your history.');
    return 'render';
  },
};

const actions = Object.assign({}, home.actions, workout.actions, player.actions, done.actions, progress.actions, report.actions, settings.actions, globalActions);
const changes = Object.assign({}, settings.changes);

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action],[data-nav],[data-howto],[data-level]');
  if (!t || t.disabled) return;
  unlockSound();
  const d = t.dataset;
  let result;
  if (d.howto) openHowTo(d.howto, d.note);
  else if (d.level) result = actions.level(t);
  else if (d.action) result = actions[d.action]?.(t, e);
  else if (d.nav) location.hash = d.nav;
  if (result === 'render') show();
  else if (result instanceof Promise) result.then((r) => r === 'render' && show());
});

// Text inputs save as you type; the screen refreshes when you leave the field.
document.addEventListener('input', (e) => {
  const key = e.target.dataset?.set;
  if (!key) return;
  db[key] = e.target.value;
  save();
});
document.addEventListener('change', async (e) => {
  const d = e.target.dataset || {};
  if (d.set) return show();
  if (d.change && (await changes[d.change]?.(e.target)) === 'render') show();
});

if (db.session && !WORKOUTS[db.session.workoutId]) { db.session = null; save(); }

window.addEventListener('hashchange', show);
document.addEventListener('visibilitychange', () => {
  // Coming back the next day should not show yesterday's "today".
  if (!document.hidden && $('#app').dataset.view === 'train' && !$('.sheet-wrap')) show();
});

show();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
