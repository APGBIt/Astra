// Crecimiento laboral (2.2). Rutas de liderazgo y manejo de equipos que avanzan por semanas:
// - eliges hasta 3 rutas de foco; cada una te da su lección de la semana;
// - una lección se lee (+5 XP), se aplica en el trabajo con su reto (+20 XP y 3 de oro) y se reflexiona (+5 XP);
// - con ritmo semanal, la siguiente lección se abre cuando terminaste el reto y pasaron 6 días desde que leíste la
//   anterior: así cada idea tiene una semana de práctica real antes de la siguiente;
// - al terminar las 2 lecciones de un nivel, una prueba corta te sube de rango en esa ruta
//   (Aprendiz → Practicante → Competente → Referente), con un logro profesional;
// - cada mes, una autoevaluación de 1 a 5 por ruta muestra cuánto has crecido;
// - la bitácora (situaciones reales en formato situación, acción, resultado y aprendizaje) y el feedback recibido
//   son tus evidencias para evaluaciones y entrevistas;
// - «Mi equipo»: las reuniones uno a uno con cada persona, cada cuánto tocan, sus notas y su meta de crecimiento.
//
// Todo vive en `s.plus.career` (la versión de datos no cambia).
import { addDays, diffDays, monthKey } from '../app/dates.js';
import { ensurePlus, plusOf } from './plus.js';
import { gainXP, addGold, uid, addWin, addTodo } from './logic.js';
import { TRACKS, TRACK, LESSONS, LESSON, RANKS, LEVELS } from './careerContent.js';
import { defaultCareer, MAX_FOCUS } from './careerData.js';

export { defaultCareer, cleanCareer, MAX_FOCUS } from './careerData.js';

const txt = (v, n = 600) => String(v == null ? '' : v).trim().slice(0, n);
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export const XP = { read: 5, reto: 20, refl: 5, case: 8, feedback: 5, oneOnOne: 8, assess: 15 };
export const PACE_DAYS = 6; // días entre leer una lección y poder abrir la siguiente (ritmo semanal)
export const ASSESS_EVERY = 30;
// Lo que pide cada nivel antes de su prueba, además de sus 2 lecciones: días en el nivel (desde que leíste su
// primera lección) y situaciones reales de esa competencia anotadas en la bitácora. Sube con el nivel: entender es
// rápido; volverlo costumbre, hacerlo bajo presión y enseñarlo toma meses.
export const LEVEL_DAYS = [7, 14, 28, 42];
export const LEVEL_CASES = [0, 1, 2, 3];
export const FEEDBACK_FROM = [['jefe', 'Mi jefe'], ['par', 'Un par'], ['equipo', 'Mi equipo'], ['usuario', 'Un usuario o cliente'], ['otro', 'Otra persona']];
export const ONE_ON_ONE_EVERY = [[7, 'Cada semana'], [14, 'Cada 2 semanas'], [30, 'Cada mes']];

export const careerOf = (s) => plusOf(s).career || defaultCareer();
const C = (s) => ensurePlus(s).career;

// ---------- Rutas, lecciones y rangos ----------

export const rankOf = (s, track) => Math.min(4, Number((careerOf(s).ranks[track] || {}).level) || 0);
const lessonsOf = (track) => LESSONS.filter((x) => x.track === track);

// El estado de cada lección de una ruta: bloqueada, abierta (se puede leer), leída (falta el reto) o hecha.
// `opens`: el día en que se abre por el ritmo semanal, si todavía no llega.
export function trackState(s, track, today) {
  const c = careerOf(s);
  const rank = rankOf(s, track);
  const list = lessonsOf(track);
  let prevOk = true; let prev = null;
  const lessons = list.map((x) => {
    const st = c.lessons[x.id];
    let state; let opens = null; let why = '';
    if (st && st.done) state = 'done';
    else if (st) state = 'read';
    else if (!prevOk) state = 'locked';
    else if (x.idx === 0 && x.level > rank) { state = 'locked'; why = 'exam'; }
    else {
      const p = prev && c.lessons[prev.id];
      opens = c.pace === 'semanal' && p && p.read ? addDays(p.read, PACE_DAYS) : null;
      if (opens && opens > today) { state = 'locked'; why = 'pace'; } else { state = 'open'; opens = null; }
    }
    prevOk = state === 'done';
    prev = x;
    return { lesson: x, state, opens: why === 'pace' ? opens : null, why, st: st || null };
  });
  const done = lessons.filter((x) => x.state === 'done').length;
  // El nivel en curso: el primero sin la prueba aprobada.
  const level = Math.min(3, rank);
  const lvRows = lessons.filter((x) => x.lesson.level === rank);
  const levelDone = rank < 4 && lvRows.every((x) => x.state === 'done');
  // Lo que falta para la prueba del nivel en curso.
  let needs = null;
  if (rank < 4 && lvRows[0] && lvRows[0].st) {
    const since = lvRows[0].st.read;
    const cases = c.log.filter((x) => x.track === track && x.day >= since).length;
    const opens = addDays(since, LEVEL_DAYS[rank]);
    needs = { lessons: levelDone, cases, casesNeed: LEVEL_CASES[rank], opens, timeOk: opens <= today, since };
    needs.ok = levelDone && cases >= LEVEL_CASES[rank] && needs.timeOk;
  }
  const current = lessons.find((x) => x.state === 'read') || lessons.find((x) => x.state === 'open') || lessons.find((x) => x.state === 'locked' && x.why === 'pace') || null;
  return { track: TRACK[track], rank, rankName: RANKS[rank], level, levelName: LEVELS[level], lessons, done, total: lessons.length, pct: done / lessons.length, current, finished: rank >= 4, needs, examReady: !!(needs && needs.ok), lessonsDone: levelDone };
}

