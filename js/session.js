// session.js — the workout-in-progress state machine.
//
// All times are stored as wall-clock timestamps, so both timers stay correct
// when the phone locks or you switch to Spotify, and the whole session is saved
// after every change so a workout survives the app being closed.
//
// Phases: 'ready'  short lead-in before a timed hold
//         'work'   doing a set (timed sets count down, rep sets wait for a tap)
//         'switch' changing sides in the middle of a timed set
//         'rest'   resting before the next set or the next exercise

import { db, save, dayKey } from './store.js';
import { WORKOUTS } from './data/programs.js';
import { EX } from './data/exercises.js';
import { coach } from './coach.js';
import { beep } from './device.js';

const READY = 5, SWITCH = 5;

const listeners = new Set();
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
function emit(ev, payload) {
  save();
  listeners.forEach((fn) => fn(ev, payload));
}

export const S = () => db.session;
export const workout = () => WORKOUTS[db.session.workoutId];
export const item = (i = db.session.i) => workout().items[i];

// ---- readouts ---------------------------------------------------------------

export const elapsed = () => { const s = S(); return ((s.pausedAt ?? Date.now()) - s.startedAt - s.pausedMs) / 1000; };
export const exElapsed = (i = S().i) => { const s = S(); return (s.times[i] + (i === s.i && s.anchor != null ? Date.now() - s.anchor : 0)) / 1000; };
export const phaseLeft = () => { const s = S(); return s.phaseEnds ? Math.max(0, (s.phaseEnds - Date.now()) / 1000) : s.left != null ? s.left / 1000 : 0; };
export function progress() {
  const s = S(), items = workout().items;
  return { done: items.reduce((a, it, i) => a + Math.min(s.done[i], it.sets), 0), total: items.reduce((a, it) => a + it.sets, 0) };
}
// The saved record this session was reopened from (see reopen), if it is still there.
const reopenedFrom = () => { const s = S(); return s.reopened ? db.history.find((h) => h.id === s.startedAt) : undefined; };
export const goingAgain = () => !!reopenedFrom();
// Sets done in this session that are not in the history yet: what cancelling
// would lose. When going again, only the sets added since then count.
export function unsavedSets() {
  const s = S(), saved = reopenedFrom();
  return s.done.reduce((a, n, i) => a + n - (saved?.items[i]?.done ?? 0), 0);
}

// ---- internals --------------------------------------------------------------

function setPhase(name, secs) {
  const s = S();
  s.phase = name;
  s.phaseLen = secs;
  s.phaseEnds = secs ? Date.now() + secs * 1000 : null;
}

// Bank the time spent on the current exercise.
function flush(t = Date.now()) {
  const s = S();
  if (s.anchor != null) s.times[s.i] += t - s.anchor;
  s.anchor = s.pausedAt ? null : t;
}

// The set an exercise opens on: carry on where you left off, or start from
// the top when it is already complete (which makes it a repeat).
export const firstSet = (i) => (S().done[i] < item(i).sets ? S().done[i] + 1 : 1);

function enter(i, { leadIn = true, restart = false } = {}) {
  const s = S();
  flush();
  s.i = i;
  s.next = i;
  s.side = 1;
  s.skipped[i] = false;
  const it = item(i);
  s.set = restart ? 1 : firstSet(i);
  if (it.timed) setPhase(leadIn ? 'ready' : 'work', leadIn ? READY : it.n);
  else setPhase('work', 0);
}

function nextIndex(i) {
  const s = S(), items = workout().items;
  for (let j = i + 1; j < items.length; j++) if (s.done[j] < items[j].sets) return j;
  return null;
}

// After a rest: on to the next set, or the next exercise.
function advance() {
  const s = S();
  if (s.next !== s.i) enter(s.next, { leadIn: false });
  else setPhase('work', item().timed ? item().n : 0);
}

// ---- actions ----------------------------------------------------------------

export function start(workoutId) {
  const w = WORKOUTS[workoutId], t = Date.now();
  db.session = {
    workoutId, startedAt: t, pausedAt: null, pausedMs: 0,
    i: 0, next: 0, set: 1, side: 1, phase: 'work', phaseLen: 0, phaseEnds: null, left: null,
    done: w.items.map(() => 0), skipped: w.items.map(() => false), times: w.items.map(() => 0),
    anchor: t, msg: coach.start(), tip: '',
  };
  enter(0);
  emit('start');
}

export function completeSet() {
  const s = S(), it = item();
  if (s.pausedAt || s.phase === 'rest') return;
  if (it.timed && it.sides === 2 && s.side === 1) {
    s.side = 2;
    s.msg = 'Halfway. Switch sides.';
    setPhase('switch', SWITCH);
    return emit('switch');
  }
  s.done[s.i] += 1; // sets done on a repeat count as extra work
  s.side = 1;
  if (s.set < it.sets) {
    s.set++;
    s.next = s.i;
    s.msg = s.set === it.sets ? coach.lastSet() : coach.setDone();
  } else {
    const n = nextIndex(s.i);
    if (n == null) return finish();
    s.next = n;
    const items = workout().items, k = items.filter((x, j) => s.done[j] >= x.sets).length;
    s.msg = s.done[s.i] > it.sets ? coach.bonus() : k === Math.ceil(items.length / 2) ? coach.half() : k === items.length - 2 ? coach.nearEnd() : coach.exDone(EX[it.ex].name);
  }
  s.tip = coach.rest();
  if (it.rest > 0) setPhase('rest', it.rest); else advance();
  emit('set-done');
}

