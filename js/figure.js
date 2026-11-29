// figure.js — a tiny 2D skeleton: IK solver, SVG renderer and keyframe animator.
//
// A pose is described by where the hips are, how far the torso leans, and where
// the hands and feet should be. Elbows and knees are solved with two-bone IK,
// so planted hands/feet stay planted while the body moves between keyframes.
//
//   { h:[x,y]      hip position
//     a:deg        torso lean, clockwise from upright (90 = lying, head to the right)
//     hd:deg       extra head tilt relative to the torso
//     H:[x,y] | [[x,y],[x,y]]   hand targets (near, far)
//     F:[x,y] | [[x,y],[x,y]]   ankle targets (near, far)
//     eb, kb       elbow / knee bend side (number or [near, far])
//     sw, hw       shoulder / hip half-width (non-zero for front views)
//     ft           optional foot direction override in degrees, [near, far] }
//
// An animation is { f:[pose…], d:seconds per segment, p:pause at keyframes,
//   arc:'H'|'F'|'HF' (swing hands/feet in arcs around shoulder/hip),
//   lin:true (constant speed), front:true (front view), props:[…], thumb, ghost }.

export const G = 176; // ground line
const ASPECT = 1.25;  // every figure is drawn in a 5:4 box

const L = { torso: 46, ua: 24, fa: 23, th: 33, sh: 33, foot: 9, head: 9.5, neck: 12 };
const rad = (d) => (d * Math.PI) / 180;

function ik(A, T, l1, l2, bend) {
  const dx = T[0] - A[0], dy = T[1] - A[1];
  const d = Math.hypot(dx, dy) || 1e-6;
  const dc = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, d));
  const ux = dx / d, uy = dy / d;
  const a = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [
    [A[0] + ux * a - uy * h * bend, A[1] + uy * a + ux * h * bend],
    [A[0] + ux * dc, A[1] + uy * dc],
  ];
}

const pair = (v, off) =>
  Array.isArray(v[0]) ? (v.length > 1 ? v : [v[0], [v[0][0] + off, v[0][1]]]) : [v, [v[0] + off, v[1]]];
const two = (v) => (Array.isArray(v) ? v : [v, v]);

function norm(p) {
  return {
    h: p.h, a: p.a ?? 0, hd: p.hd ?? 0, sw: p.sw ?? 0, hw: p.hw ?? 0,
    H: pair(p.H, 4), F: pair(p.F, 5),
    eb: two(p.eb ?? 1), kb: two(p.kb ?? -1),
    ft: p.ft == null ? null : two(p.ft),
  };
}

function roots(p) {
  const s = Math.sin(rad(p.a)), c = Math.cos(rad(p.a));
  const hip = p.h, neck = [hip[0] + L.torso * s, hip[1] - L.torso * c];
  return {
    hip, neck,
    sh: [[neck[0] + c * p.sw, neck[1] + s * p.sw], [neck[0] - c * p.sw, neck[1] - s * p.sw]],
    hp: [[hip[0] + c * p.hw, hip[1] + s * p.hw], [hip[0] - c * p.hw, hip[1] - s * p.hw]],
  };
}

function solve(p) {
  const { hip, neck, sh, hp } = roots(p);
  const ha = rad(p.a + p.hd);
  const head = [neck[0] + L.neck * Math.sin(ha), neck[1] - L.neck * Math.cos(ha)];
  const el = [], hand = [], kn = [], an = [], toe = [];
  for (let i = 0; i < 2; i++) {
    [el[i], hand[i]] = ik(sh[i], p.H[i], L.ua, L.fa, p.eb[i]);
    [kn[i], an[i]] = ik(hp[i], p.F[i], L.th, L.sh, p.kb[i]);
    let fx, fy;
    if (p.ft) { fx = Math.cos(rad(p.ft[i])); fy = Math.sin(rad(p.ft[i])); }
    else {
      // toes point to the side the knee bends towards
      const sx = (an[i][0] - kn[i][0]) / L.sh, sy = (an[i][1] - kn[i][1]) / L.sh;
      fx = -p.kb[i] * sy; fy = p.kb[i] * sx;
    }
    toe[i] = [an[i][0] + fx * L.foot, an[i][1] + fy * L.foot];
  }
  return { hip, neck, head, sh, hp, el, hand, kn, an, toe };
}

