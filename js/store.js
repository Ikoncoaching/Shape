// store.js — everything the app remembers lives in localStorage on the phone.

import { PROGRAMS, WORKOUTS } from './data/programs.js';

const KEY = 'shape.v1';

const defaults = () => ({
  level: 'beginner',
  goal: 3,          // workouts per week
  name: '',
  spotify: '',      // playlist / album link to open
  beep: false,      // play a tone when rest ends
  awake: true,      // keep the screen on during workouts
  history: [],      // finished workouts, newest last
  session: null,    // workout in progress (survives the app being closed)
});

let data = defaults();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) data = { ...defaults(), ...JSON.parse(raw) };
} catch { /* private mode or corrupted data: start fresh */ }

export const db = data;

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
}

export function replaceAll(next) {
  for (const k of Object.keys(data)) delete data[k];
  Object.assign(data, defaults(), next);
  save();
}

export const reset = () => replaceAll({});

// ---- dates ----------------------------------------------------------------

const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

// Monday of the week containing d.
export function weekStart(d = new Date()) {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// ---- stats ----------------------------------------------------------------

export const byDay = () => {
  const map = {};
  for (const h of data.history) (map[h.date] ||= []).push(h);
  return map;
};

export function weekCount(ref = new Date()) {
  const a = dayKey(weekStart(ref)), b = dayKey(addDays(weekStart(ref), 6));
  return data.history.filter((h) => h.date >= a && h.date <= b).length;
}

// Consecutive weeks that reached the weekly goal. The current week counts once
// the goal is met, and never breaks the streak while it is still in progress.
export function weekStreak() {
  let n = 0, w = weekStart();
  if (weekCount(w) >= data.goal) n++;
  for (;;) {
    w = addDays(w, -7);
    if (weekCount(w) >= data.goal) n++; else break;
  }
  return n;
}

export function totals() {
  const days = new Set(data.history.map((h) => h.date));
  return { workouts: data.history.length, days: days.size, secs: data.history.reduce((s, h) => s + h.dur, 0) };
}

export const lastWorkout = () => data.history[data.history.length - 1] || null;

export function daysSinceLast() {
  const l = lastWorkout();
  return l ? Math.round((parseDay(dayKey()) - parseDay(l.date)) / 864e5) : null;
}

// Which workouts of this level's rotation were done this week, and which is next.
export function rotation(level = data.level) {
  const list = PROGRAMS[level];
  const a = dayKey(weekStart());
  const doneThisWeek = new Set(data.history.filter((h) => h.date >= a && h.level === level).map((h) => h.workoutId));
  const last = [...data.history].reverse().find((h) => h.level === level && !h.partial);
  const i = last ? list.findIndex((w) => w.id === last.workoutId) : -1;
  return { list, doneThisWeek, next: list[(i + 1) % list.length] };
}

// What one exercise in a saved workout was meant to be (reps or seconds, sides,
// which block). Newer records carry it; older ones fall back to the programme.
export function planned(entry, idx) {
  const x = entry.items[idx];
  if (x.n != null) return x;
  const it = WORKOUTS[entry.workoutId]?.items[idx];
  return it && it.ex === x.ex ? { ...x, block: it.block, n: it.n, timed: it.timed, sides: it.sides } : x;
}

// Every time an exercise was actually done, oldest first.
export function exerciseLog(exId) {
  const out = [];
  for (const entry of data.history) {
    entry.items.forEach((x, idx) => { if (x.ex === exId && x.done > 0) out.push({ entry, idx, x }); });
  }
  return out;
}

// Focus areas (push / legs / pull / full) trained this week, across all levels.
export function coverage() {
  const a = dayKey(weekStart());
  return new Set(data.history.filter((h) => h.date >= a).map((h) => h.focus));
}
