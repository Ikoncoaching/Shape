// common.js — pieces shared by several screens.

import { EX } from '../data/exercises.js';
import { CAT_COLOR, CAT_NAME } from '../data/programs.js';
import { figureSVG, mountAnim } from '../figure.js';
import { sheet, choose, toast } from '../ui.js';
import { icon } from '../icons.js';
import { spotifyTarget } from '../device.js';
import * as session from '../session.js';

export const tint = (color) => `style="--c:var(--${color})"`;
export const exTint = (exId) => tint(CAT_COLOR[EX[exId]?.cat] || 'lime');

// The static picture of an exercise.
export const pic = (exId, cls = '') => `<span class="pic ${cls}" ${exTint(exId)}>${EX[exId] ? figureSVG(EX[exId].anim) : ''}</span>`;

// A tappable list row: picture, name, a line of detail. Opens the how-to view.
export function exRow(exId, sub, { note = '', right = '' } = {}) {
  return `<button class="ex-row" data-howto="${exId}" data-note="${note}">
    ${pic(exId, 'sm')}
    <span class="ex-txt"><b>${EX[exId].name}</b><small>${sub}</small></span>
    ${right || `<span class="chev">${icon.right}</span>`}
  </button>`;
}

// The extra view with the looping animation and step-by-step instructions.
export function openHowTo(exId, note = '') {
  const ex = EX[exId];
  let stop = () => {};
  sheet(
    `<div class="howto" ${exTint(exId)}>
      <button class="icon-btn close" data-close aria-label="Close">${icon.x}</button>
      <div class="stage" id="howto-stage"></div>
      <p class="eyebrow">${CAT_NAME[ex.cat]}${ex.type === 'hold' ? ' · Hold' : ''}</p>
      <h2>${ex.name}</h2>
      <p class="muted">${ex.muscles}</p>
      ${note ? `<p class="target">${note}</p>` : ''}
      <ol class="steps">${ex.cues.map((c) => `<li>${c}</li>`).join('')}</ol>
      <p class="tipbox"><b>Coach tip</b>${ex.tip}</p>
      <button class="btn ghost wide" data-close>Got it</button>
    </div>`,
    { onClose: () => stop() },
  );
  stop = mountAnim(document.getElementById('howto-stage'), ex.anim);
}

// Stopping a workout before the end always goes through this one question.
// `intent` is what was tapped: 'cancel' (the ✕ on the workout screen) or 'end'
// (the card on the Train tab). Cancelling saves nothing; saving is only offered
// when there is something to save. Resolves 'cancel' or 'save' once that has
// been done, or null when the workout carries on.
export async function stopWorkout(intent = 'cancel') {
  if (!session.S()) return null;
  const n = session.unsavedSets(), again = session.goingAgain();
  const title = again ? 'Cancel going again?' : 'Cancel this workout?';
  const cancel = { key: 'cancel', label: again ? 'Cancel going again' : 'Cancel workout', cls: 'danger' };
  const save = { key: 'save', label: 'Finish now and save', cls: intent === 'end' ? 'primary' : 'ghost' };
  const done = `You have done ${n} ${again ? 'more ' : ''}set${n === 1 ? '' : 's'} ${again ? 'since you came back' : 'so far'}.`;
  const kept = again ? ' The workout you finished earlier stays saved either way.' : '';
  let choice;
  if (!n) choice = await choose(title, again ? 'The workout you finished earlier stays saved, just as it was.' : 'No sets are logged yet. You can start it again whenever you like.', [cancel], 'Keep going');
  else if (intent === 'end') choice = await choose('End this workout?', `${done} Finish now to save that work to your history, or cancel to leave it out.${kept}`, [save, cancel], 'Keep going');
  else choice = await choose(title, `${done} Cancelling does not save that work. To keep it, finish now instead.${kept}`, [cancel, save], 'Keep going');
  if (!choice || !session.S()) return null;
  if (choice === 'save') session.finish(true);
  else {
    session.discard();
    toast(again ? 'Cancelled. Your finished workout is still saved.' : 'Workout cancelled.');
  }
  return choice;
}

// Opens Spotify (a real link, so iOS treats it as a user tap).
export function musicLink(label = '', cls = 'music-pill') {
  const uri = spotifyTarget().uri, web = uri.startsWith('https:') ? ' target="_blank" rel="noopener"' : '';
  return `<a class="${cls}" href="${uri}"${web} data-action="music" aria-label="Open Spotify">${icon.music}${label ? `<span>${label}</span>` : ''}</a>`;
}
