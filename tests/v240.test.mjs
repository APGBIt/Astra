// 2.4: repaso espaciado de lo aprendido, informe de crecimiento para la evaluación de desempeño y avisos de
// crecimiento laboral.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/game/logic.js';
import * as K from '../src/game/career.js';
import { LESSON } from '../src/game/careerContent.js';
import { MODULE } from '../src/game/careerCourses.js';
import { ensurePlus } from '../src/game/plus.js';
import { buildReminders, NOTIFY_KINDS, defaultNotify } from '../src/game/reminders.js';
import { addDays } from '../src/app/dates.js';

const D = '2026-12-07'; // lunes
function fresh(day = D) { const s = L.defaultState(day); s.profile.onboarded = true; s.profile.name = 'Verónica Ogando'; return s; }
const right = (q) => q[1][q[2]];
const wrong = (q) => q[1][(q[2] + 1) % 3];

test('el repaso: lo aprendido vuelve a los 7, 21, 60 y 150 días; fallar lo devuelve a 3 días', () => {
  const s = fresh(); K.setPace(s, 'libre');
  K.readLesson(s, 'eq1a', D); K.completeReto(s, 'eq1a', '', D);
  assert.equal(K.reviewDue(s, addDays(D, 6)).length, 0);
  let due = K.reviewDue(s, addDays(D, 7));
  assert.equal(due.length, 1);
  assert.equal(due[0].id, 'L:eq1a');
  assert.equal(due[0].ops[due[0].a], right(LESSON.eq1a.q), 'las opciones mezcladas conservan la correcta');
  const xp0 = s.xp;
  let r = K.answerReview(s, 'L:eq1a', right(LESSON.eq1a.q), addDays(D, 7));
  assert.equal(r.ok, true);
  assert.ok(s.xp > xp0);
  assert.equal(s.plus.career.review['L:eq1a'].due, addDays(D, 28));
  assert.equal(K.reviewDue(s, addDays(D, 27)).length, 0);
  r = K.answerReview(s, 'L:eq1a', wrong(LESSON.eq1a.q), addDays(D, 28));
  assert.equal(r.ok, false);
  assert.equal(s.plus.career.review['L:eq1a'].box, 0);
  assert.equal(s.plus.career.review['L:eq1a'].due, addDays(D, 31));
  // Cuatro aciertos seguidos la dejan dominada.
  let day = addDays(D, 31);
  for (const n of [7, 21, 60, 150]) { r = K.answerReview(s, 'L:eq1a', right(LESSON.eq1a.q), day); day = addDays(day, n); }
  assert.equal(r.mastered, true);
  assert.equal(K.reviewDue(s, addDays(D, 2000)).length, 0);
  assert.equal(K.reviewStats(s, day).mastered, 1);
});

test('los módulos aprobados también entran al repaso, una pregunta por cada una de su prueba', () => {
  const s = fresh();
  K.readModule(s, 'comunicacion:0', D); K.saveExercise(s, 'comunicacion:0', 'x', D);
  const qs = K.moduleQuiz('comunicacion:0', 1);
  K.takeModuleQuiz(s, 'comunicacion:0', qs.map((q) => q.a), D, [], 1);
  const due = K.reviewDue(s, addDays(D, 7));
  assert.deepEqual(due.map((x) => x.id).sort(), ['M:comunicacion:0#0', 'M:comunicacion:0#1']);
  assert.equal(K.answerReview(s, 'M:comunicacion:0#1', right(MODULE['comunicacion:0'].quiz[1]), addDays(D, 7)).ok, true);
});

