// done.js — the finish screen, and the "what you did" list reused in the history.

import { db, weekCount } from '../store.js';
import { EX } from '../data/exercises.js';
import { FOCUS } from '../data/programs.js';
import { finishMessage } from '../coach.js';
import { icon } from '../icons.js';
import { clock } from '../ui.js';
import { pic, tint } from './common.js';

let summary = null; // { entry, msg }

export function setSummary(entry) {
  summary = { entry, msg: finishMessage(entry) };
}

// Every exercise of a logged workout with how much of it was done.
export function entryRows(entry) {
  return entry.items.map((x) => {
    const done = x.done >= x.sets;
    const state = done ? `<span class="badge done">${icon.check}</span>` : x.done ? `<span class="muted">${x.done}/${x.sets}</span>` : '<span class="badge skip">Skipped</span>';
    return `<div class="ex-row static ${done ? '' : 'dim'}">
      ${pic(x.ex, 'sm')}
      <span class="ex-txt"><b>${EX[x.ex]?.name ?? x.ex}</b><small>${Math.min(x.done, x.sets)} of ${x.sets} ${x.sets === 1 ? 'set' : 'sets'}${x.done > x.sets ? ` + ${x.done - x.sets} extra` : ''}${x.secs ? ` · ${clock(x.secs)}` : ''}</small></span>
      ${state}
    </div>`;
  }).join('');
}

export const entryStats = (entry) => ({
  exercises: entry.items.filter((x) => x.done > 0).length,
  sets: entry.items.reduce((a, x) => a + x.done, 0),
});

const COLORS = ['blue', 'lime', 'cyan', 'orange', 'violet', 'yellow'];
const confetti = () => Array.from({ length: 28 }, (_, i) =>
  `<i style="left:${(i * 37) % 100}%;--c:var(--${COLORS[i % COLORS.length]});animation-delay:${(i % 7) * 0.12}s;animation-duration:${2.2 + (i % 5) * 0.35}s"></i>`).join('');

export function render() {
  if (!summary) {
    const last = db.history[db.history.length - 1];
    if (!last) return `<div class="empty"><h2>Nothing here yet</h2><button class="btn primary" data-nav="#train">Back to Train</button></div>`;
    setSummary(last);
  }
  const { entry, msg } = summary, st = entryStats(entry), wk = weekCount();
  return `
  <div class="finish" ${tint(FOCUS[entry.focus].color)}>
    ${entry.partial ? '' : `<div class="confetti" aria-hidden="true">${confetti()}</div>`}
    <div class="finish-badge">${icon.check}</div>
    <h1>${msg.title}</h1>
    <p class="lead">${msg.line}</p>
    <p class="muted">${entry.name}</p>
    <div class="stats3">
      <div><b>${clock(entry.dur)}</b><small>Total time</small></div>
      <div><b>${st.exercises}</b><small>Exercises</small></div>
      <div><b>${st.sets}</b><small>Sets</small></div>
    </div>
    <p class="weekline">${icon.calendar} ${wk} of ${db.goal} workouts this week</p>
    <h3 class="sec">What you did</h3>
    <div class="list">${entryRows(entry)}</div>
    <div class="cta-space"></div>
    <div class="sticky-cta"><button class="btn primary wide" data-nav="#train">Done</button></div>
  </div>`;
}