export function setFocus(s, ids) {
  const c = C(s);
  c.focus = [...new Set(ids)].filter((k) => TRACK[k]).slice(0, MAX_FOCUS);
  return c.focus;
}
export function toggleFocus(s, id) {
  const c = C(s);
  if (c.focus.includes(id)) c.focus = c.focus.filter((k) => k !== id);
  else if (c.focus.length < MAX_FOCUS && TRACK[id]) c.focus.push(id);
  return c.focus;
}
export function setPace(s, pace, weekGoal = null) {
  const c = C(s);
  c.pace = pace === 'libre' ? 'libre' : 'semanal';
  if (weekGoal != null && [1, 2, 3].includes(Number(weekGoal))) c.weekGoal = Number(weekGoal);
}

const canOpen = (s, id, today) => {
  const x = LESSON[id];
  if (!x) return false;
  const t = trackState(s, x.track, today).lessons.find((y) => y.lesson.id === id);
  return t && t.state !== 'locked';
};

export function readLesson(s, id, today, ev = []) {
  if (!canOpen(s, id, today)) return null;
  const c = C(s);
  if (c.lessons[id]) return c.lessons[id];
  c.lessons[id] = { read: today, done: null, note: '', refl: '' };
  gainXP(s, 'laborales', XP.read, today, ev);
  return c.lessons[id];
}

// El reto aplicado en el trabajo, con lo que pasó.
export function completeReto(s, id, note, today, ev = []) {
  const c = C(s);
  const st = c.lessons[id];
  if (!st || st.done) return null;
  st.done = today;
  st.note = txt(note, 600);
  gainXP(s, 'laborales', XP.reto, today, ev);
  addGold(s, 3, today);
  return st;
}
export function undoReto(s, id) {
  const st = C(s).lessons[id];
  if (st && st.done) st.done = null;
}

export function saveReflection(s, id, text, today, ev = []) {
  const st = C(s).lessons[id];
  if (!st) return null;
  const first = !st.refl;
  st.refl = txt(text, 800);
  if (first && st.refl) gainXP(s, 'laborales', XP.refl, today, ev);
  return st;
}

// ---------- Prueba de nivel ----------

// Las preguntas de la prueba de un nivel (las de sus lecciones), con las opciones en un orden fijo pero mezclado.
export function examFor(track, level, seed = 1) {
  return lessonsOf(track).filter((x) => x.level === level).map((x, i) => {
    const [q, ops, a, why] = x.q;
    const order = ops.map((_, j) => j).sort((p, r) => ((p * 7 + seed * 3 + i * 5) % 11) - ((r * 7 + seed * 3 + i * 5) % 11));
    return { id: x.id, q, ops: order.map((j) => ops[j]), a: order.indexOf(a), why, lesson: x.t };
  });
}

