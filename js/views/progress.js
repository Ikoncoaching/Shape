// progress.js — calendar of workout days, totals, and the workout history.

import { db, save, byDay, dayKey, totals, weekStreak, weekCount } from '../store.js';
import { FOCUS, LEVELS } from '../data/programs.js';
import { icon } from '../icons.js';
import { clock, longTime, sheet, closeSheets, ask } from '../ui.js';
import { tint } from './common.js';
import { entryRows, entryStats } from './done.js';

let month = null; // first day of the month on show

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const niceDate = (k) => { const [y, m, d] = k.split('-').map(Number), dt = new Date(y, m - 1, d); return `${DAYS[dt.getDay()]} ${d} ${MONTHS[m - 1].slice(0, 3)}`; };

function calendar() {
  const days = byDay(), today = dayKey(), now = new Date();
  month ||= new Date(now.getFullYear(), now.getMonth(), 1);
  const y = month.getFullYear(), m = month.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, count = new Date(y, m + 1, 0).getDate();
  let cells = '', hits = 0;
  for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= count; d++) {
    const k = dayKey(new Date(y, m, d)), list = days[k];
    if (list) hits++;
    cells += list
      ? `<button class="cd done ${k === today ? 'today' : ''}" ${tint(FOCUS[list[list.length - 1].focus].color)} data-action="day" data-day="${k}" aria-label="${niceDate(k)}: ${list.length} workout${list.length > 1 ? 's' : ''}">${d}${list.length > 1 ? `<em>${list.length}</em>` : ''}</button>`
      : `<span class="cd ${k === today ? 'today' : ''}">${d}</span>`;
  }
  const isNow = y === now.getFullYear() && m === now.getMonth();
  return `<section class="card cal">
    <div class="row between">
      <button class="icon-btn" data-action="cal" data-step="-1" aria-label="Previous month">${icon.left}</button>
      <b>${MONTHS[m]} ${y}</b>
      <button class="icon-btn" data-action="cal" data-step="1" aria-label="Next month" ${isNow ? 'disabled' : ''}>${icon.right}</button>
    </div>
    <div class="cal-grid head">${[...'MTWTFSS'].map((c) => `<small>${c}</small>`).join('')}</div>
    <div class="cal-grid">${cells}</div>
    <p class="muted small center">${hits ? `${hits} workout day${hits > 1 ? 's' : ''} in ${MONTHS[m]}` : `No workouts logged in ${MONTHS[m]}`}</p>
    <div class="legend">${Object.values(FOCUS).map((f) => `<span ${tint(f.color)}><i></i>${f.name}</span>`).join('')}</div>
  </section>`;
}

function historyRow(h) {
  const f = FOCUS[h.focus], st = entryStats(h);
  return `<button class="ex-row tall" ${tint(f.color)} data-action="entry" data-id="${h.id}">
    <span class="dot"></span>
    <span class="ex-txt"><small class="c">${niceDate(h.date)} · ${LEVELS.find((l) => l.id === h.level)?.name ?? ''}</small><b>${h.name}</b>
      <small>${clock(h.dur)} · ${st.exercises} exercises · ${st.sets} sets${h.partial ? ' · ended early' : ''}</small></span>
    <span class="chev">${icon.right}</span>
  </button>`;
}

function openEntries(list) {
  sheet(list.map((h) => `<div class="entry" ${tint(FOCUS[h.focus].color)}>
      <p class="eyebrow">${niceDate(h.date)} · ${clock(h.dur)}</p>
      <h2>${h.name}</h2>
      <div class="list">${entryRows(h)}</div>
      <button class="link danger" data-action="delete-entry" data-id="${h.id}">${icon.trash} Delete this workout</button>
    </div>`).join('') + `<button class="btn ghost wide" data-close>Close</button>`);
}

export function render() {
  const t = totals(), streak = weekStreak(), wk = weekCount();
  const history = [...db.history].reverse();
  return `
  <header class="top"><h1 class="title">Progress</h1></header>
  <div class="tiles">
    <div class="tile" ${tint('lime')}><b>${t.workouts}</b><small>Workouts</small></div>
    <div class="tile" ${tint('cyan')}><b>${wk}<span>/${db.goal}</span></b><small>This week</small></div>
    <div class="tile" ${tint('orange')}><b>${streak}</b><small>Week streak</small></div>
    <div class="tile" ${tint('violet')}><b>${t.secs ? longTime(t.secs) : '0 min'}</b><small>Time trained</small></div>
  </div>
  ${calendar()}
  <h3 class="sec">History</h3>
  ${history.length ? `<div class="list">${history.slice(0, 60).map(historyRow).join('')}</div>` : `<p class="muted pad-y">No workouts yet. Finish your first one and it will show up here, along with every exercise you did.</p>`}`;
}

export const actions = {
  cal(el) {
    month = new Date(month.getFullYear(), month.getMonth() + +el.dataset.step, 1);
    return 'render';
  },
  day(el) { openEntries(byDay()[el.dataset.day] || []); },
  entry(el) { openEntries(db.history.filter((h) => String(h.id) === el.dataset.id)); },
  async 'delete-entry'(el) {
    if (!(await ask('Delete this workout?', 'It will be removed from your history and calendar.', 'Delete', { danger: true }))) return;
    db.history = db.history.filter((h) => String(h.id) !== el.dataset.id);
    save();
    closeSheets();
    return 'render';
  },
};
