// 2.3: cursos (un curso por ruta, 4 módulos alineados a los niveles), biblioteca de libros con avance de lectura
// y caminos de aprendizaje que combinan módulos y libros para una meta.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/game/logic.js';
import * as K from '../src/game/career.js';
import { TRACKS } from '../src/game/careerContent.js';
import { COURSES, MODULES, MODULE } from '../src/game/careerCourses.js';
import { BOOKS, BOOK, PATHS, PATH } from '../src/game/careerBooks.js';
import { ensurePlus } from '../src/game/plus.js';
import { buildTables } from '../src/game/tables.js';
import { mergeStates } from '../src/game/merge.js';
import { candidates } from '../src/game/copilot.js';
import { addDays } from '../src/app/dates.js';

const D = '2026-12-07';
function fresh(day = D) { const s = L.defaultState(day); s.profile.onboarded = true; return s; }
const clone = (x) => JSON.parse(JSON.stringify(x));
const finishModule = (s, id, day = D) => {
  K.readModule(s, id, day);
  K.saveExercise(s, id, 'Mi respuesta al ejercicio', day);
  const qs = K.moduleQuiz(id, 1);
  return K.takeModuleQuiz(s, id, qs.map((q) => q.a), day, [], 1);
};
// Sube el rango de una ruta sin pasar por las lecciones (para probar lo que depende del rango).
const setRank = (s, track, level) => { ensurePlus(s).career.ranks[track] = { level, day: D }; };

test('el contenido: 9 cursos de 4 módulos, 22 libros y 6 caminos, todo enlazado y válido', () => {
  assert.equal(Object.keys(COURSES).length, 9);
  assert.equal(MODULES.length, 36);
  for (const t of TRACKS) assert.ok(COURSES[t.id], `falta el curso de ${t.id}`);
  for (const m of MODULES) {
    assert.equal(m.pasaje.length, 3, m.id);
    assert.ok(m.t && m.ejercicio && m.mins > 0, m.id);
    assert.ok(BOOK[m.libro.id], `libro inexistente en ${m.id}: ${m.libro.id}`);
    assert.ok(m.libro.foco, m.id);
    assert.equal(m.quiz.length, 2, m.id);
    for (const [q, ops, a, why] of m.quiz) assert.ok(q && why && ops.length === 3 && a >= 0 && a < 3, m.id);
  }
  assert.equal(BOOKS.length, 22);
  const ids = new Set(TRACKS.map((t) => t.id));
  for (const b of BOOKS) {
    assert.ok(b.t && b.a && b.y && b.why, b.id);
    assert.equal(b.ideas.length, 3, b.id);
    for (const k of b.tracks) assert.ok(ids.has(k), `${b.id}: ruta ${k}`);
  }
  assert.equal(PATHS.length, 6);
  for (const p of PATHS) {
    for (const k of p.tracks) assert.ok(ids.has(k), p.id);
    for (const st of p.steps) assert.ok(st.startsWith('book:') ? BOOK[st.slice(5)] : MODULE[st], `${p.id}: paso ${st}`);
    assert.ok(p.tracks.length <= K.MAX_FOCUS);
  }
});

test('una copia de la 2.2 abre igual: los datos nuevos se agregan solos', () => {
  const s = fresh();
  const old = clone(s);
  for (const k of ['courses', 'certs', 'books', 'myBooks', 'path']) delete old.plus.career[k];
  ensurePlus(old);
  assert.deepEqual(old.plus.career, K.defaultCareer());
});

