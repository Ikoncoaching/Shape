// player.js — the screen you look at while training.
// Shows the workout clock, the clock for the current exercise, rest and hold
// countdowns, the picture of the move, and the checklist of what is done.

import * as session from '../session.js';
import { S, workout, item } from '../session.js';
import { EX } from '../data/exercises.js';
import { FOCUS, targetLabel } from '../data/programs.js';
import { icon } from '../icons.js';
import { clock, sheet, closeSheets, toast, $ } from '../ui.js';
import { pic, tint, exTint, musicLink, openHowTo, stopWorkout } from './common.js';
import { keepAwake } from '../device.js';
import { setSummary } from './done.js';

const R = 52, CIRC = 2 * Math.PI * R;

const setLine = (it, set) => (it.sets > 1 ? `Set ${set} of ${it.sets} · ` : '') + targetLabel(it);

// The big buttons: Pause always comes first, in the same place in every phase.
function buttons(s, cur) {
  let main;
  if (s.phase === 'rest') main = `<button class="btn ghost big tight" data-action="add-rest">+15 sec</button><button class="btn primary big grow" data-action="skip-phase">Skip rest</button>`;
  else if (s.phase === 'ready' || s.phase === 'switch') main = `<button class="btn primary big grow" data-action="skip-phase">${icon.play} Start now</button>`;
  else if (cur.timed) main = `<button class="btn ghost big grow" data-action="done">${icon.check} Finish set early</button>`;
  else main = `<button class="btn primary big grow" data-action="done">${icon.check} Done${cur.sets > 1 ? ` · set ${s.set}` : ''}</button>`;
  return `<div class="p-main"><button class="btn ghost big round" data-action="pause" aria-label="Pause">${icon.pause}</button>${main}</div>`;
}

export function render() {
  const s = S();
  if (!s) return `<div class="empty"><h2>No workout in progress</h2><p class="muted">Pick one from the Train tab to get moving.</p><button class="btn primary" data-nav="#train">Choose a workout</button></div>`;
  const w = workout(), cur = item(), resting = s.phase === 'rest';
  const shown = resting ? s.next : s.i; // while resting, preview what is coming
  const it = item(shown), ex = EX[it.ex];
  const set = resting && s.next !== s.i ? session.firstSet(shown) : s.set;
  const again = s.done[shown] >= set; // this set goes beyond what is already logged as planned work
  const label = { ready: 'Get ready', switch: 'Switch sides', rest: 'Rest', work: cur.timed ? (EX[cur.ex].type === 'hold' ? 'Hold' : 'Go') : 'This exercise' }[s.phase];
  const eyebrow = (resting ? (s.next !== s.i ? 'Up next' : 'Next set') : `${it.block} · ${shown + 1} of ${w.items.length}`) + (again ? ' · Repeat' : '');
  const side = cur.timed && cur.sides === 2 && !resting ? ` · ${s.side === 1 ? 'first side' : 'second side'}` : '';
  const showExClock = s.phaseLen > 0 && !(resting && s.next !== s.i);
  const segs = w.items.map((x, i) => `<i class="${i === shown ? 'cur' : ''} ${s.skipped[i] ? 'skip' : ''}" style="--p:${Math.min(1, s.done[i] / x.sets)}"></i>`).join('');

  return `
  <div class="player is-${s.phase} ${s.pausedAt ? 'is-paused' : ''}" ${tint(FOCUS[w.focus].color)}>
    <header class="p-top">
      <div class="row"><button class="icon-btn" data-action="cancel" aria-label="Cancel workout">${icon.x}</button></div>
      <div class="p-clock"><small>Workout</small><b id="t-total">${clock(session.elapsed())}</b></div>
      <div class="row">${musicLink('', 'icon-btn music')}<button class="icon-btn" data-action="list" aria-label="Workout checklist">${icon.list}</button></div>
    </header>
    <div class="segs" aria-hidden="true">${segs}</div>

    <button class="p-pic" data-action="how" ${exTint(it.ex)} aria-label="Watch how to do ${ex.name}">
      ${pic(it.ex, 'big')}
      <span class="watch">${icon.eye} Watch how</span>
    </button>

    <div class="p-title">
      <p class="eyebrow">${eyebrow}</p>
      <h1>${ex.name}</h1>
      <p class="p-set">${setLine(it, set)}${side}</p>
    </div>

    <div class="dial ${s.phaseLen > 0 ? 'count' : 'up'}">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle class="track" cx="60" cy="60" r="${R}"/>
        <circle class="arc" id="dial-arc" cx="60" cy="60" r="${R}" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 60 60)"/>
      </svg>
      <div class="dial-in">
        <small>${label}</small>
        <b id="dial-num">0:00</b>
        ${showExClock ? `<small class="sub">Exercise <span id="t-ex">0:00</span></small>` : ''}
      </div>
    </div>

    <p class="coach" aria-live="polite">${s.msg}${resting && s.tip ? `<small>${s.tip}</small>` : ''}</p>

    <div class="p-actions">
      ${buttons(s, cur)}
      <div class="transport">
        <button class="link" data-action="prev-ex" ${shown === 0 ? 'disabled' : ''}>${icon.left} Previous</button>
        <button class="link" data-action="repeat-ex">${icon.repeat} Repeat</button>
        <button class="link" data-action="skip-ex">Skip ${icon.right}</button>
      </div>
    </div>

    ${s.pausedAt ? `<div class="pause-veil">
      <div class="pause-box">
        <p class="eyebrow">Paused</p>
        <h2>Take the time you need.</h2>
        <p class="muted">Both timers are stopped at ${clock(session.elapsed())}.</p>
        <button class="btn primary big wide" data-action="resume">${icon.play} Resume</button>
        <button class="btn ghost wide" data-action="end">Finish now and save</button>
        <button class="link danger" data-action="cancel">Cancel workout</button>
      </div>
    </div>` : ''}
  </div>`;
}

