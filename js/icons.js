// icons.js — small inline SVG icons (24px grid, drawn with the current text colour).
const I = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const icon = {
  play: I('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),
  pause: I('<path d="M8 5v14M16 5v14"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  list: I('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  music: I('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  left: I('<path d="M15 5l-7 7 7 7"/>'),
  right: I('<path d="M9 5l7 7-7 7"/>'),
  skip: I('<path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>'),
  flame: I('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-1.700.6-2.900 1.500-3.800.3 1.300.9 2.100 1.900 2.400C10.200 9 10.600 6 12 3z"/>'),
  calendar: I('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.500v4M15.5 3.500v4"/>'),
  bolt: I('<path d="M13 3L5 13.500h6L10 21l8.500-11h-6z"/>'),
  grid: I('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>'),
  sliders: I('<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500V12l3 2"/>'),
  eye: I('<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.8"/>'),
  trash: I('<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  repeat: I('<path d="M3.5 4.5V10H9"/><path d="M5 15a8 8 0 1 0 1.8-8.3L3.5 10"/>'),
};