test('un módulo se abre al llegar a su nivel y se completa con lectura, ejercicio y prueba', () => {
  const s = fresh();
  assert.equal(K.moduleState(s, 'equipos:0').state, 'open');
  assert.equal(K.moduleState(s, 'equipos:1').state, 'locked');
  assert.equal(K.readModule(s, 'equipos:1', D), null);
  const xp0 = s.xp;
  K.readModule(s, 'equipos:0', D);
  assert.equal(K.moduleState(s, 'equipos:0').state, 'read');
  K.saveExercise(s, 'equipos:0', 'Ana entendía otra cosa', D);
  const qs = K.moduleQuiz('equipos:0', 2);
  const bad = K.takeModuleQuiz(s, 'equipos:0', [(qs[0].a + 1) % 3, qs[1].a], D, [], 2);
  assert.equal(bad.pass, false);
  assert.equal(K.moduleState(s, 'equipos:0').done, false);
  const g0 = s.gold;
  assert.equal(K.takeModuleQuiz(s, 'equipos:0', qs.map((q) => q.a), D, [], 2).pass, true);
  assert.equal(K.moduleState(s, 'equipos:0').done, true);
  assert.equal(s.gold, g0 + 2);
  assert.ok(s.xp - xp0 >= K.XP.modRead + K.XP.modEx + K.XP.modQuiz);
  const xp1 = s.xp;
  K.takeModuleQuiz(s, 'equipos:0', qs.map((q) => q.a), D, [], 2);
  assert.equal(s.xp, xp1, 'repetir la prueba no vuelve a premiar');
  setRank(s, 'equipos', 1);
  assert.equal(K.moduleState(s, 'equipos:1').state, 'open');
});

test('las preguntas del módulo se mezclan sin cambiar la respuesta correcta', () => {
  for (const seed of [1, 3, 8]) for (const q of K.moduleQuiz('estrategia:2', seed)) {
    const orig = MODULE['estrategia:2'].quiz.find((x) => x[0] === q.q);
    assert.equal(q.ops[q.a], orig[1][orig[2]]);
  }
});

test('completar los 4 módulos de un curso da el certificado y un logro', () => {
  const s = fresh();
  setRank(s, 'feedback', 3);
  const wins0 = s.wins.length;
  for (let lv = 0; lv < 4; lv++) finishModule(s, `feedback:${lv}`);
  const cs = K.courseState(s, 'feedback');
  assert.equal(cs.done, 4);
  assert.equal(cs.cert, D);
  assert.equal(s.wins.length, wins0 + 1);
  assert.match(s.wins[0].title, /Feedback y coaching/);
});

test('la biblioteca: quiero leerlo, leyendo con páginas y ritmo, terminado con logro', () => {
  const s = fresh();
  K.wantBook(s, 'disfunciones');
  assert.equal(K.bookState(s, 'disfunciones').state, 'quiero');
  const xp0 = s.xp;
  K.startBook(s, 'disfunciones', { pages: 240, weeks: 4 }, D);
  assert.ok(s.xp > xp0);
  const b = K.bookState(s, 'disfunciones');
  assert.equal(b.due, addDays(D, 28));
  let p = K.readingPace(s, 'disfunciones', D);
  assert.equal(p.need, Math.ceil(240 / 28));
  const xp1 = s.xp;
  K.logPages(s, 'disfunciones', 30, addDays(D, 2));
  assert.ok(s.xp > xp1, '10 páginas o más dan XP');
  const xp2 = s.xp;
  K.logPages(s, 'disfunciones', 50, addDays(D, 2));
  assert.equal(s.xp, xp2, 'una vez al día');
  K.logPages(s, 'disfunciones', 999, addDays(D, 3));
  assert.equal(K.bookState(s, 'disfunciones').page, 240, 'no pasa del total');
  p = K.readingPace(s, 'disfunciones', addDays(D, 3));
  assert.equal(p.left, 0);
  const wins0 = s.wins.length;
  K.finishBook(s, 'disfunciones', { rate: 5, idea: 'Sin confianza no hay conflicto sano', apply: 'Abrir la reunión con un error mío' }, addDays(D, 3));
  assert.equal(K.bookState(s, 'disfunciones').state, 'leido');
  assert.equal(s.wins.length, wins0 + 1);
  assert.match(s.wins[0].title, /cinco disfunciones/);
  assert.equal(K.finishBook(s, 'disfunciones', {}, addDays(D, 4)), null, 'no se termina dos veces');
});

