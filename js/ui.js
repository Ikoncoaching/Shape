// ui.js — small DOM helpers shared by every screen.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENT[c]);

// 75 → "1:15", 3725 → "1:02:05"
export function clock(totalSecs) {
  const s = Math.max(0, Math.floor(totalSecs));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

// 3725 → "1 h 2 min"
export function longTime(totalSecs) {
  const m = Math.round(totalSecs / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

// Bottom sheet. Returns a close() function. `onClose` runs once when it shuts.
export function sheet(html, { onClose, cls = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  document.body.append(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    wrap.classList.remove('open');
    onClose?.();
    setTimeout(() => wrap.remove(), 220);
  };
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap || e.target.closest('[data-close]')) close();
  });
  wrap.close = close;
  return close;
}

// In-app yes/no question. Resolves true only when the action button is tapped.
export function ask(title, text, okLabel, { danger = false } = {}) {
  return new Promise((resolve) => {
    let answer = false;
    const close = sheet(
      `<h2>${title}</h2><p class="muted">${text}</p>
       <button class="btn ${danger ? 'danger' : 'primary'} wide" data-answer>${okLabel}</button>
       <button class="btn ghost wide" data-close>Cancel</button>`,
      { onClose: () => resolve(answer) },
    );
    const wraps = $$('.sheet-wrap');
    $('[data-answer]', wraps[wraps.length - 1]).addEventListener('click', () => { answer = true; close(); });
  });
}

export const closeSheets = () => $$('.sheet-wrap').forEach((w) => w.close());

let toastTimer;
export function toast(msg) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.append(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}