test('el informe de crecimiento junta rangos, formación, lecturas, prácticas, situaciones y feedback del período', () => {
  const s = fresh('2026-06-01'); K.setPace(s, 'libre');
  K.addAssessment(s, { comunicacion: 2, equipos: 2 }, '', '2026-06-02');
  for (let i = 0; i < 2; i++) { const cur = K.trackState(s, 'equipos', '2026-07-01').current; K.readLesson(s, cur.lesson.id, '2026-07-01'); K.completeReto(s, cur.lesson.id, 'Lo apliqué con el equipo de notificaciones', '2026-07-01'); }
  const qs = K.examFor('equipos', 0, 1);
  K.takeExam(s, 'equipos', 0, qs.map((q) => q.a), '2026-07-10', [], 1);
  K.addAssessment(s, { comunicacion: 4, equipos: 3 }, '', '2026-10-02');
  K.startBook(s, 'disfunciones', { pages: 200 }, '2026-08-01');
  K.finishBook(s, 'disfunciones', { idea: 'Sin confianza no hay conflicto sano', apply: 'Abrir con un error mío' }, '2026-08-20');
  K.addCase(s, { track: 'equipos', sit: 'Retraso en notificaciones', act: 'Reorganicé turnos', res: 'Bajó de 15 a 8 días', learn: 'Medir antes de cambiar' }, '2026-09-05');
  K.addFeedback(s, { from: 'jefe', kind: 'positivo', text: 'Buen manejo del cierre', track: 'equipos' }, '2026-09-10');
  const m = K.addMember(s, { name: 'Ana', every: 14 }, '2026-06-01');
  K.logOneOnOne(s, m.id, { text: 'Bien' }, '2026-09-12');
  const txt = K.careerReportText(s, '2026-06-01', '2026-12-01');
  assert.match(txt, /INFORME DE CRECIMIENTO PROFESIONAL — Verónica Ogando/);
  assert.match(txt, /Manejo de equipos: Aprendiz \(subí 1 nivel/);
  assert.match(txt, /Comunicación: 2 → 4/);
  assert.match(txt, /Las cinco disfunciones de un equipo, de Patrick Lencioni\. Me llevo: Sin confianza/);
  assert.match(txt, /Prácticas aplicadas en el trabajo \(2\)/);
  assert.match(txt, /Resultado: Bajó de 15 a 8 días/);
  assert.match(txt, /Feedback recibido \(1 positivo, 0 para mejorar\)/);
  assert.match(txt, /1 reunión uno a uno con 1 persona/);
  // Fuera del período no aparece.
  assert.doesNotMatch(K.careerReportText(s, '2026-10-15', '2026-12-01'), /Retraso en notificaciones/);
  assert.match(K.careerReportText(fresh(), '2026-01-01', '2026-12-01'), /Todavía no hay registros/);
});

test('avisos: la lección del lunes, el reto del jueves y la reunión uno a uno del día', () => {
  assert.ok(NOTIFY_KINDS.some((k) => k.key === 'carrera'));
  assert.equal(defaultNotify().kinds.carrera, true);
  const s = fresh();
  s.settings.notify = { ...defaultNotify(), on: true };
  K.setFocus(s, ['equipos']);
  const ids = (now, day) => buildReminders(s, now, day).map((r) => r.id);
  // Lunes: la lección de la semana.
  assert.ok(ids(new Date(`${D}T06:00:00`), D).includes(`${D}:carrera-leer`));
  // Jueves: si leyó y falta el reto.
  K.readLesson(s, 'eq1a', D);
  const thu = addDays(D, 3);
  assert.ok(ids(new Date(`${thu}T06:00:00`), thu).includes(`${thu}:carrera-reto`));
  // El día de la reunión uno a uno.
  const m = K.addMember(s, { name: 'Luis', every: 7 }, D);
  const due = addDays(D, 7);
  assert.ok(ids(new Date(`${due}T06:00:00`), due).includes(`${due}:uno-${m.id}`));
  // Apagado: nada.
  s.settings.notify.kinds.carrera = false;
  assert.ok(!ids(new Date(`${due}T06:00:00`), due).some((x) => x.includes('carrera') || x.includes('uno-')));
});

test('una copia de la 2.3 abre igual: el repaso se agrega solo', () => {
  const s = fresh();
  const old = JSON.parse(JSON.stringify(s));
  delete old.plus.career.review;
  ensurePlus(old);
  assert.deepEqual(old.plus.career.review, {});
});
