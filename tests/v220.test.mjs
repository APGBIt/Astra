// 2.2: crecimiento laboral. Rutas (liderazgo, manejo de equipos, comunicación…) con 4 niveles que avanzan por
// semanas: leer, aplicar el reto en el trabajo, reflexionar y, al cerrar un nivel, una prueba que sube de rango.
// Además: autoevaluación mensual, bitácora de situaciones, feedback recibido y reuniones uno a uno con el equipo.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/game/logic.js';
import * as K from '../src/game/career.js';
import { TRACKS, LESSONS, LESSON, TRACK } from '../src/game/careerContent.js';
import { ensurePlus, defaultPlus } from '../src/game/plus.js';
import { mergeStates } from '../src/game/merge.js';
import { buildTables } from '../src/game/tables.js';
import { candidates } from '../src/game/copilot.js';
import { systems } from '../src/game/twin.js';
import { addDays } from '../src/app/dates.js';

const D = '2026-12-07'; // lunes
function fresh(day = D) {
  const s = L.defaultState(day);
  s.profile.onboarded = true;
  return s;
}
const clone = (x) => JSON.parse(JSON.stringify(x));
// Lee y completa el reto de la lección abierta de una ruta en `day`.
function doLesson(s, track, day) {
  const cur = K.trackState(s, track, day).current;
  assert.ok(cur && cur.state === 'open', `debería haber una lección abierta en ${track} el ${day}`);
  K.readLesson(s, cur.lesson.id, day);
  K.completeReto(s, cur.lesson.id, 'Lo apliqué en la reunión del equipo', day);
  return cur.lesson;
}

test('el contenido: 9 rutas × 4 niveles × 2 lecciones, cada una con reto, reflexión y pregunta válida', () => {
  assert.equal(TRACKS.length, 9);
  assert.equal(LESSONS.length, 72);
  const ids = new Set();
  for (const x of LESSONS) {
    assert.ok(!ids.has(x.id), `id repetido ${x.id}`); ids.add(x.id);
    assert.ok(x.t && x.idea && x.reto && x.preg, x.id);
    assert.equal(x.pasos.length, 3, x.id);
    const [q, ops, a, why] = x.q;
    assert.ok(q && why && ops.length === 3 && a >= 0 && a < 3, x.id);
  }
  assert.ok(TRACK.equipos && TRACK.autoliderazgo && TRACK.feedback);
});

test('los datos nuevos viven en plus.career y una copia de la 2.1 abre igual', () => {
  const s = fresh();
  assert.deepEqual(s.plus.career, K.defaultCareer());
  const old = clone(s);
  delete old.plus.career;
  ensurePlus(old);
  assert.deepEqual(old.plus.career, K.defaultCareer());
  assert.deepEqual(defaultPlus().career, K.defaultCareer());
});

test('elegir el foco: hasta 3 rutas', () => {
  const s = fresh();
  K.setFocus(s, ['equipos', 'comunicacion', 'feedback', 'decisiones', 'nada']);
  assert.deepEqual(s.plus.career.focus, ['equipos', 'comunicacion', 'feedback']);
  K.toggleFocus(s, 'comunicacion');
  K.toggleFocus(s, 'autoliderazgo');
  assert.deepEqual(s.plus.career.focus, ['equipos', 'feedback', 'autoliderazgo']);
});

test('una lección: leer, aplicar el reto y reflexionar, cada paso con su premio', () => {
  const s = fresh();
  const xp0 = s.xp; const g0 = s.gold;
  const ts = K.trackState(s, 'equipos', D);
  assert.equal(ts.current.lesson.id, 'eq1a');
  assert.equal(ts.current.state, 'open');
  assert.equal(ts.lessons[1].state, 'locked');
  K.readLesson(s, 'eq1a', D);
  assert.ok(s.xp > xp0);
  assert.equal(K.trackState(s, 'equipos', D).current.state, 'read');
  const xp1 = s.xp;
  K.completeReto(s, 'eq1a', 'Revisé con Ana sus responsabilidades', D);
  assert.ok(s.xp - xp1 >= K.XP.reto);
  assert.equal(s.gold, g0 + 3);
  const xp2 = s.xp;
  K.saveReflection(s, 'eq1a', 'Ella entendía otra prioridad', D);
  assert.ok(s.xp > xp2);
  const xp3 = s.xp;
  K.saveReflection(s, 'eq1a', 'Corregido', D);
  assert.equal(s.xp, xp3, 'editar la reflexión no vuelve a premiar');
  assert.equal(s.plus.career.lessons.eq1a.note, 'Revisé con Ana sus responsabilidades');
});

