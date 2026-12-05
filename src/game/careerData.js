// Crecimiento laboral (2.2): la forma de los datos en `s.plus.career` y cómo se limpian. Va aparte de career.js para
// que plus.js lo use sin importar la lógica del juego.
import { TRACK, LESSON } from './careerContent.js';

const txt = (v, n = 600) => String(v == null ? '' : v).trim().slice(0, n);
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const MAX_FOCUS = 3;

export function defaultCareer() {
  return { focus: [], pace: 'semanal', weekGoal: 1, lessons: {}, ranks: {}, exams: {}, assess: [], log: [], feedback: [], team: [] };
}

// Deja `career` en buen estado (lo llama ensurePlus).
export function cleanCareer(c) {
  const d = defaultCareer();
  if (!isObj(c)) return d;
  c.focus = (Array.isArray(c.focus) ? c.focus : []).filter((k, i, a) => TRACK[k] && a.indexOf(k) === i).slice(0, MAX_FOCUS);
  if (c.pace !== 'libre') c.pace = 'semanal';
  c.weekGoal = [1, 2, 3].includes(Number(c.weekGoal)) ? Number(c.weekGoal) : 1;
  if (!isObj(c.lessons)) c.lessons = {};
  for (const k of Object.keys(c.lessons)) if (!LESSON[k] || !isObj(c.lessons[k]) || !isDay(c.lessons[k].read)) delete c.lessons[k];
  if (!isObj(c.ranks)) c.ranks = {};
  for (const k of Object.keys(c.ranks)) if (!TRACK[k] || !isObj(c.ranks[k])) delete c.ranks[k];
  if (!isObj(c.exams)) c.exams = {};
  for (const k of ['assess', 'log', 'feedback', 'team']) c[k] = (Array.isArray(c[k]) ? c[k] : []).filter((x) => isObj(x) && typeof x.id === 'string');
  c.assess = c.assess.filter((x) => isDay(x.day) && isObj(x.scores)).slice(-48);
  c.log = c.log.filter((x) => isDay(x.day)).slice(0, 400);
  c.feedback = c.feedback.filter((x) => isDay(x.day)).slice(0, 400);
  for (const m of c.team) { if (!Array.isArray(m.notes)) m.notes = []; m.notes = m.notes.filter((n) => isObj(n) && isDay(n.day)).slice(0, 60); }
  c.team = c.team.filter((m) => txt(m.name, 60));
  return c;
}

