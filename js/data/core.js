import { line, hold, FLOOR, TOES } from './kit.js';

const supine = { h: [112, 168], a: 90, kb: 1 };
const plankHands = [[164, FLOOR], [168, FLOOR]];
const forearms = [[193, 171], [196, 171]];
const sideUp = { ...line(50, 168, 136), sw: 12, hw: 6, H: [[183, 171], [154, 60]], F: [[50, 170], [49, 162]] };
const sideLow = { ...sideUp, h: [118, 160], a: 58.5 };

export default [
  {
    id: 'plank', name: 'Forearm Plank', cat: 'core', type: 'hold', muscles: 'Abs · Shoulders · Glutes',
    cues: ['Forearms on the floor, elbows directly under your shoulders.', 'Step your feet back so your body forms one straight line.', 'Brace your abs, squeeze your glutes and breathe.'],
    tip: 'If your hips sag, drop to your knees and keep the line.',
    anim: { d: 1.6, f: hold(line(60, TOES, 146, { H: forearms }), 1.4) },
  },
  {
    id: 'dead-bug', name: 'Dead Bug', cat: 'core', muscles: 'Deep abs · Hip flexors',
    cues: ['Lie on your back, arms straight up, knees bent at 90° above your hips.', 'Lower one arm overhead and the opposite leg towards the floor.', 'Return to the start and switch sides.'],
    tip: 'Keep your lower back glued to the floor. Go only as low as you can hold it.',
    anim: {
      arc: 'HF', d: 0.8, thumb: 1,
      f: [
        { ...supine, H: [[158, 121], [162, 121]], F: [[79, 135], [84, 135]] },
        { ...supine, H: [[204, 160], [162, 121]], F: [[79, 135], [48, 158]] },
        { ...supine, H: [[158, 121], [162, 121]], F: [[79, 135], [84, 135]] },
        { ...supine, H: [[158, 121], [206, 160]], F: [[47, 158], [84, 135]] },
      ],
    },
  },
  {
    id: 'side-plank', name: 'Side Plank', cat: 'core', type: 'hold', muscles: 'Obliques · Shoulders · Hips',
    cues: ['Lie on your side with your elbow under your shoulder, feet stacked.', 'Lift your hips until your body is a straight line.', 'Hold, then switch sides for the next set.'],
    tip: 'Bend your bottom knee to the floor for an easier version.',
    anim: { front: true, d: 1.6, f: hold(sideUp, 1.4) },
  },
  {
    id: 'side-plank-dip', name: 'Side Plank Dip', cat: 'core', muscles: 'Obliques · Shoulders · Hips',
    cues: ['Set up in a side plank on your forearm.', 'Lower your hip until it nearly touches the floor.', 'Lift it back up past straight. Switch sides halfway.'],
    tip: 'Move from your waist. Keep your shoulder stacked over your elbow.',
    anim: { front: true, d: 0.7, thumb: 0, f: [sideUp, sideLow] },
  },
  {
    id: 'leg-raise', name: 'Lying Leg Raise', cat: 'core', muscles: 'Lower abs · Hip flexors',
    cues: ['Lie on your back with your legs straight and hands by your hips.', 'Raise your legs until they point at the ceiling.', 'Lower slowly and stop just before your heels touch the floor.'],
    tip: 'Bend your knees slightly if your lower back lifts off the floor.',
    anim: { arc: 'F', d: 0.9, f: [{ ...supine, H: [[111, FLOOR], [113, FLOOR]], F: [[47, 160], [49, 160]] }, { ...supine, H: [[111, FLOOR], [113, FLOOR]], F: [[106, 102], [108, 102]] }] },
  },
  {
    id: 'bicycle-crunch', name: 'Bicycle Crunch', cat: 'core', muscles: 'Obliques · Abs',
    cues: ['Lie on your back, hands behind your head, shoulders off the floor.', 'Bring one knee in while rotating the opposite elbow towards it.', 'Switch sides in a smooth pedalling motion.'],
    tip: 'Slow is harder and better. Rotate your ribs, not just your elbows.',
    anim: {
      arc: 'F', d: 0.5, p: 0.05,
      f: [
        { h: [112, 168], a: 72, hd: -10, H: [[170, 144], [172, 146]], F: [[88, 140], [48, 156]], kb: 1, eb: -1 },
        { h: [112, 168], a: 68, hd: -10, H: [[170, 147], [172, 149]], F: [[47, 156], [92, 140]], kb: 1, eb: -1 },
      ],
    },
  },
  {
    id: 'hollow-hold', name: 'Hollow Hold', cat: 'core', type: 'hold', muscles: 'Abs · Hip flexors',
    cues: ['Lie on your back and press your lower back into the floor.', 'Lift your shoulders and legs a few inches, arms reaching overhead.', 'Hold that banana shape and keep breathing.'],
    tip: 'Tuck your knees or bring your arms to your sides to make it easier.',
    anim: {
      d: 1.6,
      f: [
        { h: [118, 168], a: 75, hd: -5, H: [[207, 142], [209, 143]], F: [[54, 152], [56, 153]], kb: 1 },
        { h: [118, 168], a: 76.5, hd: -5, H: [[207, 144], [209, 145]], F: [[54, 150], [56, 151]], kb: 1 },
      ],
    },
  },
  {
    id: 'hollow-rock', name: 'Hollow Rock', cat: 'core', muscles: 'Abs · Hip flexors',
    cues: ['Get into a tight hollow hold: lower back down, arms and legs long.', 'Rock forwards and backwards like a rocking chair.', 'Keep your shape locked. Nothing should bend.'],
    tip: 'Small rocks with a perfect shape beat big, floppy ones.',
    anim: {
      d: 0.55, p: 0.03,
      f: [
        { h: [116, 168], a: 68, hd: -5, H: [[203, 128], [205, 129]], F: [[54, 160], [56, 161]], kb: 1 },
        { h: [120, 168], a: 82, hd: -5, H: [[211, 152], [213, 153]], F: [[56, 142], [58, 143]], kb: 1 },
      ],
    },
  },
  {
    id: 'v-up', name: 'V-Up', cat: 'core', muscles: 'Abs · Hip flexors',
    cues: ['Lie flat with your arms overhead and legs straight.', 'Lift your legs and torso together and reach for your toes.', 'Lower with control until you are almost flat, then go again.'],
    tip: 'Bend your knees into a tuck-up if the straight-leg version is too much.',
    anim: {
      arc: 'HF', d: 0.75,
      f: [
        { h: [118, 168], a: 86, H: [[210, 164], [212, 165]], F: [[53, 164], [55, 165]], kb: 1 },
        { h: [118, 168], a: 40, H: [[84, 116], [86, 118]], F: [[71, 121], [73, 123]], kb: 1 },
      ],
    },
  },
  {
    id: 'mountain-climber', name: 'Mountain Climber', cat: 'core', muscles: 'Abs · Shoulders · Cardio',
    cues: ['Start in a high plank, hands under shoulders.', 'Drive one knee towards your chest, then quickly switch legs.', 'Keep your hips low and your shoulders over your hands.'],
    tip: 'Find a rhythm you can keep. Steady beats frantic.',
    anim: {
      d: 0.28, p: 0.03,
      f: [line(60, TOES, 125, { H: plankHands, F: [[112, 158], [60, TOES]] }), line(60, TOES, 125, { H: plankHands, F: [[60, TOES], [116, 158]] })],
    },
  },
  {
    id: 'plank-up-down', name: 'Plank Up-Down', cat: 'core', muscles: 'Abs · Triceps · Shoulders',
    cues: ['Start in a forearm plank.', 'Press up onto one hand, then the other, into a high plank.', 'Lower back to your forearms one arm at a time. Alternate the leading arm.'],
    tip: 'Widen your feet to stop your hips rocking side to side.',
    anim: {
      d: 0.45, thumb: 2, ghost: 0,
      f: [
        line(60, TOES, 146, { H: forearms }),
        line(60, TOES, 136, { H: [[166, FLOOR], [196, 171]] }),
        line(60, TOES, 125, { H: [[166, FLOOR], [170, FLOOR]] }),
        line(60, TOES, 136, { H: [[193, 171], [170, FLOOR]] }),
      ],
    },
  },
];
