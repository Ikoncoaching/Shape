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
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 60)} h`;
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// '2026-11-26' → { d: 26, month: 'November', weekday: 'Thursday', … }
export function dateParts(key) {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m, d, month: MONTHS[m - 1], weekday: WEEKDAYS[new Date(y, m - 1, d).getDay()] };
}
// '2026-11-26' → 'Thu 26 Nov'
export const shortDate = (key) => { const p = dateParts(key); return `${p.weekday.slice(0, 3)} ${p.d} ${p.month.slice(0, 3)}`; };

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

// In-app question with one or more answers: options are { key, label, cls }.
// Resolves the key of the button that was tapped, or null when the sheet is
// closed any other way (the `dismiss` button, or a tap outside it).
export function choose(title, text, options, dismiss = 'Cancel') {
  return new Promise((resolve) => {
    let answer = null;
    const close = sheet(
      `<h2>${title}</h2><p class="muted">${text}</p>
       ${options.map((o) => `<button class="btn ${o.cls || 'ghost'} wide" data-answer="${o.key}">${o.label}</button>`).join('')}
       <button class="btn ghost wide" data-close>${dismiss}</button>`,
      { onClose: () => resolve(answer) },
    );
    const wraps = $$('.sheet-wrap');
    $$('[data-answer]', wraps[wraps.length - 1]).forEach((b) => b.addEventListener('click', () => { answer = b.dataset.answer; close(); }));
  });
}

// In-app yes/no question. Resolves true only when the action button is tapped.
export const ask = (title, text, okLabel, { danger = false } = {}) =>
  choose(title, text, [{ key: 'ok', label: okLabel, cls: danger ? 'danger' : 'primary' }]).then((a) => a === 'ok');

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
