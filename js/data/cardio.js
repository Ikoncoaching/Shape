import { line, hold, FLOOR, TOES } from './kit.js';

const jack = { a: 0, sw: 13, hw: 7, kb: [-1, 1], eb: [-1, 1] };
const crouch = { h: [92, 146], a: 62, H: [140, FLOOR], F: [100, FLOOR], ft: 0 };
const fold = { h: [60, 108], a: 140, H: [128, FLOOR], F: [64, FLOOR], ft: 0 };
const circle = (x, y) => ({ h: [120, 106], a: 0, H: [[x, y], [x, y]], F: [120, FLOOR] });

export default [
  {
    id: 'jumping-jack', name: 'Jumping Jack', cat: 'cardio', muscles: 'Full body · Cardio',
    cues: ['Stand tall with your feet together and arms by your sides.', 'Jump your feet wide while swinging your arms overhead.', 'Jump back to the start and keep a steady rhythm.'],
    tip: 'Stay light on the balls of your feet.',
    anim: {
      front: true, arc: 'H', d: 0.32, p: 0.06,
      f: [{ ...jack, h: [120, 106], H: [[141, 106], [99, 106]], F: [[127, FLOOR], [113, FLOOR]] }, { ...jack, h: [120, 110], H: [[147, 15], [93, 15]], F: [[150, FLOOR], [90, FLOOR]] }],
    },
  },
  {
    id: 'high-knees', name: 'High Knees', cat: 'cardio', muscles: 'Hip flexors · Calves · Cardio',
    cues: ['Stand tall and run on the spot.', 'Drive each knee up to hip height.', 'Pump your arms and land softly on the balls of your feet.'],
    tip: 'March it out at a slower pace if you need a breather.',
    anim: {
      d: 0.24, p: 0.02,
      f: [{ h: [120, 106], a: 4, H: [[106, 98], [142, 84]], F: [[150, 138], [118, FLOOR]] }, { h: [120, 106], a: 4, H: [[142, 84], [106, 98]], F: [[118, FLOOR], [150, 138]] }],
    },
  },
  {
    id: 'burpee', name: 'Burpee', cat: 'cardio', muscles: 'Full body · Power · Cardio',
    cues: ['From standing, squat down and plant your hands on the floor.', 'Jump your feet back to a plank, then jump them forward again.', 'Explode up into a jump with your arms overhead.'],
    tip: 'Step back instead of jumping to lower the impact. It still counts.',
    anim: {
      d: [0.35, 0.28, 0.28, 0.3, 0.3], p: 0.08, thumb: 2, ghost: 4,
      f: [
        { h: [100, 106], a: 0, H: [102, 106], F: [100, FLOOR], ft: 0 },
        crouch,
        line(36, TOES, 125, { H: [140, FLOOR], ft: 90 }),
        crouch,
        { h: [100, 94], a: 0, H: [[104, 2], [108, 2]], F: [100, 160], ft: 65 },
      ],
    },
  },
  {
    id: 'tuck-jump', name: 'Tuck Jump', cat: 'cardio', muscles: 'Quads · Calves · Power',
    cues: ['Dip into a quarter squat with your arms back.', 'Jump as high as you can and pull your knees towards your chest.', 'Land softly, reset your posture, and repeat.'],
    tip: 'Height matters more than speed. Take a breath between jumps if needed.',
    anim: { d: [0.28, 0.45], f: [{ h: [112, 122], a: 20, H: [104, 118], F: [120, FLOOR], ft: 0 }, { h: [120, 84], a: 8, H: [150, 80], F: [134, 104], ft: 40 }] },
  },
  {
    id: 'inchworm', name: 'Inchworm', cat: 'cardio', muscles: 'Hamstrings · Shoulders · Core',
    cues: ['Stand tall, then fold forward and place your hands on the floor.', 'Walk your hands out until you are in a high plank.', 'Walk them back to your feet and stand up.'],
    tip: 'Bend your knees as much as you need to reach the floor.',
    anim: {
      d: 0.7, thumb: 2, ghost: 1,
      f: [{ h: [64, 106], a: 0, H: [66, 106], F: [64, FLOOR], ft: 0 }, fold, line(64, TOES, 125, { H: [168, FLOOR], ft: 90 }), fold],
    },
  },
  {
    id: 'arm-circles', name: 'Arm Circles', cat: 'mobility', muscles: 'Shoulders · Upper back',
    cues: ['Stand tall with your arms long.', 'Swing both arms in big, smooth circles.', 'Reverse direction halfway through.'],
    tip: 'Start small and let the circles grow as your shoulders warm up.',
    anim: { arc: 'H', lin: true, d: 0.36, p: 0, thumb: 1, ghost: 3, f: [circle(120, 107), circle(167, 60), circle(120, 13), circle(73, 60)] },
  },
  {
    id: 'childs-pose', name: "Child's Pose", cat: 'mobility', type: 'hold', muscles: 'Lower back · Lats · Hips',
    cues: ['Kneel and sit your hips back towards your heels.', 'Fold forward and stretch your arms long on the floor.', 'Rest your forehead down and breathe slowly.'],
    tip: 'You earned this. Let your breathing slow right down.',
    anim: { d: 2, f: hold({ h: [90, 150], a: 103, H: [[181, 171], [184, 171]], F: [[85, 170], [88, 170]], ft: 180 }, 1) },
  },
  {
    id: 'cobra', name: 'Cobra Stretch', cat: 'mobility', type: 'hold', muscles: 'Abs · Hip flexors · Spine',
    cues: ['Lie face down with your hands under your shoulders.', 'Press your chest up while keeping your hips on the floor.', 'Relax your shoulders away from your ears and breathe.'],
    tip: 'Only go as high as feels good on your lower back.',
    anim: {
      d: 2,
      f: [
        { h: [104, 168], a: 45, hd: -25, H: [[150, FLOOR], [154, FLOOR]], F: [[38, 170], [40, 170]], ft: 180 },
        { h: [104, 168], a: 48, hd: -25, H: [[150, FLOOR], [154, FLOOR]], F: [[38, 170], [40, 170]], ft: 180 },
      ],
    },
  },
  {
    id: 'forward-fold', name: 'Forward Fold', cat: 'mobility', type: 'hold', muscles: 'Hamstrings · Calves · Lower back',
    cues: ['Stand with your feet hip-width apart and knees soft.', 'Hinge at your hips and let your upper body hang.', 'Reach for your toes and let your neck relax.'],
    tip: 'No bouncing. Sink a little deeper with every exhale.',
    anim: { d: 2, f: hold({ h: [110, 108], a: 128, H: [[140, 170], [143, 170]], F: [118, FLOOR] }, 1.5) },
  },
  {
    id: 'downward-dog', name: 'Downward Dog', cat: 'mobility', type: 'hold', muscles: 'Shoulders · Hamstrings · Calves',
    cues: ['From a plank, push your hips up and back into an upside-down V.', 'Press your chest towards your thighs and your heels towards the floor.', 'Pedal your feet gently if your calves feel tight.'],
    tip: 'Bent knees are fine. A long spine matters more than straight legs.',
    anim: { d: 2, f: hold({ h: [105, 110], a: 132, H: [[174, FLOOR], [177, FLOOR]], F: [[72, 170], [75, 170]] }, 1.5) },
  },
];
