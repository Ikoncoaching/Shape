// library.js — the Moves tab: every exercise, grouped, each with its how-to view.

import { EXERCISES } from '../data/exercises.js';
import { CAT_NAME, CAT_COLOR } from '../data/programs.js';
import { exRow, tint } from './common.js';

export function render() {
  const groups = Object.keys(CAT_NAME).map((cat) => {
    const list = EXERCISES.filter((e) => e.cat === cat);
    return `<h3 class="sec" ${tint(CAT_COLOR[cat])}><span class="c">${CAT_NAME[cat]}</span> <small class="muted">${list.length}</small></h3>
      <div class="list">${list.map((e) => exRow(e.id, e.muscles)).join('')}</div>`;
  }).join('');
  return `
  <header class="top"><h1 class="title">Moves</h1></header>
  <p class="muted">All ${EXERCISES.length} exercises in the app. Tap one to watch the movement and read the coaching points.</p>
  ${groups}`;
}