// `answers`: el índice elegido en cada pregunta (en el orden de examFor con la misma semilla). Se aprueba sin fallos.
export function takeExam(s, track, level, answers, today, ev = [], seed = 1) {
  const ts = trackState(s, track, today);
  if (!ts.examReady || ts.rank !== level) return null;
  const qs = examFor(track, level, seed);
  const right = qs.map((q, i) => Number(answers[i]) === q.a);
  const score = right.filter(Boolean).length;
  const pass = score === qs.length;
  const c = C(s);
  const k = `${track}:${level}`;
  const prev = c.exams[k] || { tries: 0 };
  c.exams[k] = { tries: (prev.tries || 0) + 1, last: today, best: Math.max(prev.best || 0, score), pass: pass ? today : prev.pass || null };
  if (pass) {
    const n = level + 1;
    c.ranks[track] = { level: n, day: today };
    gainXP(s, 'laborales', 30 * n, today, ev);
    addGold(s, 10 * n, today);
    addWin(s, { title: `Subí a ${RANKS[n]} en ${TRACK[track].name}`, scope: 'profesional', type: n >= 4 ? 'liderazgo' : 'aprendizaje', skills: [TRACK[track].name], impact: `Completé el nivel «${LEVELS[level]}»: ${lessonsOf(track).filter((x) => x.level === level).map((x) => x.t).join(' y ')}.` }, today, ev);
  }
  return { pass, score, total: qs.length, right, rank: rankOf(s, track) };
}

// ---------- Semana y ritmo ----------

const weekStart = (day) => { const d = new Date(`${day}T12:00:00`); const w = (d.getDay() + 6) % 7; return addDays(day, -w); };

export function retosIn(s, from, to) {
  return Object.entries(careerOf(s).lessons).filter(([, st]) => st.done && st.done >= from && st.done <= to).map(([id, st]) => ({ ...LESSON[id], st }));
}

// Semanas seguidas (de lunes a domingo) cumpliendo tu meta de retos. La semana en curso cuenta si ya cumpliste.
export function weekStreak(s, today) {
  const goal = careerOf(s).weekGoal;
  let w = weekStart(today);
  const cur = retosIn(s, w, addDays(w, 6)).length;
  let n = cur >= goal ? 1 : 0;
  for (let i = 0; i < 104; i++) {
    w = addDays(w, -7);
    if (retosIn(s, w, addDays(w, 6)).length >= goal) n += 1; else break;
  }
  return { n, thisWeek: cur, goal };
}

// La semana: por cada ruta de foco, en qué lección vas y qué toca.
export function weekPlan(s, today) {
  const c = careerOf(s);
  const items = c.focus.map((k) => {
    const ts = trackState(s, k, today);
    const cur = ts.current;
    let todo = 'fin'; let lesson = null;
    if (ts.examReady) todo = 'examen';
    else if (ts.lessonsDone && ts.needs) todo = 'practica';
    else if (cur && cur.state === 'read') { todo = 'reto'; lesson = cur.lesson; }
    else if (cur && cur.state === 'open') { todo = 'leer'; lesson = cur.lesson; }
    else if (cur && cur.why === 'pace') { todo = 'espera'; lesson = cur.lesson; }
    return { ts, todo, lesson, opens: cur ? cur.opens : null, readDay: cur && cur.st ? cur.st.read : null };
  });
  return { items, streak: weekStreak(s, today) };
}

// ---------- Autoevaluación ----------

export function lastAssess(s) { const a = careerOf(s).assess; return a.length ? a[a.length - 1] : null; }
export function assessDue(s, today) { const l = lastAssess(s); return !l || diffDays(l.day, today) >= ASSESS_EVERY; }

export function addAssessment(s, scores, note, today, ev = []) {
  const clean = {};
  for (const t of TRACKS) { const v = Number(scores[t.id]); if (v >= 1 && v <= 5) clean[t.id] = Math.round(v); }
  if (!Object.keys(clean).length) return null;
  const c = C(s);
  // Una por mes: si ya hay una este mes, se reemplaza.
  const i = c.assess.findIndex((x) => monthKey(x.day) === monthKey(today));
  const x = { id: i >= 0 ? c.assess[i].id : `as${uid()}`, day: today, scores: clean, note: txt(note, 400) };
  if (i >= 0) c.assess[i] = x; else { c.assess.push(x); gainXP(s, 'laborales', XP.assess, today, ev); }
  return x;
}

// Por ruta: la primera, la anterior y la última puntuación, y el cambio.
export function assessTrend(s) {
  const a = careerOf(s).assess;
  return TRACKS.map((t) => {
    const pts = a.filter((x) => x.scores[t.id]).map((x) => ({ day: x.day, v: x.scores[t.id] }));
    const first = pts[0] || null; const last = pts[pts.length - 1] || null; const prev = pts.length > 1 ? pts[pts.length - 2] : null;
    return { track: t, pts, first, prev, last, change: first && last ? last.v - first.v : 0, recent: prev && last ? last.v - prev.v : 0 };
  });
}

// ---------- Bitácora y feedback ----------