const lerp = (a, b, t) => a + (b - a) * t;
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// Interpolate a limb target along an arc around its root joint.
function polar(rA, tA, rB, tB, rM, t) {
  const ax = tA[0] - rA[0], ay = tA[1] - rA[1], bx = tB[0] - rB[0], by = tB[1] - rB[1];
  const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
  if (la < 1e-3 || lb < 1e-3) return lerp2(tA, tB, t);
  let d = Math.atan2(by, bx) - Math.atan2(ay, ax);
  d = Math.atan2(Math.sin(d), Math.cos(d)); // shortest way round
  const ang = Math.atan2(ay, ax) + d * t, len = lerp(la, lb, t);
  return [rM[0] + Math.cos(ang) * len, rM[1] + Math.sin(ang) * len];
}

function mix(A, B, t, arc = '') {
  const src = t < 0.5 ? A : B;
  const M = {
    h: lerp2(A.h, B.h, t), a: lerp(A.a, B.a, t), hd: lerp(A.hd, B.hd, t),
    sw: lerp(A.sw, B.sw, t), hw: lerp(A.hw, B.hw, t),
    eb: src.eb, kb: src.kb,
    ft: A.ft && B.ft ? [lerp(A.ft[0], B.ft[0], t), lerp(A.ft[1], B.ft[1], t)] : src.ft,
  };
  const limb = (key, root) => {
    if (!arc.includes(key)) return [lerp2(A[key][0], B[key][0], t), lerp2(A[key][1], B[key][1], t)];
    const ra = roots(A)[root], rb = roots(B)[root], rm = roots(M)[root];
    return [0, 1].map((i) => polar(ra[i], A[key][i], rb[i], B[key][i], rm[i], t));
  };
  M.H = limb('H', 'sh');
  M.F = limb('F', 'hp');
  return M;
}

// Fit a 5:4 view box around everything the animation touches.
function bounds(anim, frames) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity;
  const add = (x, y, r = 6) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); };
  const n = frames.length;
  for (let i = 0; i < n; i++) {
    for (const t of n > 1 ? [0, 0.25, 0.5, 0.75] : [0]) {
      const sk = solve(mix(frames[i], frames[(i + 1) % n], t, anim.arc));
      add(sk.head[0], sk.head[1], L.head + 2);
      for (const k of ['hand', 'el', 'kn', 'an', 'toe', 'sh', 'hp']) for (const p of sk[k]) add(p[0], p[1]);
    }
  }
  for (const [kind, x, a, b] of anim.props ?? []) {
    if (kind === 'chair') { add(x, G - (a ?? 38) - (b ? 34 : 0), 3); add(x + 34, G, 3); }
    else if (kind === 'wall') add(x + ((a ?? 1) > 0 ? 8 : -8), G, 6);
    else if (kind === 'post') add(x + 5, G, 9);
  }
  const pad = 10, bottom = G + 12;
  let h = Math.max(bottom - (y0 - pad), 132);
  const w = Math.max(x1 - x0 + 2 * pad, h * ASPECT);
  h = w / ASPECT;
  return { x: (x0 + x1) / 2 - w / 2, y: bottom - h, w, h };
}

// Normalise keyframes and pull out-of-reach targets back to where the limb
// actually ends, so interpolation speed stays even.
const cache = new WeakMap();
function prep(anim) {
  if (cache.has(anim)) return cache.get(anim);
  const frames = anim.f.map((raw) => {
    const p = norm(raw), sk = solve(p);
    p.H = [sk.hand[0], sk.hand[1]];
    p.F = [sk.an[0], sk.an[1]];
    return p;
  });
  const out = { frames, vb: bounds(anim, frames) };
  cache.set(anim, out);
  return out;
}

const n1 = (v) => v.toFixed(1);
const seg = (...pts) => 'M' + pts.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L');

function parts(sk, front) {
  const arm = (i) => seg(sk.sh[i], sk.el[i], sk.hand[i]);
  const leg = (i) => seg(sk.hp[i], sk.kn[i], sk.an[i], sk.toe[i]);
  const torso = seg(sk.hip, sk.neck) + (front ? seg(sk.sh[0], sk.sh[1]) + seg(sk.hp[0], sk.hp[1]) : '');
  return { far: arm(1) + leg(1), torso, near: arm(0) + leg(0), head: sk.head };
}

