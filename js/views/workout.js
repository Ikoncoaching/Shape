// workout.js — preview of one workout before you start it.

import { db } from '../store.js';
import { WORKOUTS, FOCUS, LEVELS, targetLabel } from '../data/programs.js';
import { icon } from '../icons.js';
import { exRow, tint, musicLink } from './common.js';
import { EX } from '../data/exercises.js';
import * as session from '../session.js';
import { unlockSound } from '../device.js';
import { ask } from '../ui.js';

const GEAR = { chair: 'a sturdy chair', wall: 'a wall', post: 'a door frame' };
function gear(w) {
  const kinds = new Set(w.items.flatMap((it) => (EX[it.ex].anim.props || []).map((p) => p[0])));
  const list = Object.keys(GEAR).filter((k) => kinds.has(k)).map((k) => GEAR[k]);
  return list.length ? `You will need ${list.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : 'No equipment needed, just some floor space.';
}

export const itemLabel = (it) => (it.sets > 1 ? `${it.sets} sets × ${targetLabel(it)}` : targetLabel(it));

export function render({ id }) {
  const w = WORKOUTS[id];
  if (!w) return '<p class="muted pad">That workout does not exist.</p>';
  const f = FOCUS[w.focus], sets = w.items.reduce((a, it) => a + it.sets, 0);
  const blocks = [];
  for (const it of w.items) {
    if (!blocks.length || blocks[blocks.length - 1].title !== it.block) blocks.push({ title: it.block, items: [] });
    blocks[blocks.length - 1].items.push(it);
  }
  const resuming = db.session?.workoutId === id;
  return `
  <header class="top"><button class="icon-btn" data-nav="#train" aria-label="Back">${icon.left}</button><span class="muted">${LEVELS.find((l) => l.id === w.level).name}</span>${musicLink()}</header>
  <section class="w-head" ${tint(f.color)}>
    <p class="eyebrow">${f.name}</p>
    <h1>${w.name}</h1>
    <p class="muted">${f.areas}</p>
    <p class="meta">${icon.clock} About ${w.mins} min · ${w.items.length} exercises · ${sets} sets</p>
  </section>
  <p class="hint">${gear(w)} Tap any exercise to watch how it is done.</p>
  ${blocks.map((b) => `<h3 class="sec">${b.title}</h3><div class="list">${b.items.map((it) => exRow(it.ex, itemLabel(it), { note: itemLabel(it) })).join('')}</div>`).join('')}
  <div class="cta-space"></div>
  <div class="sticky-cta" ${tint(f.color)}>
    <button class="btn primary wide" data-action="start-workout" data-id="${id}">${icon.play} ${resuming ? 'Resume workout' : 'Start workout'}</button>
  </div>`;
}

export const actions = {
  async 'start-workout'(el) {
    const id = el.dataset.id;
    if (db.session && db.session.workoutId !== id) {
      if (!(await ask('Switch workouts?', 'You have another workout in progress. What you did there will be saved to your history.', 'Save it and start this one'))) return;
      session.finish(true);
    }
    unlockSound();
    if (db.session?.workoutId !== id) session.start(id);
    location.hash = '#play';
  },
};