test('ritmo semanal: la siguiente lección se abre 6 días después de leer la anterior; con ritmo libre, al terminar el reto', () => {
  const s = fresh();
  doLesson(s, 'equipos', D);
  let ts = K.trackState(s, 'equipos', addDays(D, 2));
  assert.equal(ts.lessons[1].state, 'locked');
  assert.equal(ts.lessons[1].why, 'pace');
  assert.equal(ts.lessons[1].opens, addDays(D, 6));
  assert.equal(K.readLesson(s, 'eq1b', addDays(D, 2)), null, 'no se puede adelantar');
  ts = K.trackState(s, 'equipos', addDays(D, 6));
  assert.equal(ts.lessons[1].state, 'open');
  K.setPace(s, 'libre');
  const s2 = fresh(); K.setPace(s2, 'libre');
  doLesson(s2, 'equipos', D);
  assert.equal(K.trackState(s2, 'equipos', D).lessons[1].state, 'open');
  // Sin terminar el reto, la siguiente no se abre ni con ritmo libre.
  const s3 = fresh(); K.setPace(s3, 'libre');
  K.readLesson(s3, 'eq1a', D);
  assert.equal(K.trackState(s3, 'equipos', addDays(D, 30)).lessons[1].state, 'locked');
});

test('la prueba de nivel: sin fallos sube de rango, deja un logro y abre el nivel siguiente', () => {
  const s = fresh();
  doLesson(s, 'comunicacion', D);
  doLesson(s, 'comunicacion', addDays(D, 7));
  let ts = K.trackState(s, 'comunicacion', addDays(D, 14));
  assert.equal(ts.examReady, true);
  assert.equal(ts.lessons[2].state, 'locked');
  assert.equal(ts.lessons[2].why, 'exam');
  const qs = K.examFor('comunicacion', 0, 3);
  assert.equal(qs.length, 2);
  // Con un error, no pasa.
  const bad = K.takeExam(s, 'comunicacion', 0, [qs[0].a, (qs[1].a + 1) % 3], addDays(D, 14), [], 3);
  assert.equal(bad.pass, false);
  assert.equal(K.rankOf(s, 'comunicacion'), 0);
  const wins0 = s.wins.length;
  const ok = K.takeExam(s, 'comunicacion', 0, qs.map((q) => q.a), addDays(D, 14), [], 3);
  assert.equal(ok.pass, true);
  assert.equal(K.rankOf(s, 'comunicacion'), 1);
  assert.equal(s.wins.length, wins0 + 1);
  assert.match(s.wins[0].title, /Aprendiz en Comunicación/);
  assert.equal(s.wins[0].scope, 'profesional');
  ts = K.trackState(s, 'comunicacion', addDays(D, 14));
  assert.equal(ts.rankName, 'Aprendiz');
  assert.equal(ts.lessons[2].state, 'open');
  assert.equal(s.plus.career.exams['comunicacion:0'].tries, 2);
  // La misma prueba no se puede repetir para sumar premios.
  assert.equal(K.takeExam(s, 'comunicacion', 0, qs.map((q) => q.a), addDays(D, 15), [], 3), null);
});

test('la prueba mezcla las opciones pero la respuesta correcta sigue siendo la misma', () => {
  for (const seed of [1, 2, 7]) {
    for (const q of K.examFor('equipos', 2, seed)) {
      const orig = LESSON[q.id].q;
      assert.equal(q.ops[q.a], orig[1][orig[2]]);
    }
  }
});