test('libros propios: se agregan, se leen y se quitan', () => {
  const s = fresh();
  const mine = K.addMyBook(s, { t: 'Manual de gestión pública', a: 'Autora local', track: 'estrategia' }, D);
  assert.ok(K.allBooks(s).some((b) => b.id === mine.id && b.mine));
  K.startBook(s, mine.id, { pages: 100 }, D);
  assert.equal(K.bookState(s, mine.id).state, 'leyendo');
  K.removeMyBook(s, mine.id);
  assert.equal(K.bookState(s, mine.id), null);
  assert.equal(K.addMyBook(s, { t: '' }), null);
});

test('un camino de aprendizaje: pone su foco, sus libros en la lista y avanza paso a paso hasta su logro', () => {
  const s = fresh();
  K.choosePath(s, 'alto-desempeno', D);
  assert.deepEqual(s.plus.career.focus, PATH['alto-desempeno'].tracks);
  assert.equal(K.bookState(s, 'habitos7').state, 'quiero');
  let ps = K.pathState(s, D);
  assert.equal(ps.total, PATH['alto-desempeno'].steps.length);
  assert.equal(ps.next.id, 'autoliderazgo:0');
  assert.ok(K.careerNext(s, D).some((x) => x.k === 'modulo:autoliderazgo:0'));
  // Completa todo: sube rangos y termina módulos y libros.
  setRank(s, 'autoliderazgo', 3); setRank(s, 'ejecucion', 3);
  const wins0 = s.wins.length;
  for (const st of PATH['alto-desempeno'].steps) {
    if (st.startsWith('book:')) { K.startBook(s, st.slice(5), { pages: 100 }, D); K.finishBook(s, st.slice(5), {}, D); }
    else finishModule(s, st);
  }
  ps = K.pathState(s, D);
  assert.equal(ps.done, ps.total);
  assert.equal(ps.finished, true);
  assert.ok(s.wins.some((w) => /camino «Alto desempeño personal»/.test(w.title)));
  assert.ok(s.wins.length > wins0);
});

test('un paso del camino que depende de un nivel aún no alcanzado queda esperando', () => {
  const s = fresh();
  K.choosePath(s, 'primer-jefe', D);
  for (const st of ['equipos:0', 'feedback:0', 'comunicacion:0']) finishModule(s, st);
  K.startBook(s, 'disfunciones', { pages: 100 }, D); K.finishBook(s, 'disfunciones', {}, D);
  const ps = K.pathState(s, D);
  const eq1 = ps.steps.find((x) => x.id === 'equipos:1');
  assert.equal(eq1.open, false);
  assert.equal(eq1.needRank, 1);
});

test('lecturas paradas: el copiloto recuerda seguir con el libro', () => {
  const s = fresh();
  K.setFocus(s, ['equipos']);
  K.startBook(s, 'coaching', { pages: 200 }, D);
  K.logPages(s, 'coaching', 40, D);
  assert.ok(!K.careerNext(s, addDays(D, 2)).some((x) => x.k === 'lectura:coaching'));
  assert.ok(K.careerNext(s, addDays(D, 5)).some((x) => x.k === 'lectura:coaching'));
  assert.ok(candidates(s, addDays(D, 5), { hour: 10 }).some((x) => x.id === 'carrera:lectura:coaching'));
});

test('Drive: tablas «Cursos» y «Lecturas»; dos teléfonos se juntan bien', () => {
  const s = fresh();
  finishModule(s, 'comunicacion:0');
  K.startBook(s, 'ted', { pages: 300 }, D);
  const t = buildTables(s, D);
  assert.equal(t.Cursos.length, 2);
  assert.equal(t.Cursos[1][3], 'Completo');
  assert.equal(t.Lecturas.length, 2);
  assert.equal(t.Lecturas[1][2], 'Leyendo');
  const a = clone(s); const b = clone(s);
  K.readModule(a, 'equipos:0', D);
  K.logPages(b, 'ted', 50, D);
  const m = mergeStates(s, a, b);
  assert.ok(m.plus.career.courses['equipos:0']);
  assert.equal(m.plus.career.books.ted.page, 50);
});
