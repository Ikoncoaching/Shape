// programs.js — the training system.
//
// Every level has the same four-workout rotation, so the whole body gets worked
// each cycle: Push → Legs → Back & Core → Full Body. Do them in order,
// three or four times a week.
//
// An item is [exerciseId, sets, target, restSeconds]. A target is a number of
// reps (10), a time ('30s'), or either of those per side ('8/side', '20s/side').

import { EX } from './exercises.js';

export const LEVELS = [
  { id: 'beginner', name: 'Beginner', blurb: 'Learn the moves and build the habit.' },
  { id: 'medium', name: 'Medium', blurb: 'More volume, harder variations.' },
  { id: 'advanced', name: 'Advanced', blurb: 'Skill work, power and serious strength.' },
];

export const FOCUS = {
  push: { name: 'Push', color: 'orange', areas: 'Chest · Shoulders · Triceps' },
  legs: { name: 'Legs', color: 'lime', areas: 'Quads · Glutes · Hamstrings · Calves' },
  pull: { name: 'Back & Core', color: 'cyan', areas: 'Back · Abs · Obliques' },
  full: { name: 'Full Body', color: 'violet', areas: 'Everything · Conditioning' },
};

export const CAT_COLOR = { push: 'orange', legs: 'lime', back: 'cyan', core: 'blue', cardio: 'violet', mobility: 'yellow' };
export const CAT_NAME = { push: 'Push', legs: 'Legs', back: 'Back', core: 'Core', cardio: 'Cardio', mobility: 'Warm-up & stretch' };

const W = (id, focus, name, hero, warm, main, cool) => ({ id, focus, name, hero, blocks: [['Warm-up', warm], ['Main set', main], ['Cool-down', cool]] });

