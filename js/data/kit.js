// kit.js — helpers for authoring poses (see ../figure.js for the pose format).
export const FLOOR = 172; // ankle / palm height when resting on the ground
export const TOES = 166;  // ankle height when up on the toes

const deg = (ux, uy) => (Math.atan2(ux, -uy) * 180) / Math.PI;

// Straight body from ankles to shoulders (a plank line), head to the right.
export function line(ax, ay, sy, rest) {
  const len = 112, dy = ay - sy, dx = Math.sqrt(len * len - dy * dy), ux = dx / len, uy = -dy / len;
  return { h: [ax + 66 * ux, ay + 66 * uy], a: deg(ux, uy), F: [ax, ay], ...rest };
}

// Straight body from knees to shoulders (a kneeling plank), head to the right.
export function kline(kx, ky, sy, rest) {
  const len = 79, dy = ky - sy, dx = Math.sqrt(len * len - dy * dy), ux = dx / len, uy = -dy / len;
  return { h: [kx + 33 * ux, ky + 33 * uy], a: deg(ux, uy), ...rest };
}

// Standing tall, facing right, arms relaxed.
export const stand = (x = 120, rest) => ({ h: [x, 106], a: 0, H: [x + 2, 106], F: [x, FLOOR], ...rest });

// Two-frame "breathing" loop for isometric holds.
export const hold = (p, dy = 1.6) => [p, { ...p, h: [p.h[0], p.h[1] + dy] }];

// Straight body tilted from the ankles (0 = upright, negative = leaning back).
export function lean(ax, ay, a, rest) {
  const r = (a * Math.PI) / 180;
  return { h: [ax + 66 * Math.sin(r), ay - 66 * Math.cos(r)], a, F: [ax, ay], ...rest };
}
