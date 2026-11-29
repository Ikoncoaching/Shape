import { hold, FLOOR } from './kit.js';

const hips = (x, y) => [[x + 4, y], [x + 6, y]];
const squatLow = { h: [104, 140], a: 30, H: [170, 102], F: [120, FLOOR], ft: 0 };
const lungeA = { h: [110, 134], a: 5, F: [[70, 164], [134, FLOOR]] };
const lungeB = { h: [110, 134], a: 5, F: [[130, FLOOR], [70, 164]] };
const tall = { h: [132, 106], a: 0, F: [[130, FLOOR], [134, FLOOR]] };

export default [
  {
    id: 'squat', name: 'Bodyweight Squat', cat: 'legs', muscles: 'Quads · Glutes · Core',
    cues: ['Feet shoulder-width apart, toes slightly out, chest proud.', 'Sit your hips back and down until your thighs are parallel to the floor.', 'Drive through your whole foot to stand tall.'],
    tip: 'Reach your arms forward for balance. Knees track over your toes.',
    anim: { f: [{ h: [120, 106], a: 0, H: [122, 106], F: [120, FLOOR] }, squatLow] },
  },
  {
    id: 'reverse-lunge', name: 'Reverse Lunge', cat: 'legs', muscles: 'Quads · Glutes · Balance',
    cues: ['Stand tall with your hands on your hips.', 'Step one foot back and lower until both knees are near 90°.', 'Push through the front heel to return, then switch legs.'],
    tip: 'Stepping back is kinder on the knees than stepping forward.',
    anim: {
      d: 0.7, thumb: 1,
      f: [{ ...tall, H: hips(132, 106) }, { ...lungeA, H: hips(110, 134) }, { ...tall, H: hips(132, 106) }, { ...lungeB, H: hips(110, 134) }],
    },
  },
  {
    id: 'glute-bridge', name: 'Glute Bridge', cat: 'legs', muscles: 'Glutes · Hamstrings · Lower back',
    cues: ['Lie on your back, knees bent, feet flat and hip-width apart.', 'Press through your heels and lift your hips until knees, hips and shoulders line up.', 'Squeeze for a second, then lower slowly.'],
    tip: 'Feel it in your glutes, not your lower back. Tuck your ribs down.',
    anim: { f: [{ h: [120, 168], a: 90, H: [119, FLOOR], F: [78, FLOOR], kb: 1 }, { h: [128, 141], a: 125, hd: -35, H: [119, FLOOR], F: [78, FLOOR], kb: 1 }] },
  },
  {
    id: 'single-leg-glute-bridge', name: 'Single-Leg Glute Bridge', cat: 'legs', muscles: 'Glutes · Hamstrings · Core',
    cues: ['Set up like a glute bridge, then extend one leg straight.', 'Drive through the planted heel and lift your hips level.', 'Lower with control. Finish your reps, then switch sides.'],
    tip: 'Keep your hips square. Do not let one side drop.',
    anim: { f: [{ h: [120, 168], a: 90, H: [119, FLOOR], F: [[78, FLOOR], [62, 140]], kb: 1 }, { h: [128, 141], a: 125, hd: -35, H: [119, FLOOR], F: [[78, FLOOR], [68, 113]], kb: 1 }] },
  },
  {
    id: 'calf-raise', name: 'Calf Raise', cat: 'legs', muscles: 'Calves · Ankles',
    cues: ['Stand tall, feet hip-width apart. Hold a wall for balance if needed.', 'Rise onto the balls of your feet as high as you can.', 'Pause at the top, then lower slowly.'],
    tip: 'Go one leg at a time when two feels easy.',
    anim: { d: 0.6, f: [{ h: [120, 106], a: 0, H: hips(120, 106), F: [120, FLOOR], ft: 0 }, { h: [120, 98], a: 0, H: hips(120, 98), F: [120, 164], ft: 52 }] },
  },
  {
    id: 'wall-sit', name: 'Wall Sit', cat: 'legs', type: 'hold', muscles: 'Quads · Glutes · Grit',
    cues: ['Lean your back flat against a wall and slide down.', 'Stop when your thighs are parallel to the floor, knees above ankles.', 'Hold. Breathe steadily and keep your back pressed into the wall.'],
    tip: 'The burn means it is working. Count your breaths, not the seconds.',
    anim: { props: [['wall', 70, -1]], d: 1.6, f: hold({ h: [78, 138], a: 0, H: [[100, 131], [103, 131]], F: [111, 171] }, 1.2) },
  },
  {
    id: 'step-up', name: 'Chair Step-Up', cat: 'legs', muscles: 'Quads · Glutes · Balance',
    cues: ['Place one foot fully on a sturdy chair or step.', 'Drive through that heel to stand up tall on top.', 'Lower slowly. Finish your reps, then switch legs.'],
    tip: 'Let the top leg do the work. No pushing off the floor.',
    anim: { props: [['chair', 132, 30, 'r']], f: [{ h: [112, 108], a: 10, H: [[122, 108], [116, 108]], F: [[140, 142], [110, FLOOR]] }, { h: [142, 76], a: 0, H: [144, 76], F: [[140, 142], [147, 142]] }] },
  },
  {
    id: 'jump-squat', name: 'Jump Squat', cat: 'legs', muscles: 'Quads · Glutes · Power',
    cues: ['Lower into a squat with your arms reaching forward.', 'Explode up, swinging your arms back and leaving the floor.', 'Land softly on the balls of your feet and sink into the next rep.'],
    tip: 'Quiet landings. If it is loud, bend your knees more.',
    anim: { d: [0.3, 0.5], thumb: 1, f: [squatLow, { h: [120, 92], a: 0, H: [106, 90], F: [120, 158], ft: 65 }] },
  },
  {
    id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', cat: 'legs', muscles: 'Quads · Glutes · Balance',
    cues: ['Stand a big step in front of a chair with the top of one foot on the seat.', 'Lower straight down until your front thigh is parallel to the floor.', 'Drive through the front heel to stand. Switch legs after your reps.'],
    tip: 'Wobbling is normal. Fix your eyes on one spot on the floor.',
    anim: { props: [['chair', 40, 38, 'l']], f: [{ h: [112, 110], a: 8, H: hips(113, 110), F: [[66, 132], [138, FLOOR]] }, { h: [110, 138], a: 8, H: hips(111, 138), F: [[66, 132], [138, FLOOR]] }] },
  },
  {
    id: 'side-lunge', name: 'Side Lunge', cat: 'legs', muscles: 'Glutes · Inner thighs · Quads',
    cues: ['Stand tall with your hands together at your chest.', 'Take a wide step to the side and sit into that hip, other leg straight.', 'Push off to return to the middle, then go the other way.'],
    tip: 'Keep your chest up and the heel of the bent leg on the floor.',
    anim: {
      front: true, d: 0.75, thumb: 1,
      f: [
        { h: [120, 106], a: 0, sw: 13, hw: 7, H: [[123, 82], [117, 82]], F: [[128, FLOOR], [112, FLOOR]], eb: [-1, 1], kb: [-1, 1] },
        { h: [174, 136], a: 8, sw: 13, hw: 7, H: [[183, 112], [177, 112]], F: [[200, FLOOR], [112, FLOOR]], eb: [-1, 1], kb: [-1, 1] },
        { h: [120, 106], a: 0, sw: 13, hw: 7, H: [[123, 82], [117, 82]], F: [[128, FLOOR], [112, FLOOR]], eb: [-1, 1], kb: [-1, 1] },
        { h: [66, 136], a: -8, sw: 13, hw: 7, H: [[63, 112], [57, 112]], F: [[128, FLOOR], [40, FLOOR]], eb: [-1, 1], kb: [-1, 1] },
      ],
    },
  },
  {
    id: 'pistol-squat', name: 'Pistol Squat', cat: 'legs', muscles: 'Quads · Glutes · Balance',
    cues: ['Stand on one leg with the other held straight out in front.', 'Sit back and down as low as you can control, arms reaching forward.', 'Drive through the standing foot to rise. Switch legs after your reps.'],
    tip: 'Sit down to a chair and stand back up on one leg to build towards the full rep.',
    anim: { d: 1, f: [{ h: [110, 106], a: 0, H: [130, 96], F: [[110, FLOOR], [122, 168]], ft: [0, 0] }, { h: [96, 150], a: 35, H: [168, 118], F: [[110, FLOOR], [160, 150]], ft: [0, -75] }] },
  },
  {
    id: 'jump-lunge', name: 'Jump Lunge', cat: 'legs', muscles: 'Quads · Glutes · Power',
    cues: ['Start at the bottom of a lunge.', 'Jump straight up and switch your legs in mid-air.', 'Land softly in a lunge on the other side and go again.'],
    tip: 'Stay tall through your chest. Small jumps are fine while you find the rhythm.',
    anim: {
      d: [0.28, 0.32], p: 0.06, thumb: 0, ghost: 1,
      f: [
        { ...lungeA, H: [[136, 100], [100, 128]] },
        { h: [112, 100], a: 0, H: [[118, 94], [116, 94]], F: [[106, 158], [120, 158]] },
        { ...lungeB, H: [[100, 128], [136, 100]] },
        { h: [112, 100], a: 0, H: [[118, 94], [116, 94]], F: [[120, 158], [106, 158]] },
      ],
    },
  },
];