const RAW = {
  beginner: [
    W('b-push', 'push', 'Push Foundations', 'incline-pushup',
      [['arm-circles', 1, '30s', 10], ['jumping-jack', 1, '30s', 10], ['inchworm', 1, 5, 20]],
      [['incline-pushup', 3, 8, 45], ['knee-pushup', 3, 6, 45], ['chair-dip', 3, 8, 45], ['shoulder-taps', 3, 10, 40], ['plank', 3, '20s', 40]],
      [['childs-pose', 1, '30s', 5], ['cobra', 1, '30s', 0]]),
    W('b-legs', 'legs', 'Leg Day Basics', 'squat',
      [['high-knees', 1, '30s', 10], ['jumping-jack', 1, '30s', 10], ['good-morning', 1, 8, 20]],
      [['squat', 3, 10, 45], ['reverse-lunge', 3, 8, 45], ['glute-bridge', 3, 12, 40], ['step-up', 2, '8/side', 45], ['calf-raise', 3, 12, 30], ['wall-sit', 2, '20s', 45]],
      [['forward-fold', 1, '30s', 5], ['childs-pose', 1, '30s', 0]]),
    W('b-pull', 'pull', 'Back & Core Builder', 'superman',
      [['arm-circles', 1, '30s', 10], ['inchworm', 1, 5, 15], ['bird-dog', 1, 8, 20]],
      [['superman', 3, 10, 40], ['back-widow', 3, 8, 40], ['doorway-row', 3, 8, 45], ['dead-bug', 3, 10, 40], ['plank', 3, '20s', 40], ['side-plank', 2, '15s/side', 40]],
      [['childs-pose', 1, '30s', 5], ['cobra', 1, '30s', 0]]),
    W('b-full', 'full', 'Full Body Flow', 'glute-bridge',
      [['jumping-jack', 1, '30s', 10], ['arm-circles', 1, '30s', 10], ['inchworm', 1, 4, 20]],
      [['squat', 3, 10, 40], ['knee-pushup', 3, 8, 40], ['glute-bridge', 3, 12, 40], ['superman', 3, 10, 40], ['mountain-climber', 3, '20s', 45], ['plank', 2, '25s', 40]],
      [['downward-dog', 1, '30s', 5], ['forward-fold', 1, '30s', 0]]),
  ],
  medium: [
    W('m-push', 'push', 'Push Power', 'pushup',
      [['arm-circles', 1, '30s', 10], ['jumping-jack', 1, '40s', 10], ['inchworm', 1, 6, 20]],
      [['pushup', 4, 10, 45], ['pike-pushup', 3, 8, 45], ['chair-dip', 4, 12, 40], ['diamond-pushup', 3, 8, 45], ['decline-pushup', 3, 8, 45], ['shoulder-taps', 3, 20, 40]],
      [['childs-pose', 1, '40s', 5], ['cobra', 1, '40s', 0]]),
    W('m-legs', 'legs', 'Leg Builder', 'bulgarian-split-squat',
      [['high-knees', 1, '40s', 10], ['squat', 1, 10, 15], ['good-morning', 1, 10, 20]],
      [['jump-squat', 3, 10, 45], ['bulgarian-split-squat', 3, '8/side', 45], ['reverse-lunge', 3, 16, 40], ['single-leg-glute-bridge', 3, '10/side', 40], ['side-lunge', 3, 12, 40], ['calf-raise', 3, 20, 30], ['wall-sit', 2, '45s', 45]],
      [['forward-fold', 1, '40s', 5], ['downward-dog', 1, '40s', 0]]),
    W('m-pull', 'pull', 'Back & Core Strength', 'superman-pull',
      [['arm-circles', 1, '30s', 10], ['bird-dog', 1, 10, 15], ['inchworm', 1, 6, 20]],
      [['superman-pull', 4, 10, 40], ['doorway-row', 4, 10, 40], ['swimmers', 3, '30s', 40], ['reverse-plank', 3, '25s', 40], ['leg-raise', 3, 10, 40], ['bicycle-crunch', 3, 20, 40], ['hollow-hold', 3, '20s', 40], ['side-plank', 2, '30s/side', 40]],
      [['childs-pose', 1, '40s', 5], ['cobra', 1, '40s', 0]]),
    W('m-full', 'full', 'Full Body Burner', 'burpee',
      [['jumping-jack', 1, '40s', 10], ['high-knees', 1, '30s', 10], ['inchworm', 1, 5, 20]],
      [['burpee', 3, 8, 45], ['pushup', 3, 10, 40], ['jump-squat', 3, 12, 40], ['mountain-climber', 3, '30s', 40], ['superman', 3, 12, 35], ['plank-up-down', 3, 10, 40], ['plank', 2, '40s', 40]],
      [['downward-dog', 1, '40s', 5], ['forward-fold', 1, '40s', 0]]),
  ],
  advanced: [
    W('a-push', 'push', 'Push Mastery', 'pseudo-planche-pushup',
      [['arm-circles', 1, '40s', 10], ['inchworm', 1, 8, 15], ['pushup', 1, 10, 30]],
      [['pseudo-planche-pushup', 4, 8, 45], ['elevated-pike-pushup', 4, 8, 45], ['explosive-pushup', 4, 8, 45], ['diamond-pushup', 3, 15, 40], ['decline-pushup', 3, 15, 40], ['wall-walk', 3, 4, 45], ['chair-dip', 3, 20, 40]],
      [['childs-pose', 1, '45s', 5], ['cobra', 1, '45s', 0]]),
    W('a-legs', 'legs', 'Leg Power', 'pistol-squat',
      [['high-knees', 1, '45s', 10], ['squat', 1, 15, 15], ['side-lunge', 1, 10, 20]],
      [['pistol-squat', 4, '5/side', 45], ['jump-lunge', 4, 16, 45], ['bulgarian-split-squat', 4, '12/side', 45], ['single-leg-glute-bridge', 3, '15/side', 35], ['jump-squat', 3, 15, 40], ['calf-raise', 3, 25, 30], ['wall-sit', 2, '75s', 45]],
      [['forward-fold', 1, '45s', 5], ['downward-dog', 1, '45s', 0]]),
    W('a-pull', 'pull', 'Back & Core Forge', 'v-up',
      [['arm-circles', 1, '40s', 10], ['bird-dog', 1, 12, 15], ['inchworm', 1, 8, 20]],
      [['superman-pull', 4, 15, 40], ['doorway-row', 4, 15, 40], ['superman-hold', 3, '40s', 40], ['reverse-plank', 3, '40s', 40], ['v-up', 4, 10, 45], ['hollow-rock', 3, 20, 40], ['leg-raise', 3, 15, 40], ['side-plank-dip', 3, '12/side', 40]],
      [['childs-pose', 1, '45s', 5], ['cobra', 1, '45s', 0]]),
    W('a-full', 'full', 'Full Body Inferno', 'tuck-jump',
      [['jumping-jack', 1, '45s', 10], ['high-knees', 1, '45s', 10], ['inchworm', 1, 6, 20]],
      [['burpee', 4, 12, 45], ['tuck-jump', 3, 10, 45], ['explosive-pushup', 3, 8, 45], ['jump-lunge', 3, 20, 40], ['mountain-climber', 4, '40s', 40], ['plank-up-down', 3, 16, 40], ['hollow-hold', 3, '40s', 40]],
      [['downward-dog', 1, '45s', 5], ['forward-fold', 1, '45s', 0]]),
  ],
};

function parseTarget(t) {
  const m = /^(\d+)(s?)(\/side)?$/.exec(String(t));
  return { n: +m[1], timed: m[2] === 's', sides: m[3] ? 2 : 1 };
}

export function targetLabel(it) {
  return `${it.n}${it.timed ? ' sec' : ' reps'}${it.sides === 2 ? ' each side' : ''}`;
}

// Expand the compact tables above into full workout objects.
function build(level, w) {
  const items = [];
  for (const [block, list] of w.blocks) {
    for (const [exId, sets, target, rest] of list) {
      if (!EX[exId]) throw new Error(`Unknown exercise "${exId}" in ${w.id}`);
      items.push({ ex: exId, block, sets, rest, ...parseTarget(target) });
    }
  }
  const secs = items.reduce((s, it) => s + it.sets * ((it.timed ? it.n : it.n * 3) * it.sides + it.rest + 6), 0);
  return { ...w, level, items, mins: Math.round(secs / 60 / 5) * 5 || 5, blocks: undefined };
}

export const PROGRAMS = Object.fromEntries(Object.entries(RAW).map(([level, list]) => [level, list.map((w) => build(level, w))]));
export const WORKOUTS = Object.fromEntries(Object.values(PROGRAMS).flat().map((w) => [w.id, w]));
