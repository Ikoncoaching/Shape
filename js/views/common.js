// common.js — pieces shared by several screens.

import { EX } from '../data/exercises.js';
import { CAT_COLOR, CAT_NAME } from '../data/programs.js';
import { figureSVG, mountAnim } from '../figure.js';
import { sheet } from '../ui.js';
import { icon } from '../icons.js';
import { spotifyTarget } from '../device.js';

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

// Opens Spotify (a real link, so iOS treats it as a user tap).
export function musicLink(label = '', cls = 'music-pill') {
  const uri = spotifyTarget().uri, web = uri.startsWith('https:') ? ' target="_blank" rel="noopener"' : '';
  return `<a class="${cls}" href="${uri}"${web} data-action="music" aria-label="Open Spotify">${icon.music}${label ? `<span>${label}</span>` : ''}</a>`;
}
