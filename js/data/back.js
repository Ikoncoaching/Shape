import { line, lean, hold, FLOOR } from './kit.js';

const M = 'Upper back · Lower back · Glutes';
const prone = { h: [112, 168], ft: 180 };
const flat = { ...prone, a: 90, hd: -12, H: [[205, 170], [207, 170]], F: [[46, 170], [48, 170]] };
const lifted = { ...prone, a: 78, hd: -20, H: [[203, 146], [205, 147]], F: [[48, 157], [50, 158]] };
const allFours = { h: [116, 137], a: 75, hd: 15, ft: 180 };

export default [
  {
    id: 'superman', name: 'Superman', cat: 'back', muscles: M,
    cues: ['Lie face down with your arms stretched out in front.', 'Lift your arms, chest and legs off the floor together.', 'Pause for a second at the top, then lower with control.'],
    tip: 'Think long, not high. Reach your fingers and toes away from each other.',
    anim: { f: [flat, lifted] },
  },
  {
    id: 'superman-hold', name: 'Superman Hold', cat: 'back', type: 'hold', muscles: M,
    cues: ['Lie face down, arms long in front of you.', 'Lift arms, chest and legs and hold them off the floor.', 'Keep your neck neutral and breathe steadily.'],
    tip: 'Squeeze your glutes to protect your lower back.',
    anim: { d: 1.5, f: [lifted, { ...lifted, H: [[203, 143], [205, 144]], F: [[48, 154], [50, 155]] }] },
  },
  {
    id: 'swimmers', name: 'Swimmers', cat: 'back', muscles: 'Back · Shoulders · Glutes',
    cues: ['Lie face down and lift your arms, chest and legs slightly.', 'Flutter opposite arm and leg up and down, like swimming.', 'Keep the movement small, quick and controlled.'],
    tip: 'Keep your eyes on the floor so your neck stays relaxed.',
    anim: {
      d: 0.32, p: 0.03,
      f: [
        { ...prone, a: 80, hd: -15, H: [[203, 138], [204, 162]], F: [[47, 166], [49, 150]] },
        { ...prone, a: 80, hd: -15, H: [[204, 162], [203, 138]], F: [[49, 150], [47, 166]] },
      ],
    },
  },
  {
    id: 'superman-pull', name: 'Superman Pull', cat: 'back', muscles: 'Lats · Upper back · Rear shoulders',
    cues: ['Hold a superman with your chest lifted and arms reaching forward.', 'Pull your elbows down and back to your ribs, like a pull-up.', 'Reach forward again without letting your chest drop.'],
    tip: 'Squeeze your shoulder blades together at the bottom of each pull.',
    anim: { f: [{ ...lifted, eb: -1 }, { ...lifted, eb: -1, H: [[170, 146], [172, 147]] }] },
  },
  {
    id: 'back-widow', name: 'Back Widow', cat: 'back', muscles: 'Upper back · Rear shoulders · Lats',
    cues: ['Lie on your back, knees bent, elbows on the floor about 45° from your sides.', 'Drive your elbows into the floor to lift your upper back.', 'Squeeze your shoulder blades, then lower slowly.'],
    tip: 'This is your row without a bar. Push hard through the elbows.',
    anim: {
      f: [
        { h: [112, 168], a: 90, H: [[142, 148], [145, 148]], F: [72, FLOOR], kb: 1, eb: -1 },
        { h: [112, 168], a: 74, H: [[140, 143], [143, 143]], F: [72, FLOOR], kb: 1, eb: -1 },
      ],
    },
  },
  {
    id: 'doorway-row', name: 'Doorway Row', cat: 'back', muscles: 'Lats · Biceps · Upper back',
    cues: ['Grip both sides of a sturdy door frame at chest height, toes close to it.', 'Lean back until your arms are straight, body in one line.', 'Pull your chest to the frame, elbows tight, then lower slowly.'],
    tip: 'Walk your feet closer to the frame to make it harder.',
    anim: { props: [['post', 178]], f: [lean(166, FLOOR, -18, { H: [[176, 80], [176, 84]] }), lean(166, FLOOR, -3, { H: [[176, 80], [176, 84]] })] },
  },
  {
    id: 'bird-dog', name: 'Bird Dog', cat: 'back', muscles: 'Lower back · Glutes · Core',
    cues: ['Start on all fours, hands under shoulders, knees under hips.', 'Reach one arm forward and the opposite leg straight back.', 'Pause, return with control, then switch sides.'],
    tip: 'Move slowly. Your hips should stay level, like a table.',
    anim: {
      d: 0.8, thumb: 1,
      f: [
        { ...allFours, H: [[160, FLOOR], [164, FLOOR]], F: [[83, 170], [88, 170]] },
        { ...allFours, H: [[207, 122], [164, FLOOR]], F: [[83, 170], [50, 137]] },
        { ...allFours, H: [[160, FLOOR], [164, FLOOR]], F: [[83, 170], [88, 170]] },
        { ...allFours, H: [[160, FLOOR], [211, 122]], F: [[50, 137], [88, 170]] },
      ],
    },
  },
  {
    id: 'reverse-plank', name: 'Reverse Plank', cat: 'back', type: 'hold', muscles: 'Glutes · Hamstrings · Rear shoulders',
    cues: ['Sit with legs straight, hands on the floor just behind your hips.', 'Press through your hands and heels to lift your hips into a straight line.', 'Hold, chest open and glutes tight.'],
    tip: 'Bend your knees into a table-top if the straight version is too much.',
    anim: { d: 1.6, f: hold(line(52, 170, 128, { H: [[152, FLOOR], [156, FLOOR]], kb: 1, eb: -1 }), 1.5) },
  },
  {
    id: 'good-morning', name: 'Good Morning', cat: 'back', muscles: 'Hamstrings · Lower back · Glutes',
    cues: ['Stand tall with your hands behind your head and knees soft.', 'Push your hips straight back and hinge until your chest is nearly parallel to the floor.', 'Squeeze your glutes to stand back up.'],
    tip: 'Keep your back flat. The stretch should be in your hamstrings.',
    anim: { f: [{ h: [120, 106], a: 0, H: [[116, 50], [118, 50]], F: [120, FLOOR] }, { h: [108, 110], a: 75, hd: -20, H: [[156, 87], [158, 88]], F: [120, FLOOR] }] },
  },
];
