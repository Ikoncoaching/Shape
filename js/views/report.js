// report.js — the training report: every day you trained, what you did that
// day, and the detail of each exercise.

import { db, save, byDay, dayKey, addDays, planned, exerciseLog } from '../store.js';
import { EX } from '../data/exercises.js';
import { FOCUS, LEVELS, CAT_NAME, targetLabel } from '../data/programs.js';
import { icon } from '../icons.js';
import { clock, longTime, sheet, closeSheets, ask, dateParts, shortDate } from '../ui.js';
import { pic, tint, exTint } from './common.js';
import { entryStats } from './done.js';

let range = '30'; // '7' | '30' | 'all'
const RANGES = [['7', '7 days'], ['30', '30 days'], ['all', 'All time']];

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const levelName = (id) => LEVELS.find((l) => l.id === id)?.name ?? '';

// "3 of 3 sets", "2 of 3 sets", "3 of 3 sets + 1 extra"
const setsDone = (x) => `${Math.min(x.done, x.sets)} of ${plural(x.sets, 'set')}${x.done > x.sets ? ` + ${x.done - x.sets} extra` : ''}`;

// ---- the report --------------------------------------------------------------

function inRange() {
  const to = dayKey();
  const span = range === 'all' ? null : +range;
  const from = span ? dayKey(addDays(new Date(), -(span - 1))) : '';
  return { span, entries: db.history.filter((h) => h.date >= from && h.date <= to) };
}

function focusBars(entries) {
  const counts = Object.fromEntries(Object.keys(FOCUS).map((k) => [k, 0]));
  for (const h of entries) counts[h.focus]++;
  const max = Math.max(1, ...Object.values(counts));
  return Object.entries(FOCUS).map(([id, f]) => `
    <div class="bar-row ${counts[id] ? '' : 'none'}" ${tint(f.color)} title="${f.name}: ${plural(counts[id], 'workout')}">
      <span>${f.name}</span><div><i style="width:${(counts[id] / max) * 100}%"></i></div><b>${counts[id]}</b>
    </div>`).join('');
}

function dayRow(date, list) {
  const p = dateParts(date), last = list[list.length - 1];
  const secs = list.reduce((a, h) => a + h.dur, 0);
  const st = list.reduce((a, h) => { const s = entryStats(h); return { exercises: a.exercises + s.exercises, sets: a.sets + s.sets }; }, { exercises: 0, sets: 0 });
  return `<button class="ex-row tall" ${tint(FOCUS[last.focus].color)} data-nav="#day-${date}">
    <span class="daybox"><b>${p.d}</b><small>${p.month.slice(0, 3)}</small></span>
    <span class="ex-txt"><small class="c">${p.weekday}</small><b>${list.map((h) => h.name).join(' + ')}</b>
      <small>${clock(secs)} · ${plural(st.exercises, 'exercise')} · ${plural(st.sets, 'set')}</small></span>
    <span class="chev">${icon.right}</span>
  </button>`;
}

export function render() {
  const { span, entries } = inRange();
  const groups = {};
  for (const h of entries) (groups[h.date] ||= []).push(h);
  const dates = Object.keys(groups).sort().reverse();
  const secs = entries.reduce((a, h) => a + h.dur, 0);
  const sets = entries.reduce((a, h) => a + entryStats(h).sets, 0);

  let month = '', rows = '';
  for (const date of dates) {
    const p = dateParts(date), label = `${p.month} ${p.y}`;
    if (label !== month) { rows += `${month ? '</div>' : ''}<h3 class="sec">${label}</h3><div class="list">`; month = label; }
    rows += dayRow(date, groups[date]);
  }
  if (rows) rows += '</div>';

  const none = db.history.length
    ? `<p class="muted pad-y">No training days in ${span ? `the last ${span} days` : 'your history'}. Your next workout will start the list again.</p>`
    : `<p class="muted pad-y">Nothing to report yet. Finish your first workout and every day you train will be listed here, with each exercise you did.</p>`;

  return `
  <header class="top"><button class="icon-btn" data-action="back" data-fallback="#progress" aria-label="Back">${icon.left}</button></header>
  <div class="day-head"><h1>Training report</h1><p class="muted">Every day you trained and what you did.</p></div>
  <div class="seg wide3" role="tablist" aria-label="Period">
    ${RANGES.map(([id, name]) => `<button role="tab" aria-selected="${id === range}" class="${id === range ? 'on' : ''}" data-action="range" data-range="${id}">${name}</button>`).join('')}
  </div>
  <div class="tiles">
    <div class="tile" ${tint('lime')}><b>${dates.length}${span ? `<span>/${span}</span>` : ''}</b><small>Days trained</small></div>
    <div class="tile" ${tint('cyan')}><b>${entries.length}</b><small>${entries.length === 1 ? 'Workout' : 'Workouts'}</small></div>
    <div class="tile" ${tint('orange')}><b>${secs ? longTime(secs) : '0 min'}</b><small>Time trained</small></div>
    <div class="tile" ${tint('violet')}><b>${sets}</b><small>Sets done</small></div>
  </div>
  <section class="card">
    <b>Workouts by focus</b>
    <p class="muted small">A full-body week touches all four.</p>
    <div class="bars">${focusBars(entries)}</div>
  </section>
  ${rows || none}`;
}

// ---- one day -----------------------------------------------------------------

