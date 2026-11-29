// home.js — the Train tab: this week, level picker, next workout, the system.

import { db, save, rotation, coverage, weekCount, weekStreak, weekStart, addDays, dayKey, byDay } from '../store.js';
import { LEVELS, FOCUS, WORKOUTS } from '../data/programs.js';
import { greeting, homeLine } from '../coach.js';
import { icon } from '../icons.js';
import { clock, esc } from '../ui.js';
import { pic, tint, musicLink } from './common.js';
import { elapsed } from '../session.js';

function weekCard() {
  const start = weekStart(), today = dayKey(), days = byDay(), wk = weekCount(), streak = weekStreak(), cov = coverage();
  const cells = [...'MTWTFSS'].map((letter, i) => {
    const d = addDays(start, i), k = dayKey(d), done = days[k];
    const color = done ? FOCUS[done[done.length - 1].focus].color : 'line';
    return `<div class="day ${done ? 'done' : ''} ${k === today ? 'today' : ''}" ${tint(color)}>
      <small>${letter}</small><i>${done ? icon.check : d.getDate()}</i></div>`;
  }).join('');
  const chips = Object.entries(FOCUS).map(([id, f]) => `<span class="chip ${cov.has(id) ? 'on' : ''}" ${tint(f.color)}>${cov.has(id) ? icon.check : ''}${f.name}</span>`).join('');
  return `<section class="card week">
    <div class="row between">
      <b>This week</b>
      <span class="muted">${wk} of ${db.goal} workouts${streak > 1 ? ` · <span class="hot">${icon.flame}${streak} weeks</span>` : ''}</span>
    </div>
    <div class="days">${cells}</div>
    <div class="chips">${chips}</div>
  </section>`;
}

function resumeBanner() {
  const s = db.session;
  if (!s) return '';
  const w = WORKOUTS[s.workoutId];
  return `<section class="card resume" ${tint(FOCUS[w.focus].color)}>
    <div><p class="eyebrow">Workout in progress</p><b>${w.name}</b><small class="muted"> · ${clock(elapsed())}</small></div>
    <div class="row gap"><button class="btn ghost sm" data-action="end-session">End</button><button class="btn primary sm" data-nav="#/play">Resume</button></div>
  </section>`;
}

export function render() {
  const { list, doneThisWeek, next } = rotation();
  const f = FOCUS[next.focus], level = LEVELS.find((l) => l.id === db.level);
  return `
  <header class="top"><div class="brand">SHAPE</div>${musicLink('Music')}</header>
  <section class="hello"><h1>${esc(greeting())}</h1><p>${esc(homeLine())}</p></section>
  ${resumeBanner()}
  ${weekCard()}
  <div class="seg" role="tablist" aria-label="Level">
    ${LEVELS.map((l) => `<button role="tab" aria-selected="${l.id === db.level}" class="${l.id === db.level ? 'on' : ''}" data-level="${l.id}">${l.name}</button>`).join('')}
  </div>
  <p class="muted center small">${level.blurb}</p>

  <section class="card hero" ${tint(f.color)} data-nav="#/w/${next.id}">
    <p class="eyebrow">Next up · ${f.name}</p>
    ${pic(next.hero, 'big')}
    <h2>${next.name}</h2>
    <p class="muted">${f.areas}</p>
    <p class="meta">${icon.clock} About ${next.mins} min · ${next.items.length} exercises</p>
    <button class="btn primary wide">${icon.play} Let's go</button>
  </section>

  <h3 class="sec">Your full-body system</h3>
  <p class="muted">Four workouts, done in order, train every muscle group. Aim for ${db.goal} a week and rest whenever you need to.</p>
  <div class="list">
    ${list.map((w, n) => {
      const wf = FOCUS[w.focus], done = doneThisWeek.has(w.id);
      const badge = done ? `<span class="badge done">${icon.check}</span>` : w.id === next.id ? '<span class="badge next">Next</span>' : `<span class="chev">${icon.right}</span>`;
      return `<button class="ex-row tall" ${tint(wf.color)} data-nav="#/w/${w.id}">
        ${pic(w.hero, 'sm')}
        <span class="ex-txt"><small class="c">Workout ${n + 1} · ${wf.name}</small><b>${w.name}</b><small>${wf.areas}</small></span>
        ${badge}
      </button>`;
    }).join('')}
  </div>`;
}

export const actions = {
  level(el) {
    db.level = el.dataset.level;
    save();
    return 'render';
  },
};
