import { line, kline, FLOOR, TOES } from './kit.js';

const M = 'Chest · Shoulders · Triceps';

export default [
  {
    id: 'incline-pushup', name: 'Incline Push-Up', cat: 'push', muscles: M,
    cues: ['Hands on the edge of a sturdy chair, body in one straight line.', 'Lower your chest to the chair, elbows about 45° from your ribs.', 'Press back up until your arms are straight.'],
    tip: 'The higher your hands, the easier it gets. A counter or wall works too.',
    anim: { props: [['chair', 150, 38, 'r']], f: [line(52, TOES, 94, { H: [158, 134] }), line(52, TOES, 122, { H: [158, 134] })] },
  },
  {
    id: 'knee-pushup', name: 'Knee Push-Up', cat: 'push', muscles: M,
    cues: ['Knees down, hands under shoulders, straight line from knees to head.', 'Lower your chest until it hovers just above the floor.', 'Push the floor away to return to the top.'],
    tip: 'Keep your hips from sagging — squeeze your glutes the whole time.',
    anim: { f: [kline(84, 170, 125, { H: [149, FLOOR], F: [62, 146] }), kline(84, 170, 158, { H: [149, FLOOR], F: [62, 146] })] },
  },
  {
    id: 'pushup', name: 'Push-Up', cat: 'push', muscles: M,
    cues: ['High plank, hands just wider than shoulders, core tight.', 'Lower as one piece until your chest is a fist from the floor.', 'Drive up to straight arms without letting your hips drop.'],
    tip: 'Quality beats quantity. Five clean reps build more than ten sloppy ones.',
    anim: { f: [line(60, TOES, 125, { H: [164, FLOOR] }), line(60, TOES, 158, { H: [164, FLOOR] })] },
  },
  {
    id: 'diamond-pushup', name: 'Diamond Push-Up', cat: 'push', muscles: 'Triceps · Chest · Shoulders',
    cues: ['Hands together under your chest, thumbs and index fingers touching.', 'Lower with your elbows brushing your ribs.', 'Press up and squeeze your triceps at the top.'],
    tip: 'Too tough? Drop to your knees and keep the hand position.',
    anim: { f: [line(60, TOES, 126, { H: [[157, FLOOR], [158, FLOOR]] }), line(60, TOES, 159, { H: [[157, FLOOR], [158, FLOOR]] })] },
  },
  {
    id: 'decline-pushup', name: 'Decline Push-Up', cat: 'push', muscles: 'Upper chest · Shoulders · Triceps',
    cues: ['Toes on a chair, hands on the floor under your shoulders.', 'Lower your chest towards the floor, body rigid.', 'Press up strong. Do not let your lower back sag.'],
    tip: 'Push the chair against a wall so it cannot slide.',
    anim: { props: [['chair', 30, 38, 'l']], f: [line(58, 128, 125, { H: [170, FLOOR] }), line(58, 128, 159, { H: [170, FLOOR], hd: -18 })] },
  },
  {
    id: 'pike-pushup', name: 'Pike Push-Up', cat: 'push', muscles: 'Shoulders · Triceps · Upper chest',
    cues: ['From a plank, walk your feet in and lift your hips high into an upside-down V.', 'Bend your elbows and lower the top of your head towards the floor, slightly ahead of your hands.', 'Press back up to the V.'],
    tip: 'This is your overhead press. Keep your hips high the whole rep.',
    anim: { f: [{ h: [105, 110], a: 132, H: [174, FLOOR], F: [70, TOES] }, { h: [118, 121], a: 130, H: [174, FLOOR], F: [70, TOES] }] },
  },
  {
    id: 'elevated-pike-pushup', name: 'Elevated Pike Push-Up', cat: 'push', muscles: 'Shoulders · Triceps',
    cues: ['Toes on a chair, hands on the floor, hips stacked high above your shoulders.', 'Lower your head towards the floor between and ahead of your hands.', 'Press up until your arms lock out.'],
    tip: 'This is the stepping stone to a handstand push-up. Own every inch.',
    anim: { props: [['chair', 30, 38, 'l']], f: [{ h: [104, 82], a: 165, H: [134, FLOOR], F: [58, 128] }, { h: [112, 100], a: 158, H: [134, FLOOR], F: [58, 128] }] },
  },
  {
    id: 'chair-dip', name: 'Chair Dip', cat: 'push', muscles: 'Triceps · Shoulders · Chest',
    cues: ['Hands on the front edge of a chair, fingers forward, hips just off the seat.', 'Bend your elbows straight back and lower until they reach about 90°.', 'Press through your palms to straighten your arms.'],
    tip: 'Bent knees make it easier. Straight legs make it harder.',
    anim: { props: [['chair', 62, 38, 'l']], f: [{ h: [104, 134], a: 0, H: [[94, 134], [96, 134]], F: [150, FLOOR] }, { h: [106, 158], a: 0, H: [[94, 134], [96, 134]], F: [150, FLOOR] }] },
  },
  {
    id: 'shoulder-taps', name: 'Plank Shoulder Tap', cat: 'push', muscles: 'Shoulders · Core · Chest',
    cues: ['High plank with your feet a little wider than usual.', 'Lift one hand and tap the opposite shoulder.', 'Place it down and switch, keeping your hips still.'],
    tip: 'Imagine a glass of water on your lower back. Do not spill it.',
    anim: {
      d: 0.45, thumb: 1,
      f: [
        line(60, TOES, 125, { H: [[164, FLOOR], [168, FLOOR]] }),
        line(60, TOES, 125, { H: [[157, 134], [168, FLOOR]] }),
        line(60, TOES, 125, { H: [[164, FLOOR], [168, FLOOR]] }),
        line(60, TOES, 125, { H: [[164, FLOOR], [160, 134]] }),
      ],
    },
  },
  {
    id: 'pseudo-planche-pushup', name: 'Pseudo Planche Push-Up', cat: 'push', muscles: 'Shoulders · Chest · Biceps',
    cues: ['Plank with your hands turned out and placed down by your waist.', 'Lean forward so your shoulders travel well past your hands.', 'Lower and press while holding that forward lean.'],
    tip: 'The further you lean, the harder it is. Build the lean gradually.',
    anim: { f: [line(60, TOES, 130, { H: [146, FLOOR] }), line(60, TOES, 158, { H: [146, FLOOR] })] },
  },
  {
    id: 'explosive-pushup', name: 'Explosive Push-Up', cat: 'push', muscles: 'Chest · Triceps · Power',
    cues: ['Start in a strong push-up position.', 'Lower under control, then explode up so your hands leave the floor.', 'Land softly with bent elbows and flow into the next rep.'],
    tip: 'Add a clap when you are ready. Soft landings protect your wrists.',
    anim: {
      d: [0.55, 0.2, 0.35], thumb: 2, ghost: 1,
      f: [line(60, TOES, 125, { H: [164, FLOOR] }), line(60, TOES, 158, { H: [164, FLOOR] }), line(60, TOES, 112, { H: [[166, 146], [168, 148]] })],
    },
  },
  {
    id: 'wall-walk', name: 'Wall Walk', cat: 'push', muscles: 'Shoulders · Core · Triceps',
    cues: ['Start in a push-up position with your feet against a wall.', 'Walk your feet up the wall while walking your hands back towards it.', 'Stop when your chest is near the wall, then walk back down with control.'],
    tip: 'Only go as high as you can control. Halfway up still counts.',
    anim: {
      props: [['wall', 40, -1]], d: 0.9, thumb: 2, ghost: 0,
      f: [
        line(48, TOES, 125, { H: [152, FLOOR] }),
        { h: [110, 84], a: 170, H: [120, FLOOR], F: [46, 100] },
        { h: [72, 80], a: 180, H: [[76, FLOOR], [80, FLOOR]], F: [[52, 17], [52, 24]] },
        { h: [110, 84], a: 170, H: [120, FLOOR], F: [46, 100] },
      ],
    },
  },
];