test('cada nivel pide más tiempo y práctica real antes de su prueba', () => {
  const s = fresh(); K.setPace(s, 'libre');
  // Nivel 1: 7 días desde la primera lección.
  doLesson(s, 'equipos', D); doLesson(s, 'equipos', D);
  let ts = K.trackState(s, 'equipos', addDays(D, 3));
  assert.equal(ts.lessonsDone, true);
  assert.equal(ts.examReady, false);
  assert.equal(ts.needs.opens, addDays(D, 7));
  assert.equal(K.weekPlan(s, addDays(D, 3)).items.length, 0);
  K.setFocus(s, ['equipos']);
  assert.equal(K.weekPlan(s, addDays(D, 3)).items[0].todo, 'practica');
  assert.equal(K.trackState(s, 'equipos', addDays(D, 7)).examReady, true);
  let qs = K.examFor('equipos', 0, 1);
  K.takeExam(s, 'equipos', 0, qs.map((q) => q.a), addDays(D, 7), [], 1);
  // Nivel 2: 14 días y 1 situación de esa competencia en la bitácora.
  const d2 = addDays(D, 7);
  doLesson(s, 'equipos', d2); doLesson(s, 'equipos', d2);
  ts = K.trackState(s, 'equipos', addDays(d2, 14));
  assert.equal(ts.needs.casesNeed, 1);
  assert.equal(ts.examReady, false, 'falta la situación');
  assert.ok(K.careerNext(s, addDays(d2, 14)).some((x) => x.k === 'practica:equipos'));
  K.addCase(s, { track: 'comunicacion', sit: 'Otra competencia no cuenta' }, addDays(d2, 2));
  assert.equal(K.trackState(s, 'equipos', addDays(d2, 14)).examReady, false);
  K.addCase(s, { track: 'equipos', sit: 'Delegué el informe a Luis' }, addDays(d2, 3));
  assert.equal(K.trackState(s, 'equipos', addDays(d2, 13)).examReady, false, 'todavía no pasan 14 días');
  assert.equal(K.trackState(s, 'equipos', addDays(d2, 14)).examReady, true);
  qs = K.examFor('equipos', 1, 1);
  assert.equal(K.takeExam(s, 'equipos', 1, qs.map((q) => q.a), addDays(d2, 14), [], 1).pass, true);
});

test('una ruta completa llega a Referente (unos 3 meses como mínimo)', () => {
  const s = fresh(); K.setPace(s, 'libre');
  let day = D;
  for (let lv = 0; lv < 4; lv++) {
    doLesson(s, 'feedback', day); doLesson(s, 'feedback', day);
    for (let i = 0; i < K.LEVEL_CASES[lv]; i++) K.addCase(s, { track: 'feedback', sit: `Lo apliqué (${lv}.${i})` }, day);
    day = addDays(day, K.LEVEL_DAYS[lv]);
    const qs = K.examFor('feedback', lv, 1);
    assert.equal(K.takeExam(s, 'feedback', lv, qs.map((q) => q.a), day, [], 1).pass, true);
  }
  assert.ok(day >= addDays(D, 90));
  const ts = K.trackState(s, 'feedback', day);
  assert.equal(ts.rankName, 'Referente');
  assert.equal(ts.finished, true);
  assert.equal(ts.done, 8);
  assert.equal(s.wins[0].type, 'liderazgo');
});

test('la racha semanal cuenta las semanas seguidas cumpliendo la meta de retos', () => {
  const s = fresh(); K.setPace(s, 'libre');
  doLesson(s, 'equipos', addDays(D, -14));
  doLesson(s, 'equipos', addDays(D, -7));
  let st = K.weekStreak(s, D);
  assert.equal(st.n, 2);
  assert.equal(st.thisWeek, 0);
  doLesson(s, 'autoliderazgo', addDays(D, 1));
  st = K.weekStreak(s, addDays(D, 2));
  assert.equal(st.n, 3);
  K.setPace(s, 'libre', 2);
  assert.equal(K.weekStreak(s, addDays(D, 2)).n, 0, 'con meta de 2 por semana ya no alcanza');
});

test('el plan de la semana dice qué toca en cada ruta de foco', () => {
  const s = fresh();
  K.setFocus(s, ['equipos', 'comunicacion']);
  K.readLesson(s, 'co1a', D);
  const wp = K.weekPlan(s, D);
  assert.deepEqual(wp.items.map((x) => x.todo), ['leer', 'reto']);
  doLesson(s, 'equipos', D);
  assert.equal(K.weekPlan(s, addDays(D, 1)).items[0].todo, 'espera');
  const next = K.careerNext(s, D).map((x) => x.k);
  assert.ok(next.includes('reto:co1a'));
});

