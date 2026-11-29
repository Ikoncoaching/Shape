import push from './push.js';
import legs from './legs.js';
import back from './back.js';
import core from './core.js';
import cardio from './cardio.js';

export const EXERCISES = [...push, ...legs, ...back, ...core, ...cardio];
export const EX = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