function update() {
  session.tick();
  const s = S();
  if (!s) return;
  const total = $('#t-total'), num = $('#dial-num'), arc = $('#dial-arc'), exEl = $('#t-ex');
  if (!num) return;
  total.textContent = clock(session.elapsed());
  const exSecs = session.exElapsed();
  if (s.phaseLen > 0) {
    const left = session.phaseLeft(), shownLeft = Math.ceil(left - 0.05);
    num.textContent = shownLeft >= 60 ? clock(shownLeft) : String(Math.max(0, shownLeft));
    arc.style.strokeDashoffset = (CIRC * (1 - left / s.phaseLen)).toFixed(1);
  } else {
    num.textContent = clock(exSecs);
    arc.style.strokeDashoffset = (CIRC * (1 - (exSecs % 60) / 60)).toFixed(1);
  }
  if (exEl) exEl.textContent = clock(exSecs);
}

function checklist() {
  const s = S(), w = workout();
  let block = '';
  const rows = w.items.map((it, i) => {
    const head = it.block !== block ? `<h3 class="sec">${(block = it.block)}</h3>` : '';
    const done = s.done[i] >= it.sets, secs = session.exElapsed(i);
    const state = done ? `<span class="badge done">${icon.check}</span>` : s.skipped[i] ? '<span class="badge skip">Skipped</span>' : i === s.i ? '<span class="badge next">Now</span>' : `<span class="muted">${s.done[i]}/${it.sets}</span>`;
    return `${head}<button class="ex-row ${done ? 'is-done' : ''} ${i === s.i ? 'is-cur' : ''}" data-action="jump" data-i="${i}">
      ${pic(it.ex, 'sm')}
      <span class="ex-txt"><b>${EX[it.ex].name}</b><small>${it.sets > 1 ? `${it.sets} sets × ` : ''}${targetLabel(it)}${s.done[i] > it.sets ? ` · +${s.done[i] - it.sets} extra` : ''}${secs >= 1 ? ` · ${clock(secs)}` : ''}</small></span>
      ${state}
    </button>`;
  }).join('');
  const p = session.progress();
  sheet(`<div class="checklist"><div class="row between"><h2>Checklist</h2><button class="icon-btn" data-close aria-label="Close">${icon.x}</button></div>
    <p class="muted">${p.done} of ${p.total} sets done · tap an exercise to jump to it</p>${rows}</div>`);
}

export function mount(root) {
  keepAwake(true);
  const draw = (pop) => {
    root.innerHTML = render();
    update();
    if (pop) $('.dial', root)?.classList.add('pop');
  };
  const unsub = session.subscribe((ev, entry) => {
    if (ev === 'finish') {
      closeSheets();
      if (entry) { setSummary(entry); location.replace('#done'); }
      else { toast('Workout closed. Nothing was logged.'); location.replace('#train'); }
      return;
    }
    if (ev === 'discard') { closeSheets(); location.replace('#train'); return; }
    draw(ev === 'set-done' || ev === 'go' || ev === 'rest-over');
  });
  const timer = setInterval(update, 200);
  update();
  return () => { clearInterval(timer); unsub(); keepAwake(false); };
}

export const actions = {
  done: () => session.completeSet(),
  'skip-phase': () => session.skipPhase(),
  'add-rest': () => session.addRest(15),
  'skip-ex': () => session.skipExercise(),
  'prev-ex': () => session.previous(),
  'repeat-ex': () => session.repeat(),
  pause: () => session.pause(),
  resume: () => session.resume(),
  end: () => session.finish(true),
  // Both timers wait while you decide, and carry on if you keep going.
  async cancel() {
    if (!S()) return;
    const running = !S().pausedAt;
    if (running) session.pause();
    if (!(await stopWorkout('cancel')) && running && S()) session.resume();
  },
  list: () => checklist(),
  jump: (el) => { closeSheets(); session.jumpTo(+el.dataset.i); },
  how: () => { const s = S(), it = item(s.phase === 'rest' ? s.next : s.i); openHowTo(it.ex, setLine(it, s.set)); },
};