// Called a few times a second while the player is on screen.
export function tick() {
  const s = S();
  if (!s || s.pausedAt || !s.phaseEnds || Date.now() < s.phaseEnds) return;
  if (s.phase === 'ready' || s.phase === 'switch') {
    s.msg = coach.hold();
    setPhase('work', item().n);
    beep();
    emit('go');
  } else if (s.phase === 'work') {
    beep([1320, 880]);
    completeSet();
  } else if (s.phase === 'rest') {
    beep();
    advance();
    emit('rest-over');
  }
}

// Skip the rest / lead-in that is currently counting down.
export function skipPhase() {
  const s = S();
  if (s.pausedAt) return;
  if (s.phase === 'rest') { advance(); emit('rest-over'); }
  else if (s.phase === 'ready' || s.phase === 'switch') { setPhase('work', item().n); emit('go'); }
}

export function addRest(secs = 15) {
  const s = S();
  if (s.phase !== 'rest' || !s.phaseEnds) return;
  s.phaseEnds += secs * 1000;
  s.phaseLen += secs;
  emit('rest-more');
}

export function skipExercise() {
  const s = S();
  if (s.pausedAt) resume();
  const from = s.phase === 'rest' ? s.next : s.i;
  if (s.done[from] < item(from).sets) s.skipped[from] = true;
  const n = nextIndex(from);
  if (n == null) return finish();
  s.msg = 'Skipped. No stress, on to the next one.';
  enter(n);
  emit('skip');
}

export function jumpTo(i) {
  const s = S();
  if (s.pausedAt) resume();
  s.msg = `${EX[item(i).ex].name}. Let's go.`;
  enter(i);
  emit('jump');
}

// Go to the exercise before the one on screen.
export function previous() {
  const s = S();
  if (s.pausedAt) resume();
  const shown = s.phase === 'rest' ? s.next : s.i;
  if (shown <= 0) return;
  s.msg = `Back to ${EX[item(shown - 1).ex].name}. Take your time.`;
  enter(shown - 1);
  emit('jump');
}

// Start the current exercise (or the one just finished) again from set 1.
export function repeat() {
  const s = S();
  if (s.pausedAt) resume();
  s.msg = coach.again();
  enter(s.i, { restart: true });
  emit('jump');
}

export function pause() {
  const s = S();
  if (s.pausedAt) return;
  const t = Date.now();
  flush(t);
  s.anchor = null;
  s.pausedAt = t;
  s.left = s.phaseEnds ? s.phaseEnds - t : null;
  s.phaseEnds = null;
  emit('pause');
}

export function resume() {
  const s = S();
  if (!s.pausedAt) return;
  const t = Date.now();
  s.pausedMs += t - s.pausedAt;
  s.pausedAt = null;
  s.anchor = t;
  if (s.left != null) s.phaseEnds = t + s.left;
  s.left = null;
  emit('resume');
}

// Close the session and write it to the history. `early` means the user chose
// to stop before the end. Returns nothing; listeners get ('finish', entry).
export function finish(early = false) {
  const s = S(), w = workout(), t = Date.now();
  flush(t);
  const dur = Math.round(((s.pausedAt ?? t) - s.startedAt - s.pausedMs) / 1000);
  const items = w.items.map((it, i) => ({ ex: it.ex, block: it.block, sets: it.sets, n: it.n, timed: it.timed, sides: it.sides, done: s.done[i], secs: Math.round(s.times[i] / 1000) }));
  const entry = {
    id: s.startedAt, date: dayKey(new Date(s.startedAt)), dur,
    workoutId: w.id, level: w.level, name: w.name, focus: w.focus,
    partial: early && items.some((x) => x.done < x.sets), items,
  };
  if (s.reopened) entry.reopened = s.reopened;
  const didSomething = items.some((x) => x.done > 0);
  db.session = null;
  if (didSomething) {
    // A reopened workout replaces its earlier record instead of adding a second one.
    const at = db.history.findIndex((h) => h.id === entry.id);
    if (at >= 0) db.history[at] = entry; else db.history.push(entry);
  }
  emit('finish', didSomething ? entry : null);
}

// A saved workout can be reopened on the day it was done, as long as it still
// matches the programme it came from.
export function canReopen(entry) {
  const w = WORKOUTS[entry.workoutId];
  return !!w && entry.date === dayKey() && entry.items.length === w.items.length && entry.items.every((x, i) => x.ex === w.items[i].ex);
}

// Reopen a saved workout at exercise i, to do more of it. The workout clock
// carries on from where it stopped, and its record stays in the history until
// the reopened session is finished (so discarding loses nothing).
export function reopen(entry, i) {
  const w = WORKOUTS[entry.workoutId], t = Date.now();
  db.session = {
    workoutId: w.id, startedAt: entry.id, pausedAt: null, pausedMs: t - entry.id - entry.dur * 1000,
    i, next: i, set: 1, side: 1, phase: 'work', phaseLen: 0, phaseEnds: null, left: null,
    done: entry.items.map((x) => x.done), skipped: w.items.map(() => false), times: entry.items.map((x) => (x.secs || 0) * 1000),
    anchor: t, msg: coach.again(), tip: '', reopened: (entry.reopened || 0) + 1,
  };
  enter(i);
  emit('start');
}

// Cancel the workout: close the session without writing anything to the history.
export function discard() {
  db.session = null;
  emit('discard');
}