export function addCase(s, p, today, ev = []) {
  const sit = txt(p.sit, 600);
  if (!sit) return null;
  const x = { id: `cs${uid()}`, day: isDay(p.day) ? p.day : today, track: TRACK[p.track] ? p.track : '', sit, act: txt(p.act), res: txt(p.res), learn: txt(p.learn, 400) };
  const c = C(s);
  c.log.unshift(x);
  c.log.sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  gainXP(s, 'laborales', XP.case, today, ev);
  return x;
}
export const removeCase = (s, id) => { const c = C(s); c.log = c.log.filter((x) => x.id !== id); };

export function addFeedback(s, p, today, ev = []) {
  const text = txt(p.text, 600);
  if (!text) return null;
  const x = {
    id: `fb${uid()}`, day: isDay(p.day) ? p.day : today, from: FEEDBACK_FROM.some(([k]) => k === p.from) ? p.from : 'otro', who: txt(p.who, 60),
    track: TRACK[p.track] ? p.track : '', kind: p.kind === 'mejora' ? 'mejora' : 'positivo', text, action: txt(p.action, 300),
  };
  const c = C(s);
  c.feedback.unshift(x);
  c.feedback.sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  gainXP(s, 'laborales', XP.feedback, today, ev);
  return x;
}
export const removeFeedback = (s, id) => { const c = C(s); c.feedback = c.feedback.filter((x) => x.id !== id); };

// ---------- Mi equipo: reuniones uno a uno ----------

export function addMember(s, p, today) {
  const name = txt(p.name, 60);
  if (!name) return null;
  const x = { id: `tm${uid()}`, name, role: txt(p.role, 60), every: [7, 14, 30].includes(Number(p.every)) ? Number(p.every) : 14, last: null, goal: txt(p.goal, 200), since: today, notes: [] };
  C(s).team.push(x);
  return x;
}
export function updateMember(s, id, p) {
  const m = C(s).team.find((x) => x.id === id);
  if (!m) return null;
  if (p.name != null && txt(p.name, 60)) m.name = txt(p.name, 60);
  if (p.role != null) m.role = txt(p.role, 60);
  if (p.goal != null) m.goal = txt(p.goal, 200);
  if (p.every != null && [7, 14, 30].includes(Number(p.every))) m.every = Number(p.every);
  return m;
}
export const removeMember = (s, id) => { const c = C(s); c.team = c.team.filter((x) => x.id !== id); };

// Una reunión uno a uno: de qué se habló y el compromiso (que puede ir a tus pendientes).
export function logOneOnOne(s, id, p, today, ev = []) {
  const m = C(s).team.find((x) => x.id === id);
  if (!m) return null;
  const day = isDay(p.day) && p.day <= today ? p.day : today;
  const n = { id: `oo${uid()}`, day, text: txt(p.text, 800), next: txt(p.next, 200), mood: [1, 2, 3, 4, 5].includes(Number(p.mood)) ? Number(p.mood) : null };
  m.notes.unshift(n);
  m.notes.sort((a, b) => (a.day < b.day ? 1 : -1));
  if (m.notes.length > 60) m.notes.length = 60;
  if (!m.last || day > m.last) m.last = day;
  gainXP(s, 'laborales', XP.oneOnOne, today, ev);
  if (n.next && p.toTodo) addTodo(s, { title: n.next, cat: 'laborales', due: addDays(today, Math.min(7, m.every)) }, today);
  return n;
}

// Cuándo toca la próxima con cada persona y si está atrasada.
export function teamStatus(s, today) {
  return careerOf(s).team.map((m) => {
    const base = m.last || m.since || today;
    const due = addDays(base, m.every);
    const late = diffDays(due, today);
    return { m, due, late, never: !m.last, state: late > 0 ? 'late' : late === 0 ? 'today' : late >= -2 ? 'soon' : 'ok' };
  }).sort((a, b) => b.late - a.late);
}

// ---------- Resumen, sugerencias y para otras pantallas ----------

export function careerSummary(s, today) {
  const c = careerOf(s);
  const ranks = TRACKS.map((t) => rankOf(s, t.id));
  const lessonsDone = Object.values(c.lessons).filter((x) => x.done).length;
  const r28 = retosIn(s, addDays(today, -27), today).length;
  const started = Object.keys(c.lessons).length > 0 || c.focus.length > 0 || c.team.length > 0 || c.assess.length > 0;
  return { started, lessonsDone, total: LESSONS.length, ranks, levelsPassed: ranks.reduce((a, b) => a + b, 0), r28, streak: weekStreak(s, today), team: teamStatus(s, today), focus: c.focus };
}