test('la autoevaluación: una por mes, con su tendencia, y sugiere sumar al foco lo más bajo', () => {
  const s = fresh('2026-09-01');
  K.setFocus(s, ['comunicacion']);
  K.addAssessment(s, { comunicacion: 2, equipos: 1, feedback: 3 }, '', '2026-09-05');
  K.addAssessment(s, { comunicacion: 3, equipos: 1, feedback: 3 }, '', '2026-09-20');
  assert.equal(s.plus.career.assess.length, 1, 'en el mismo mes se reemplaza');
  K.addAssessment(s, { comunicacion: 4, equipos: 2, feedback: 3 }, 'Mejor en reuniones', '2026-11-02');
  const tr = K.assessTrend(s);
  const com = tr.find((x) => x.track.id === 'comunicacion');
  assert.equal(com.first.v, 3);
  assert.equal(com.last.v, 4);
  assert.equal(com.change, 1);
  assert.equal(K.assessDue(s, '2026-11-20'), false);
  assert.equal(K.assessDue(s, '2026-12-03'), true);
  assert.ok(K.careerNext(s, '2026-11-20').some((x) => x.k === 'sug:equipos'));
});

test('bitácora y feedback: se guardan, dan XP y salen en Drive', () => {
  const s = fresh();
  const xp0 = s.xp;
  K.addCase(s, { track: 'equipos', sit: 'Dos analistas chocaban por un expediente', act: 'Los reuní con reglas', res: 'Acordaron turnos', learn: 'Escuchar por separado primero' }, D);
  K.addFeedback(s, { from: 'jefe', who: 'Directora', track: 'comunicacion', kind: 'mejora', text: 'Tus correos son largos', action: 'Lo importante primero' }, D);
  assert.ok(s.xp > xp0);
  assert.equal(K.addCase(s, { sit: '' }, D), null);
  const t = buildTables(s, D);
  assert.equal(t['Bitácora laboral'].length, 3);
  assert.equal(t['Bitácora laboral'][1][1] === 'Situación' || t['Bitácora laboral'][2][1] === 'Situación', true);
  doLesson(s, 'equipos', D);
  assert.equal(buildTables(s, D).Lecciones.length, 2);
});

test('mi equipo: reuniones uno a uno, cuándo tocan y el compromiso a pendientes', () => {
  const s = fresh();
  const m = K.addMember(s, { name: 'Ana', role: 'Analista', every: 7, goal: 'Liderar el proyecto de digitalización' }, D);
  let st = K.teamStatus(s, D)[0];
  assert.equal(st.never, true);
  assert.equal(st.due, addDays(D, 7));
  st = K.teamStatus(s, addDays(D, 9))[0];
  assert.equal(st.state, 'late');
  assert.ok(K.careerNext(s, addDays(D, 9)).length >= 1);
  const todos0 = s.todos.length;
  K.logOneOnOne(s, m.id, { text: 'Carga alta esta semana', next: 'Revisar prioridades con Ana', toTodo: true, mood: 3 }, addDays(D, 9));
  assert.equal(s.todos.length, todos0 + 1);
  assert.equal(s.todos[0].cat, 'laborales');
  st = K.teamStatus(s, addDays(D, 9))[0];
  assert.equal(st.state, 'ok');
  assert.equal(st.m.last, addDays(D, 9));
  K.updateMember(s, m.id, { every: 14 });
  assert.equal(K.teamStatus(s, addDays(D, 9))[0].due, addDays(D, 23));
});

test('dos teléfonos con avances distintos se juntan sin perder lecciones ni notas', () => {
  const base = fresh();
  K.addMember(base, { name: 'Luis', every: 14 }, D);
  const a = clone(base); const b = clone(base);
  K.readLesson(a, 'eq1a', D);
  K.readLesson(b, 'co1a', D);
  K.addCase(b, { sit: 'Algo pasó' }, D);
  K.logOneOnOne(a, a.plus.career.team[0].id, { text: 'Bien' }, D);
  const m = mergeStates(base, a, b);
  assert.ok(m.plus.career.lessons.eq1a && m.plus.career.lessons.co1a);
  assert.equal(m.plus.career.log.length, 1);
  assert.equal(m.plus.career.team[0].notes.length, 1);
});

test('el copiloto propone la lección de la semana y el gemelo cuenta el crecimiento laboral', () => {
  const s = fresh();
  K.setFocus(s, ['equipos']);
  const c = candidates(s, D, { hour: 10 });
  assert.ok(c.some((x) => x.id === 'carrera:leer:eq1a'));
  doLesson(s, 'equipos', D);
  const work = systems(s, D).find((x) => x.key === 'trabajo');
  assert.ok(work.parts.some((p) => p.label === 'Crecimiento laboral'));
});
