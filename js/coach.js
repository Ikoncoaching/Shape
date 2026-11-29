// coach.js — the encouraging voice of the app.

import { db, weekCount, weekStreak, totals, daysSinceLast } from './store.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function greeting() {
  const h = new Date().getHours();
  const part = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return db.name ? `${part}, ${db.name}` : part;
}

// One line for the home screen, based on where the week stands.
export function homeLine() {
  const t = totals(), since = daysSinceLast(), wk = weekCount(), left = db.goal - wk;
  if (!t.workouts) return 'Your first workout is ready when you are. Start small, start today.';
  if (since === 0) return 'Trained today. That is how progress gets made.';
  if (since >= 7) return 'Welcome back. Showing up is the hardest rep, and you are here.';
  if (left <= 0) return `Weekly goal done: ${wk} workouts. Anything more is a bonus.`;
  if (left === 1) return "One more workout to hit this week's goal. You've got this.";
  if (since === 1) return `Back for more? ${left} to go this week. Love the momentum.`;
  return `${wk} down, ${left} to go this week. Keep the rhythm.`;
}

const START = [
  "Let's go. One rep at a time.",
  'You showed up. That was the hard part.',
  "Deep breath. Let's build something.",
  "Future you says thanks. Let's move.",
];
const SET_DONE = [
  'Strong set.', 'That is how it is done.', 'One closer.', 'Clean work.', 'Nice. Keep that form.',
  'Solid.', 'You are on it today.', 'Banked. Breathe.', 'Good reps. Shake it out.',
];
const REST = [
  'Breathe in through your nose, out through your mouth.',
  'Shake out your arms and legs.',
  'Small sip of water if you need it.',
  'Relax your shoulders. Unclench your jaw.',
  'Stand tall and slow your breathing down.',
];
const LAST_SET = ['Last set of this one. Make it your best.', 'Final set. Leave nothing in the tank.', 'One more set. Finish strong.'];
const EX_DONE = ['done. Moving on.', 'finished. Nice work.', 'in the bank.', 'complete. On to the next.'];
const HALF = ['Halfway there. You are doing great.', 'Half done. The second half is where it counts.', 'Over the hump. Keep going.'];
const NEAR_END = ['Almost there. Stay with it.', 'The finish line is in sight.', 'Nearly done. Finish like you started.'];
const BONUS = ['Extra work banked. That is how you get ahead.', 'Bonus round done. Be proud of that.', 'You went again. That is the difference.'];
const AGAIN = ['Going again. Love that.', "Running it back. Make this one count.", 'One more round. You have got this.'];
const HOLD = ['Hold steady. Breathe.', 'Stay tight. You are stronger than this timer.', 'Eyes forward. Keep breathing.'];

export const coach = {
  start: () => pick(START),
  setDone: () => pick(SET_DONE),
  rest: () => pick(REST),
  lastSet: () => pick(LAST_SET),
  exDone: (name) => `${name}: ${pick(EX_DONE)}`,
  half: () => pick(HALF),
  nearEnd: () => pick(NEAR_END),
  hold: () => pick(HOLD),
  bonus: () => pick(BONUS),
  again: () => pick(AGAIN),
};

// Headline + line for the finish screen. Call after the workout is saved.
export function finishMessage(entry) {
  const t = totals(), wk = weekCount(), streak = weekStreak();
  if (entry.partial) {
    return { title: 'Good work', line: 'Not every session goes to plan. You moved today, and that counts.' };
  }
  if (entry.reopened) {
    return { title: pick(['Even better!', 'Extra credit!', 'You went again!']), line: 'You came back for more. That is what progress looks like.' };
  }
  if (t.workouts === 1) return { title: 'First one done!', line: 'This is where it starts. Come back in a day or two and do it again.' };
  if (wk === db.goal) {
    return { title: 'Weekly goal hit!', line: streak > 1 ? `That is ${streak} weeks in a row. Consistency is your superpower.` : `${wk} workouts this week. That is a proper week of training.` };
  }
  if ([5, 10, 25, 50, 100, 150, 200].includes(t.workouts)) return { title: `${t.workouts} workouts!`, line: 'That is a milestone. Look how far you have come.' };
  const left = db.goal - wk;
  return {
    title: pick(['Workout complete!', 'Crushed it!', 'Done and dusted!', 'That is a wrap!']),
    line: left > 0 ? `${wk} of ${db.goal} done this week. ${left === 1 ? 'One more to go.' : `${left} more to go.`}` : `${wk} workouts this week. You are ahead of your goal.`,
  };
}