function exerciseRows(entry) {
  let block = '';
  return entry.items.map((x, idx) => {
    const plan = planned(entry, idx);
    const head = plan.block && plan.block !== block ? `<h3 class="sec">${(block = plan.block)}</h3>` : '';
    const done = x.done >= x.sets;
    const state = done ? `<span class="badge done">${icon.check}</span>` : x.done ? `<span class="muted">${x.done}/${x.sets}</span>` : '<span class="badge skip">Skipped</span>';
    const bits = [setsDone(x), plan.n != null ? targetLabel(plan) : '', x.secs ? clock(x.secs) : ''].filter(Boolean).join(' · ');
    return `${head}<button class="ex-row ${x.done ? '' : 'dim'}" data-action="ex-detail" data-id="${entry.id}" data-i="${idx}">
      ${pic(x.ex, 'sm')}
      <span class="ex-txt"><b>${EX[x.ex]?.name ?? x.ex}</b><small>${bits}</small></span>
      ${state}
    </button>`;
  }).join('');
}

export const day = {
  render({ date }) {
    const list = byDay()[date] || [], p = dateParts(date);
    const back = `<header class="top"><button class="icon-btn" data-action="back" data-fallback="#report" aria-label="Back">${icon.left}</button></header>`;
    if (!list.length) {
      return `${back}<div class="day-head"><p class="eyebrow">${p.weekday}</p><h1>${p.d} ${p.month} ${p.y}</h1></div>
        <p class="muted pad-y">Nothing is logged for this day.</p><button class="btn ghost" data-nav="#report">Open the training report</button>`;
    }
    const secs = list.reduce((a, h) => a + h.dur, 0), sets = list.reduce((a, h) => a + entryStats(h).sets, 0);
    return `${back}
    <div class="day-head"><p class="eyebrow">${p.weekday}</p><h1>${p.d} ${p.month} ${p.y}</h1>
      <p class="muted">${plural(list.length, 'workout')} · ${longTime(secs)} · ${plural(sets, 'set')}</p></div>
    <p class="hint">Tap an exercise to see its detail.</p>
    ${list.map((h) => {
      const st = entryStats(h), started = new Date(h.id).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      return `<section class="card wk" ${tint(FOCUS[h.focus].color)}>
        <p class="eyebrow">${FOCUS[h.focus].name} · ${levelName(h.level)}${h.partial ? ' · ended early' : ''}</p>
        <h2>${h.name}</h2>
        <p class="meta">${icon.clock}<span>${started} · ${clock(h.dur)} · ${plural(st.exercises, 'exercise')} · ${plural(st.sets, 'set')}</span></p>
      </section>
      <div class="list">${exerciseRows(h)}</div>
      <button class="link danger" data-action="delete-entry" data-id="${h.id}" data-day="${date}">${icon.trash} Delete this workout</button>`;
    }).join('')}`;
  },
};

// ---- one exercise ------------------------------------------------------------

function openExercise(entry, idx) {
  const x = entry.items[idx], plan = planned(entry, idx), ex = EX[x.ex];
  if (!ex) return;
  const log = exerciseLog(x.ex);
  const total = log.reduce((a, l) => ({ sets: a.sets + l.x.done, secs: a.secs + (l.x.secs || 0) }), { sets: 0, secs: 0 });
  const target = plan.n != null ? `${x.sets > 1 ? `${x.sets} sets × ` : ''}${targetLabel(plan)}` : plural(x.sets, 'set');
  const recent = [...log].reverse().slice(0, 6).map((l) => `
    <div class="${l.entry.id === entry.id && l.idx === idx ? 'now' : ''}">
      <span>${shortDate(l.entry.date)}</span><span>${plural(l.x.done, 'set')}${l.x.secs ? ` · ${clock(l.x.secs)}` : ''}</span>
    </div>`).join('');

  sheet(`<div class="exd" ${exTint(x.ex)}>
    <button class="icon-btn close" data-close aria-label="Close">${icon.x}</button>
    <div class="exd-head">${pic(x.ex)}<div><p class="eyebrow">${CAT_NAME[ex.cat]}</p><h2>${ex.name}</h2><p class="muted small">${ex.muscles}</p></div></div>

    <h3 class="sec">${shortDate(entry.date)} · ${entry.name}</h3>
    <div class="facts">
      <div><small>Planned</small><b>${target}</b></div>
      <div><small>Done</small><b>${x.done ? setsDone(x) : 'Skipped'}</b></div>
      <div><small>Time on this exercise</small><b>${x.secs ? clock(x.secs) : '–'}</b></div>
      <div><small>Part of the workout</small><b>${plan.block || '–'}</b></div>
    </div>

    <h3 class="sec">All time</h3>
    ${log.length ? `<div class="facts">
      <div><small>Days you did it</small><b>${new Set(log.map((l) => l.entry.date)).size}</b></div>
      <div><small>Total sets</small><b>${total.sets}</b></div>
      <div><small>Total time</small><b>${total.secs ? clock(total.secs) : '–'}</b></div>
      <div><small>First time</small><b>${shortDate(log[0].entry.date)}</b></div>
    </div>
    <h3 class="sec">Latest sessions</h3>
    <div class="sess">${recent}</div>` : `<p class="muted">You have not completed a set of this one yet. Next time.</p>`}

    <button class="btn ghost wide" data-howto="${x.ex}">${icon.eye} Watch how it is done</button>
  </div>`);
}

export const actions = {
  range(el) {
    range = el.dataset.range;
    return 'render';
  },
  'ex-detail'(el) {
    const entry = db.history.find((h) => String(h.id) === el.dataset.id);
    if (entry) openExercise(entry, +el.dataset.i);
  },
  async 'delete-entry'(el) {
    if (!(await ask('Delete this workout?', 'It will be removed from your report and calendar.', 'Delete', { danger: true }))) return;
    db.history = db.history.filter((h) => String(h.id) !== el.dataset.id);
    save();
    closeSheets();
    if (db.history.some((h) => h.date === el.dataset.day)) return 'render';
    location.replace('#report');
  },
};