// Lo que conviene hacer ahora en crecimiento laboral, de lo más a lo menos importante.
export function careerNext(s, today) {
  const c = careerOf(s);
  const out = [];
  if (!c.focus.length) { out.push({ k: 'foco', title: 'Elige tus rutas de crecimiento', why: 'Hasta 3 temas (liderazgo, manejo de equipos, comunicación…) para avanzar cada semana.', href: '/carrera' }); return out; }
  const wp = weekPlan(s, today);
  for (const it of wp.items) {
    if (it.todo === 'examen') out.push({ k: `examen:${it.ts.track.id}`, title: `Prueba de nivel: ${it.ts.track.name}`, why: `Terminaste «${it.ts.levelName}». Dos preguntas y subes a ${RANKS[it.ts.rank + 1]}.`, href: `/carrera?ruta=${it.ts.track.id}&examen=1` });
    else if (it.todo === 'practica' && it.ts.needs.cases < it.ts.needs.casesNeed) out.push({ k: `practica:${it.ts.track.id}`, title: `Anota cuándo aplicaste «${it.ts.track.name}»`, why: `Para la prueba de «${it.ts.levelName}» faltan ${it.ts.needs.casesNeed - it.ts.needs.cases} de ${it.ts.needs.casesNeed} situaciones reales en tu bitácora.`, href: `/carrera?ver=bitacora&nueva=${it.ts.track.id}` });
    else if (it.todo === 'reto') out.push({ k: `reto:${it.lesson.id}`, title: `Reto: ${it.lesson.t}`, why: it.lesson.reto, href: `/carrera?leccion=${it.lesson.id}`, late: it.readDay ? diffDays(it.readDay, today) : 0 });
    else if (it.todo === 'leer') out.push({ k: `leer:${it.lesson.id}`, title: `Lección de la semana: ${it.lesson.t}`, why: `${it.ts.track.name}, nivel «${it.ts.levelName}». Cinco minutos de lectura y un reto para aplicarlo.`, href: `/carrera?leccion=${it.lesson.id}` });
  }
  for (const t of teamStatus(s, today)) if (t.state === 'late' || t.state === 'today') out.push({ k: `uno:${t.m.id}`, title: `Reunión uno a uno con ${t.m.name}`, why: t.never ? 'Todavía no has tenido la primera.' : t.late > 0 ? `Tocaba hace ${t.late} ${t.late === 1 ? 'día' : 'días'}.` : 'Toca hoy.', href: `/carrera?ver=equipo&persona=${t.m.id}` });
  if (assessDue(s, today) && (c.assess.length || Object.keys(c.lessons).length >= 2)) out.push({ k: 'autoeval', title: c.assess.length ? 'Tu autoevaluación del mes' : 'Haz tu primera autoevaluación', why: 'Puntúa del 1 al 5 cada competencia y mira cuánto has crecido.', href: '/carrera?ver=progreso&autoeval=1' });
  // La competencia más baja de tu última autoevaluación, si no está en tu foco.
  const la = lastAssess(s);
  if (la && c.focus.length < MAX_FOCUS) {
    const low = Object.entries(la.scores).filter(([k]) => !c.focus.includes(k) && rankOf(s, k) < 4).sort((a, b) => a[1] - b[1])[0];
    if (low && low[1] <= 2) out.push({ k: `sug:${low[0]}`, title: `Suma «${TRACK[low[0]].name}» a tu foco`, why: `Te pusiste ${low[1]} de 5 en tu última autoevaluación.`, href: `/carrera?ruta=${low[0]}` });
  }
  return out;
}

// Para Drive.
export function lessonRows(s) {
  return Object.entries(careerOf(s).lessons).map(([id, st]) => {
    const x = LESSON[id];
    return [st.read, TRACK[x.track].name, LEVELS[x.level], x.t, st.done ? 'Hecho' : 'Leída', st.done || '', st.note || '', st.refl || ''];
  }).sort((a, b) => (a[0] < b[0] ? 1 : -1));
}
export function journalRows(s) {
  const c = careerOf(s);
  const name = (k) => (TRACK[k] ? TRACK[k].name : '');
  const from = Object.fromEntries(FEEDBACK_FROM);
  return [
    ...c.log.map((x) => [x.day, 'Situación', name(x.track), x.sit, x.act, x.res, x.learn]),
    ...c.feedback.map((x) => [x.day, x.kind === 'mejora' ? 'Feedback para mejorar' : 'Feedback positivo', name(x.track), `${from[x.from] || ''}${x.who ? ` (${x.who})` : ''}: ${x.text}`, x.action, '', '']),
  ].sort((a, b) => (a[0] < b[0] ? 1 : -1));
}
