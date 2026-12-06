// Crecimiento laboral (2.2 y 2.3): la forma de los datos en `s.plus.career` y cómo se limpian. Va aparte de career.js para
// que plus.js lo use sin importar la lógica del juego.
import { TRACK, LESSON } from './careerContent.js';
import { MODULE } from './careerCourses.js';
import { BOOK, PATH } from './careerBooks.js';

const txt = (v, n = 600) => String(v == null ? '' : v).trim().slice(0, n);
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const MAX_FOCUS = 3;

export function defaultCareer() {
  // 2.4: review (repaso espaciado). 2.3: courses (módulos de los cursos), certs (cursos completos), books (estado de cada libro), myBooks (libros
  // que agregaste tú) y path (el camino de aprendizaje elegido).
  return { focus: [], pace: 'semanal', weekGoal: 1, lessons: {}, ranks: {}, exams: {}, assess: [], log: [], feedback: [], team: [], courses: {}, certs: {}, books: {}, myBooks: [], path: null, review: {} };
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
  // 2.3
  if (!isObj(c.courses)) c.courses = {};
  for (const k of Object.keys(c.courses)) if (!MODULE[k] || !isObj(c.courses[k]) || !isDay(c.courses[k].read)) delete c.courses[k];
  if (!isObj(c.certs)) c.certs = {};
  for (const k of Object.keys(c.certs)) if (!TRACK[k] || !isDay(c.certs[k])) delete c.certs[k];
  c.myBooks = (Array.isArray(c.myBooks) ? c.myBooks : []).filter((b) => isObj(b) && typeof b.id === 'string' && txt(b.t, 120)).slice(0, 200);
  if (!isObj(c.books)) c.books = {};
  const mine = new Set(c.myBooks.map((b) => b.id));
  for (const k of Object.keys(c.books)) {
    const b = c.books[k];
    if ((!BOOK[k] && !mine.has(k)) || !isObj(b) || !['quiero', 'leyendo', 'leido'].includes(b.state)) { delete c.books[k]; continue; }
    if (!Array.isArray(b.log)) b.log = [];
    b.log = b.log.filter((x) => isObj(x) && isDay(x.day)).slice(-120);
  }
  if (!isObj(c.path) || !PATH[c.path.id] || !isDay(c.path.start)) c.path = null;
  // 2.4: repaso espaciado — por pregunta, en qué caja va y cuándo vuelve.
  if (!isObj(c.review)) c.review = {};
  for (const k of Object.keys(c.review)) { const r = c.review[k]; if (!isObj(r) || !isDay(r.due) || !(Number(r.box) >= 0)) delete c.review[k]; }
  return c;
}