function propMarkup(props = [], vb) {
  let out = '';
  for (const [kind, x, a, b] of props) {
    if (kind === 'chair') {
      // x = left edge of seat, a = seat height above ground, b = 'l' | 'r' backrest side
      const sy = G - (a ?? 38), w = 34, bx = b === 'l' ? x : x + w;
      out += `<path d="M${x} ${G}V${sy}H${x + w}V${G}"/>`;
      if (b) out += `<path d="M${bx} ${sy}V${sy - 34}"/>`;
    } else if (kind === 'wall') {
      // x = wall face, a = 1 when the wall body is to the right of the face
      const top = n1(vb.y), x0 = (a ?? 1) > 0 ? x : vb.x, x1 = (a ?? 1) > 0 ? vb.x + vb.w : x;
      out += `<rect x="${n1(x0)}" y="${top}" width="${n1(x1 - x0)}" height="${n1(G - vb.y)}" class="wallfill"/>`;
      out += `<path d="M${x} ${top}V${G}"/>`;
    } else if (kind === 'post') {
      // a door frame or post: x = left face, 10 wide
      out += `<rect x="${x}" y="${n1(vb.y + 6)}" width="10" height="${n1(G - vb.y - 6)}" rx="2" class="post"/>`;
    }
  }
  return out;
}

const layers = (pr) =>
  `<path class="far" d="${pr.far}"/>` +
  `<path class="torso" d="${pr.torso}"/>` +
  `<circle class="head" cx="${n1(pr.head[0])}" cy="${n1(pr.head[1])}" r="${L.head}"/>` +
  `<path class="near" d="${pr.near}"/>`;

// Static picture of an exercise: the key position, with a faint "ghost" of the
// other end of the movement so the range of motion reads at a glance.
export function figureSVG(anim, { frame, ghost = true, cls = '' } = {}) {
  const { frames, vb } = prep(anim);
  const idx = frame ?? anim.thumb ?? Math.min(1, frames.length - 1);
  const front = !!anim.front;
  const main = parts(solve(frames[idx]), front);
  const gi = anim.ghost ?? (idx === 0 ? frames.length - 1 : 0);
  const g = ghost && frames.length > 1 && gi !== idx ? parts(solve(frames[gi]), front) : null;
  return (
    `<svg class="fig ${front ? 'front' : ''} ${cls}" viewBox="${n1(vb.x)} ${n1(vb.y)} ${n1(vb.w)} ${n1(vb.h)}" aria-hidden="true">` +
    `<g class="props">${propMarkup(anim.props, vb)}<path d="M${n1(vb.x + 6)} ${G + 4.5}H${n1(vb.x + vb.w - 6)}"/></g>` +
    (g ? `<g class="ghost">${layers(g)}</g>` : '') +
    `<path class="glow" d="${main.far + main.torso + main.near}"/>` +
    `<g class="body">${layers(main)}</g>` +
    `</svg>`
  );
}

const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

// Mount a looping animation into `container`. Returns a stop() function.
export function mountAnim(container, anim) {
  const { frames } = prep(anim);
  const front = !!anim.front;
  container.innerHTML = figureSVG(anim, { frame: 0, ghost: false, cls: 'live' });
  const svg = container.firstElementChild;
  const q = (s) => svg.querySelector(s);
  const el = { glow: q('.glow'), far: q('.body .far'), torso: q('.body .torso'), near: q('.body .near'), head: q('.body .head') };
  const n = frames.length;
  const durs = frames.map((_, i) => (Array.isArray(anim.d) ? anim.d[i % anim.d.length] : anim.d ?? 0.8));
  const pause = anim.p ?? 0.14;
  const total = durs.reduce((s, d) => s + d + pause, 0);
  let raf = 0;
  const t0 = performance.now();

  function draw(now) {
    let t = ((now - t0) / 1000) % total, i = 0;
    while (i < n - 1 && t > durs[i] + pause) { t -= durs[i] + pause; i++; }
    const lin = Math.min(1, t / durs[i]);
    const pr = parts(solve(mix(frames[i], frames[(i + 1) % n], anim.lin ? lin : ease(lin), anim.arc)), front);
    el.far.setAttribute('d', pr.far);
    el.torso.setAttribute('d', pr.torso);
    el.near.setAttribute('d', pr.near);
    el.glow.setAttribute('d', pr.far + pr.torso + pr.near);
    el.head.setAttribute('cx', n1(pr.head[0]));
    el.head.setAttribute('cy', n1(pr.head[1]));
    raf = requestAnimationFrame(draw);
  }
  if (n > 1) raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
}
