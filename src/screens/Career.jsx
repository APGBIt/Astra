// Crecimiento laboral (2.2): rutas de liderazgo y manejo de equipos que avanzan por semanas, la prueba de cada
// nivel, la autoevaluación mensual, la bitácora de situaciones y feedback, y las reuniones uno a uno del equipo.
// La lógica está en src/game/career.js y el contenido en src/game/careerContent.js.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { Icon } from '../ui/icons.jsx';
import { TopBar, Nav, ScrollTabs, Sheet, SheetHead, TChip, Bar, Empty, plural, toast, ask, areaColor, areaSoft, focusOnMount } from '../ui/kit.jsx';
import { act, useApp } from '../app/store.js';
import { go } from '../app/router.js';
import { fmtShort, fmtDay, diffDays, DAYS } from '../app/dates.js';
import { TRACKS, TRACK, LESSON, LEVELS, LEVEL_HINT, RANKS, SCALE } from '../game/careerContent.js';
import {
  careerOf, trackState, toggleFocus, setPace, readLesson, completeReto, undoReto, saveReflection, examFor, takeExam, weekPlan,
  careerNext, lastAssess, assessDue, addAssessment, assessTrend, addCase, removeCase, addFeedback, removeFeedback, addMember,
  updateMember, removeMember, logOneOnOne, teamStatus, careerSummary, FEEDBACK_FROM, ONE_ON_ONE_EVERY, MAX_FOCUS, XP, LEVEL_DAYS, LEVEL_CASES,
} from '../game/career.js';

const TABS = [['semana', 'Semana'], ['rutas', 'Rutas'], ['progreso', 'Progreso'], ['bitacora', 'Bitácora'], ['equipo', 'Equipo']];
const C = 'laborales';
const color = () => areaColor(C);
const soft = () => areaSoft(C);
const FROM = Object.fromEntries(FEEDBACK_FROM);
// Una fecha próxima en palabras: «hoy», «mañana», «el jueves» o «el 14 dic».
const whenTxt = (day, today) => {
  const n = diffDays(today, day);
  if (n <= 0) return 'hoy';
  if (n === 1) return 'mañana';
  if (n <= 6) return `el ${DAYS[new Date(`${day}T12:00:00`).getDay()]}`;
  return `el ${fmtShort(day)}`;
};

export function Career({ query }) {
  const s = useApp();
  const today = s.energy.day;
  const q = (k) => (query ? query.get(k) : null);
  const [tab, setTab] = useState(() => (TABS.some(([k]) => k === q('ver')) ? q('ver') : q('ruta') ? 'rutas' : 'semana'));
  const [sheet, setSheet] = useState(() => {
    if (q('leccion') && LESSON[q('leccion')]) return { kind: 'lesson', id: q('leccion') };
    if (q('ruta') && TRACK[q('ruta')]) return { kind: q('examen') ? 'exam' : 'track', id: q('ruta') };
    if (q('persona')) return { kind: 'member', id: q('persona') };
    if (q('autoeval')) return { kind: 'assess' };
    if (q('nueva')) return { kind: 'case', track: TRACK[q('nueva')] ? q('nueva') : '' };
    return null;
  });
  const close = () => setSheet(null);
  const c = careerOf(s);
  return (
    <>
      <main class="screen">
        <TopBar backTo="/enfoque" title="Crecimiento laboral" heading />
        <ScrollTabs tabs={TABS} value={tab} onChange={setTab} label="Secciones de crecimiento laboral" sticky />
        {tab === 'semana' && <Week s={s} today={today} c={c} setSheet={setSheet} setTab={setTab} />}
        {tab === 'rutas' && <Tracks s={s} today={today} c={c} setSheet={setSheet} />}
        {tab === 'progreso' && <Progress s={s} today={today} c={c} setSheet={setSheet} />}
        {tab === 'bitacora' && <Journal s={s} c={c} setSheet={setSheet} />}
        {tab === 'equipo' && <Team s={s} today={today} setSheet={setSheet} />}
      </main>
      <Nav active="areas" />
      {sheet && sheet.kind === 'lesson' && <LessonSheet s={s} today={today} id={sheet.id} onClose={close} onTrack={(id) => setSheet({ kind: 'track', id })} />}
      {sheet && sheet.kind === 'track' && <TrackSheet s={s} today={today} id={sheet.id} onClose={close} onLesson={(id) => setSheet({ kind: 'lesson', id })} onExam={(id) => setSheet({ kind: 'exam', id })} />}
      {sheet && sheet.kind === 'exam' && <ExamSheet s={s} today={today} id={sheet.id} onClose={close} />}
      {sheet && sheet.kind === 'assess' && <AssessSheet s={s} today={today} onClose={close} />}
      {sheet && sheet.kind === 'case' && <CaseSheet onClose={close} item={sheet.item} track={sheet.track} />}
      {sheet && sheet.kind === 'feedback' && <FeedbackSheet onClose={close} item={sheet.item} />}
      {sheet && sheet.kind === 'newMember' && <MemberForm onClose={close} />}
      {sheet && sheet.kind === 'member' && <MemberSheet s={s} today={today} id={sheet.id} onClose={close} />}
    </>
  );
}

// ---------- Semana ----------

function Week({ s, today, c, setSheet, setTab }) {
  const wp = weekPlan(s, today);
  const sum = careerSummary(s, today);
  const extra = careerNext(s, today).filter((x) => /^(uno|autoeval|sug)/.test(x.k));
  // Al empezar se eligen las rutas con calma y luego «Empezar».
  const [picking, setPicking] = useState(() => !c.focus.length);
  if (picking || !c.focus.length) {
    return (
      <>
        <Pick s={s} today={today} c={c} first />
        <button type="button" class="btn" disabled={!c.focus.length} onClick={() => setPicking(false)}><Icon name="play" size={18} fill />{c.focus.length ? `Empezar con ${plural(c.focus.length, 'ruta', 'rutas')}` : 'Elige al menos una ruta'}</button>
      </>
    );
  }
  return (
    <>
      <section class="card" aria-label="Tu ritmo">
        <div class="between-c"><span class="eyebrow" style={{ color: color() }}>Esta semana</span>{sum.streak.n > 0 && <span class="chip sm tone-good"><Icon name="flame" size={14} />{plural(sum.streak.n, 'semana seguida', 'semanas seguidas')}</span>}</div>
        <div class="kpis3">
          <div class="stack-xs"><span class="tiny semi muted">Retos</span><span class="strong tab-num kpi-v">{sum.streak.thisWeek} de {sum.streak.goal}</span><span class="kpi-sub">esta semana</span></div>
          <div class="stack-xs"><span class="tiny semi muted">Lecciones</span><span class="strong tab-num kpi-v">{sum.lessonsDone}</span><span class="kpi-sub">de {sum.total}</span></div>
          <div class="stack-xs"><span class="tiny semi muted">Niveles</span><span class="strong tab-num kpi-v">{sum.levelsPassed}</span><span class="kpi-sub">de {TRACKS.length * 4}</span></div>
        </div>
        <Bar value={Math.min(1, sum.streak.thisWeek / sum.streak.goal)} color={color()} label={`${sum.streak.thisWeek} de ${sum.streak.goal} retos esta semana`} />
        <span class="tiny muted">{c.pace === 'semanal' ? 'Ritmo semanal: cada lección tiene una semana para practicarla en el trabajo antes de abrir la siguiente.' : 'Ritmo libre: la siguiente lección se abre en cuanto terminas el reto.'}</span>
      </section>

      {wp.items.map((it) => <FocusCard key={it.ts.track.id} it={it} today={today} setSheet={setSheet} />)}
      {c.focus.length < MAX_FOCUS && <button type="button" class="btn sm soft" style={{ alignSelf: 'flex-start' }} onClick={() => setTab('rutas')}><Icon name="plus" size={17} />Agregar otra ruta a tu foco</button>}

      {extra.length > 0 && (
        <section class="card flush" aria-label="También toca">
          <div style={{ padding: '14px 0 4px' }}><h2 class="h2">También toca</h2></div>
          {extra.map((x) => (
            <button key={x.k} type="button" class="lrow" style={{ minHeight: 60 }} onClick={() => {
              if (x.k.startsWith('uno:')) setSheet({ kind: 'member', id: x.k.slice(4) });
              else if (x.k === 'autoeval') setSheet({ kind: 'assess' });
              else if (x.k.startsWith('sug:')) setSheet({ kind: 'track', id: x.k.slice(4) });
            }}>
              <span class="tile sm" style={{ background: soft(), color: color() }}><Icon name={x.k.startsWith('uno') ? 'people' : x.k === 'autoeval' ? 'chart' : 'compass'} size={17} /></span>
              <span class="stack-xs grow" style={{ minWidth: 0 }}><span class="semi">{x.title}</span><span class="tiny muted semi">{x.why}</span></span>
              <Icon name="right" size={15} />
            </button>
          ))}
        </section>
      )}
      <section class="card" aria-label="Anotar">
        <h2 class="h2">¿Pasó algo en el trabajo?</h2>
        <span class="small muted">Una situación que manejaste o un feedback que recibiste. Son tus evidencias para tu evaluación de desempeño y tus entrevistas.</span>
        <div class="row wrap" style={{ gap: 8 }}>
          <button type="button" class="btn sm" onClick={() => setSheet({ kind: 'case' })}><Icon name="edit" size={17} />Anotar una situación</button>
          <button type="button" class="btn sm soft" onClick={() => setSheet({ kind: 'feedback' })}><Icon name="chat" size={17} />Anotar feedback</button>
        </div>
      </section>
    </>
  );
}

function FocusCard({ it, today, setSheet }) {
  const { ts, todo, lesson, opens } = it;
  const t = ts.track;
  return (
    <section class="card" aria-label={t.name}>
      <button type="button" class="row" style={{ background: 'none', border: 0, padding: 0, textAlign: 'left', color: 'var(--ink)', cursor: 'pointer' }} onClick={() => setSheet({ kind: 'track', id: t.id })}>
        <span class="tile" style={{ background: soft(), color: color() }}><Icon name={t.icon} /></span>
        <span class="stack-xs grow" style={{ minWidth: 0 }}><span class="strong">{t.name}</span><span class="tiny muted semi">{ts.rankName} · nivel «{ts.levelName}» · {ts.done} de {ts.total}</span></span>
        <Icon name="right" size={16} />
      </button>
      <Bar value={ts.pct} color={color()} label={`${ts.done} de ${ts.total} lecciones de ${t.name}`} />
      {todo === 'leer' && (
        <div class="stack-sm">
          <span class="small"><span class="tiny semi muted" style={{ display: 'block' }}>LECCIÓN DE LA SEMANA</span><b>{lesson.t}</b></span>
          <button type="button" class="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSheet({ kind: 'lesson', id: lesson.id })}><Icon name="book" size={17} />Leer (5 min)</button>
        </div>
      )}
      {todo === 'reto' && (
        <div class="stack-sm">
          <span class="small"><span class="tiny semi muted" style={{ display: 'block' }}>TU RETO EN EL TRABAJO · {lesson.t.toUpperCase()}</span>{lesson.reto}</span>
          <button type="button" class="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSheet({ kind: 'lesson', id: lesson.id })}><Icon name="check" size={17} />Ya lo apliqué</button>
        </div>
      )}
      {todo === 'espera' && (
        <div class="note tone-good" style={{ margin: 0 }}><Icon name="check" size={18} /><span>Reto de la semana hecho. La próxima lección, «{lesson.t}», se abre {whenTxt(opens, today)}. Mientras, si vuelves a aplicar lo aprendido, anótalo en la bitácora.</span></div>
      )}
      {todo === 'practica' && <Needs ts={ts} today={today} onCase={() => setSheet({ kind: 'case', track: t.id })} />}
      {todo === 'examen' && (
        <div class="stack-sm">
          <span class="small">Terminaste las lecciones de «{ts.levelName}». Una prueba de dos preguntas y subes a <b>{RANKS[ts.rank + 1]}</b>.</span>
          <button type="button" class="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSheet({ kind: 'exam', id: t.id })}><Icon name="trophy" size={17} />Hacer la prueba</button>
        </div>
      )}
      {todo === 'fin' && <div class="note tone-good" style={{ margin: 0 }}><Icon name="crown" size={18} /><span>Ruta completa: eres {ts.rankName} en {t.name}. Quítala del foco para empezar otra.</span></div>}
    </section>
  );
}

// Lo que falta para la prueba del nivel: tiempo en el nivel y práctica real anotada en la bitácora.
function Needs({ ts, today, onCase }) {
  const n = ts.needs;
  const short = n.casesNeed - n.cases;
  return (
    <div class="stack-sm">
      <span class="small">Lecciones de «{ts.levelName}» hechas. Antes de la prueba, toca volverlo costumbre:</span>
      <div class="stack-xs">
        <span class="row small" style={{ gap: 8 }}><Icon name={n.timeOk ? 'check' : 'clock'} size={16} />{n.timeOk ? 'Tiempo en el nivel cumplido' : `La prueba se abre ${whenTxt(n.opens, today)}`}</span>
        {n.casesNeed > 0 && <span class="row small" style={{ gap: 8 }}><Icon name={short <= 0 ? 'check' : 'edit'} size={16} />{short <= 0 ? `${plural(n.casesNeed, 'situación anotada', 'situaciones anotadas')}` : `${n.cases} de ${n.casesNeed} situaciones reales en tu bitácora`}</span>}
      </div>
      {short > 0 && <button type="button" class="btn sm soft" style={{ alignSelf: 'flex-start' }} onClick={onCase}><Icon name="edit" size={17} />Anotar cuándo lo apliqué</button>}
    </div>
  );
}

// Elegir las rutas de foco (al empezar, o desde Rutas).
function Pick({ s, today, c, first = false }) {
  return (
    <>
      {first && (
        <section class="card">
          <span class="eyebrow" style={{ color: color() }}>Crecimiento laboral</span>
          <h2 class="h2">¿En qué quieres crecer?</h2>
          <span class="small">Elige hasta {MAX_FOCUS} temas. Cada semana te doy una lección corta y un reto para aplicarla en tu trabajo. Al completar cada nivel subes de rango: Aprendiz, Practicante, Competente y Referente.</span>
        </section>
      )}
      <div class="stack-sm" role="group" aria-label="Rutas">
        {TRACKS.map((t) => {
          const on = c.focus.includes(t.id);
          const ts = trackState(s, t.id, today);
          const full = !on && c.focus.length >= MAX_FOCUS;
          return (
            <button key={t.id} type="button" class="card tight" aria-pressed={on ? 'true' : 'false'} disabled={full} onClick={() => act((st) => toggleFocus(st, t.id))}
              style={{ flexDirection: 'row', alignItems: 'center', textAlign: 'left', color: 'var(--ink)', outline: on ? `2px solid ${color()}` : 'none', opacity: full ? 0.55 : 1 }}>
              <span class="tile" style={{ background: on ? color() : soft(), color: on ? 'var(--on-accent, #fff)' : color() }}><Icon name={on ? 'check' : t.icon} /></span>
              <span class="stack-xs grow" style={{ minWidth: 0 }}><span class="strong">{t.name}</span><span class="tiny muted">{t.desc}</span>{ts.done > 0 && <span class="tiny semi" style={{ color: color() }}>{ts.rankName} · {ts.done} de {ts.total}</span>}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Rutas ----------

function Tracks({ s, today, c, setSheet }) {
  return (
    <>
      <p class="small muted" style={{ margin: 0 }}>Toca una ruta para ver sus niveles. En foco: {c.focus.length} de {MAX_FOCUS}.</p>
      {TRACKS.map((t) => {
        const ts = trackState(s, t.id, today);
        const on = c.focus.includes(t.id);
        return (
          <button key={t.id} type="button" class="card tight" onClick={() => setSheet({ kind: 'track', id: t.id })} style={{ textAlign: 'left', color: 'var(--ink)' }}>
            <div class="row">
              <span class="tile" style={{ background: soft(), color: color() }}><Icon name={t.icon} /></span>
              <span class="stack-xs grow" style={{ minWidth: 0 }}><span class="strong">{t.name}</span><span class="tiny muted semi">{ts.rankName} · {ts.done} de {ts.total} lecciones</span></span>
              {on && <span class="chip sm tone-good">En foco</span>}
              {ts.examReady && <span class="chip sm tone-xp">Prueba lista</span>}
            </div>
            <div class="row" style={{ gap: 4 }} aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 4, background: i < ts.rank ? color() : 'var(--soft)' }} />)}</div>
          </button>
        );
      })}
    </>
  );
}

function TrackSheet({ s, today, id, onClose, onLesson, onExam }) {
  const ts = trackState(s, id, today);
  const c = careerOf(s);
  const t = ts.track;
  const on = c.focus.includes(id);
  return (
    <Sheet onClose={onClose} label={t.name}>
      <SheetHead title={t.name} onClose={onClose} />
      <span class="small muted">{t.desc}</span>
      <div class="row wrap" style={{ gap: 8 }}>
        <span class="chip sm">{ts.rankName}</span>
        <button type="button" class={`btn sm ${on ? 'ghost' : ''}`} disabled={!on && c.focus.length >= MAX_FOCUS} onClick={() => act((st) => toggleFocus(st, id))}><Icon name={on ? 'close' : 'plus'} size={16} />{on ? 'Quitar del foco' : c.focus.length >= MAX_FOCUS ? `Foco lleno (${MAX_FOCUS})` : 'Agregar a mi foco'}</button>
      </div>
      {t.levels.map((lv, li) => {
        const passed = ts.rank > li;
        const rows = ts.lessons.filter((x) => x.lesson.level === li);
        return (
          <div key={li} class="stack-xs">
            <div class="between-c"><span class="label" style={{ margin: 0 }}>Nivel {li + 1}: {LEVELS[li]}</span>{passed ? <span class="chip sm tone-good"><Icon name="check" size={13} />{RANKS[li + 1]}</span> : null}</div>
            <span class="tiny muted">{LEVEL_HINT[li]}</span>
            {rows.map((r) => {
              const locked = r.state === 'locked';
              return (
                <button key={r.lesson.id} type="button" class="lrow" style={{ minHeight: 54, opacity: locked ? 0.6 : 1 }} disabled={locked} onClick={() => onLesson(r.lesson.id)}>
                  <span class="tile sm" style={{ background: r.state === 'done' ? color() : soft(), color: r.state === 'done' ? 'var(--on-accent, #fff)' : color() }}><Icon name={r.state === 'done' ? 'check' : locked ? 'lock' : r.state === 'read' ? 'briefcase' : 'book'} size={16} /></span>
                  <span class="stack-xs grow" style={{ minWidth: 0 }}>
                    <span class="semi">{r.lesson.t}</span>
                    <span class="tiny muted semi">{r.state === 'done' ? `Reto hecho el ${fmtShort(r.st.done)}` : r.state === 'read' ? 'Falta aplicar el reto' : r.why === 'pace' ? `Se abre ${whenTxt(r.opens, today)}` : r.why === 'exam' ? 'Se abre al aprobar la prueba del nivel anterior' : locked ? 'Termina la anterior' : 'Disponible'}</span>
                  </span>
                  {!locked && <Icon name="right" size={15} />}
                </button>
              );
            })}
            {ts.examReady && ts.rank === li && <button type="button" class="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => onExam(id)}><Icon name="trophy" size={17} />Prueba del nivel {li + 1}</button>}
            {!ts.examReady && ts.rank === li && ts.needs && <span class="tiny muted">Para la prueba: {ts.lessonsDone ? '' : 'las 2 lecciones con su reto, '}{LEVEL_DAYS[li]} días en el nivel{LEVEL_CASES[li] ? ` y ${plural(LEVEL_CASES[li], 'situación real', 'situaciones reales')} en tu bitácora (llevas ${ts.needs.cases})` : ''}.</span>}
          </div>
        );
      })}
    </Sheet>
  );
}

// ---------- Una lección ----------

function LessonSheet({ s, today, id, onClose, onTrack }) {
  const x = LESSON[id];
  const t = TRACK[x.track];
  const row = trackState(s, x.track, today).lessons.find((y) => y.lesson.id === id);
  // Abrir una lección disponible es leerla.
  useEffect(() => {
    if (row && row.state === 'open') { act((st0, d, ev) => readLesson(st0, id, d, ev)); toast(`Lección abierta · +${XP.read} XP de Oficio`, 'book'); }
  }, [id]);
  const st = careerOf(s).lessons[id];
  const [note, setNote] = useState(st ? st.note : '');
  const [refl, setRefl] = useState(st ? st.refl : '');
  if (row && row.state === 'locked') {
    return (
      <Sheet onClose={onClose} label={x.t}>
        <SheetHead title={x.t} onClose={onClose} />
        <div class="note"><Icon name="lock" size={18} /><span>{row.why === 'pace' ? `Esta lección se abre ${whenTxt(row.opens, today)}: así la anterior tiene una semana de práctica real.` : row.why === 'exam' ? 'Se abre al aprobar la prueba del nivel anterior.' : 'Termina antes el reto de la lección anterior.'}</span></div>
        <button type="button" class="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => onTrack(x.track)}>Ver la ruta</button>
      </Sheet>
    );
  }
  const done = st && st.done;
  return (
    <Sheet onClose={onClose} label={x.t}>
      <SheetHead title={x.t} onClose={onClose} />
      <button type="button" class="link-btn" style={{ alignSelf: 'flex-start', minHeight: 30, color: color() }} onClick={() => onTrack(x.track)}><Icon name={t.icon} size={15} />{t.name} · nivel {x.level + 1}, {LEVELS[x.level]}</button>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{x.idea}</p>
      <div class="stack-xs">
        <span class="label">Cómo hacerlo</span>
        {x.pasos.map((p, i) => (
          <div key={i} class="row" style={{ alignItems: 'flex-start' }}>
            <span class="tile sm" style={{ background: soft(), color: color(), width: 28, height: 28, minWidth: 28, fontWeight: 800 }}>{i + 1}</span>
            <span class="small grow" style={{ paddingTop: 4 }}>{p}</span>
          </div>
        ))}
      </div>
      <div class="card tight" style={{ background: soft(), boxShadow: 'none', margin: 0 }}>
        <span class="tiny semi" style={{ color: color() }}>TU RETO ESTA SEMANA</span>
        <span class="semi">{x.reto}</span>
      </div>
      {!done ? (
        <div class="stack-sm">
          <div class="field"><label for="rt-n">Cuando lo apliques: ¿qué pasó?</label><textarea id="rt-n" class="input" rows={3} maxLength={600} value={note} onInput={(e) => setNote(e.currentTarget.value)} placeholder="Con quién, qué hiciste y cómo reaccionó" /></div>
          <button type="button" class="btn" onClick={() => { act((st2, d, ev) => completeReto(st2, id, note, d, ev)); toast(`Reto aplicado · +${XP.reto} XP y 3 de oro`, 'sparkle'); }}><Icon name="check" size={18} />Ya lo apliqué</button>
          <span class="tiny muted">Tienes la semana para aplicarlo. Leerla no basta: lo que te hace crecer es hacerlo en tu trabajo real.</span>
        </div>
      ) : (
        <div class="stack-xs">
          <div class="note tone-good" style={{ margin: 0 }}><Icon name="check" size={18} /><span>Reto aplicado el {fmtDay(done)}{st.note ? `: ${st.note}` : '.'}</span></div>
          <button type="button" class="link-btn" style={{ alignSelf: 'flex-start', minHeight: 30 }} onClick={async () => { if (await ask('¿Marcar el reto como no hecho?')) act((st2) => undoReto(st2, id)); }}>Deshacer</button>
        </div>
      )}
      <div class="field"><label for="rt-r">Para reflexionar: {x.preg}</label><textarea id="rt-r" class="input" rows={3} maxLength={800} value={refl} onInput={(e) => setRefl(e.currentTarget.value)} onBlur={() => { if (st && refl !== (st.refl || '')) { const first = !st.refl && refl.trim(); act((st2, d, ev) => saveReflection(st2, id, refl, d, ev)); toast(first ? `Reflexión guardada · +${XP.refl} XP` : 'Reflexión guardada', 'note'); } }} /></div>
    </Sheet>
  );
}

// ---------- Prueba de nivel ----------

function ExamSheet({ s, today, id, onClose }) {
  const ts = trackState(s, id, today);
  const [seed] = useState(() => 1 + ((careerOf(s).exams[`${id}:${ts.rank}`] || {}).tries || 0));
  const qs = useMemo(() => examFor(id, ts.rank, seed), [id, ts.rank, seed]);
  const [ans, setAns] = useState({});
  const [res, setRes] = useState(null);
  const t = TRACK[id];
  if (!res && !ts.examReady) return (<Sheet onClose={onClose} label="Prueba"><SheetHead title="Prueba de nivel" onClose={onClose} /><span class="small muted">{ts.finished ? `Ya eres ${ts.rankName} en ${t.name}.` : 'Termina primero las lecciones de este nivel.'}</span></Sheet>);
  const all = qs.every((_, i) => ans[i] != null);
  const send = () => {
    const level = ts.rank;
    const r = act((st, d, ev) => takeExam(st, id, level, qs.map((_, i) => ans[i]), d, ev, seed));
    setRes(r);
    if (r && r.pass) toast(`¡Subiste a ${RANKS[r.rank]} en ${t.name}!`, 'trophy');
  };
  return (
    <Sheet onClose={onClose} label={`Prueba de ${t.name}`}>
      <SheetHead title={`Prueba: ${LEVELS[res ? Math.max(0, res.rank - (res.pass ? 1 : 0)) : ts.rank]}`} onClose={onClose} />
      <span class="small muted">{t.name}. Aprueba sin fallos para subir a {RANKS[(res && res.pass ? res.rank - 1 : ts.rank) + 1]}.</span>
      {qs.map((q, i) => (
        <fieldset key={q.id} class="stack-xs" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend class="semi" style={{ marginBottom: 6 }}>{i + 1}. {q.q}</legend>
          {q.ops.map((o, j) => {
            const picked = ans[i] === j;
            const show = !!res;
            const ok = show && j === q.a;
            const bad = show && picked && j !== q.a;
            return (
              <button key={j} type="button" class="lrow" aria-pressed={picked ? 'true' : 'false'} disabled={show} onClick={() => setAns({ ...ans, [i]: j })}
                style={{ minHeight: 48, borderRadius: 12, padding: '8px 12px', border: `2px solid ${ok ? 'var(--good)' : bad ? 'var(--vit)' : picked ? color() : 'var(--line)'}`, marginBottom: 6, opacity: show && !ok && !bad ? 0.6 : 1 }}>
                <span class="small grow" style={{ textAlign: 'left' }}>{o}</span>
                {ok && <Icon name="check" size={16} />}{bad && <Icon name="close" size={16} />}
              </button>
            );
          })}
          {res && <span class="tiny muted">{res.right[i] ? 'Bien. ' : `Repasa «${q.lesson}». `}{q.why}</span>}
        </fieldset>
      ))}
      {!res && <button type="button" class="btn" disabled={!all} onClick={send}><Icon name="check" size={18} />Comprobar</button>}
      {res && res.pass && <div class="note tone-good"><Icon name="trophy" size={18} /><span>¡Aprobada! Ahora eres <b>{RANKS[res.rank]}</b> en {t.name}. Quedó en tus logros profesionales{res.rank < 4 ? ' y el siguiente nivel ya está abierto' : ''}.</span></div>}
      {res && !res.pass && (
        <>
          <div class="note tone-xp"><Icon name="info" size={18} /><span>{res.score} de {res.total}. Repasa la lección y vuelve a intentarlo cuando quieras: las opciones cambian de orden.</span></div>
          <button type="button" class="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={onClose}>Cerrar</button>
        </>
      )}
    </Sheet>
  );
}

// ---------- Progreso ----------

function Progress({ s, today, c, setSheet }) {
  const tr = assessTrend(s);
  const la = lastAssess(s);
  const due = assessDue(s, today);
  const sum = careerSummary(s, today);
  const any = tr.some((x) => x.last);
  return (
    <>
      <section class="card" aria-label="Autoevaluación">
        <div class="between-c"><h2 class="h2">Autoevaluación</h2>{la && <span class="tiny muted semi">Última: {fmtShort(la.day)}</span>}</div>
        <span class="small muted">Cada mes, puntúa del 1 al 5 cómo estás en cada competencia. Con el tiempo ves cuánto has crecido.</span>
        {due && <button type="button" class="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSheet({ kind: 'assess' })}><Icon name="chart" size={17} />{la ? 'Hacer la de este mes' : 'Hacer mi primera autoevaluación'}</button>}
        {!due && la && <button type="button" class="link-btn" style={{ alignSelf: 'flex-start', minHeight: 30 }} onClick={() => setSheet({ kind: 'assess' })}>Corregir la de este mes</button>}
        {any && (
          <div class="stack-sm" role="list" aria-label="Competencias">
            {tr.filter((x) => x.last).sort((a, b) => b.last.v - a.last.v).map((x) => (
              <div key={x.track.id} class="stack-xs" role="listitem" aria-label={`${x.track.name}: ${x.last.v} de 5${x.first && x.first !== x.last ? `, empezó en ${x.first.v}` : ''}`}>
                <div class="between-c"><span class="small semi">{x.track.name}</span><span class="small strong tab-num">{x.last.v}/5{x.change ? <span style={{ color: x.change > 0 ? 'var(--good-ink)' : 'var(--vit-ink)' }}> {x.change > 0 ? '+' : '−'}{Math.abs(x.change)}</span> : ''}</span></div>
                <div style={{ position: 'relative', height: 10, background: 'var(--soft)', borderRadius: 6 }} aria-hidden="true">
                  <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(x.last.v / 5) * 100}%`, background: color(), borderRadius: 6 }} />
                  {x.first && x.first !== x.last && <span title={`Empezaste en ${x.first.v}`} style={{ position: 'absolute', top: -3, bottom: -3, width: 3, left: `calc(${(x.first.v / 5) * 100}% - 2px)`, background: 'var(--ink)', borderRadius: 2 }} />}
                </div>
              </div>
            ))}
            {tr.some((x) => x.first && x.first !== x.last) && <span class="tiny muted">La raya marca dónde empezaste.</span>}
          </div>
        )}
      </section>

      <section class="card" aria-label="Rangos">
        <h2 class="h2">Tus rangos</h2>
        <div class="stack-xs">
          {TRACKS.map((t, i) => (
            <div key={t.id} class="between-c">
              <span class="row small semi" style={{ gap: 8 }}><Icon name={t.icon} size={16} />{t.name}</span>
              <span class="small strong" style={{ color: sum.ranks[i] ? color() : 'var(--muted)', whiteSpace: 'nowrap' }}>{RANKS[sum.ranks[i]]}</span>
            </div>
          ))}
        </div>
        <span class="tiny muted">{sum.lessonsDone} de {sum.total} lecciones con su reto · {sum.r28} retos en las últimas 4 semanas.</span>
      </section>

      <section class="card" aria-label="Ritmo">
        <h2 class="h2">Tu ritmo</h2>
        <div class="chips" role="group" aria-label="Ritmo">
          <TChip sm on={c.pace === 'semanal'} onClick={() => act((st) => setPace(st, 'semanal'))}>Una lección por semana</TChip>
          <TChip sm on={c.pace === 'libre'} onClick={() => act((st) => setPace(st, 'libre'))}>Libre</TChip>
        </div>
        <span class="tiny muted">{c.pace === 'semanal' ? 'Recomendado: cada idea se practica una semana en el trabajo antes de la siguiente.' : 'La siguiente lección se abre en cuanto terminas el reto.'}</span>
        <span class="label">Meta de retos por semana</span>
        <div class="chips" role="group" aria-label="Meta de retos por semana">
          {[1, 2, 3].map((n) => <TChip key={n} sm on={c.weekGoal === n} onClick={() => act((st) => setPace(st, c.pace, n))}>{n}</TChip>)}
        </div>
      </section>
    </>
  );
}

function AssessSheet({ s, today, onClose }) {
  const la = lastAssess(s);
  const [sc, setSc] = useState(() => ({ ...(la ? la.scores : {}) }));
  const [note, setNote] = useState('');
  const n = Object.keys(sc).length;
  return (
    <Sheet onClose={onClose} label="Autoevaluación">
      <SheetHead title="Autoevaluación del mes" onClose={onClose} />
      <div class="stack-xs">{SCALE.map(([v, l]) => <span key={v} class="tiny muted"><b>{v}</b> · {l}</span>)}</div>
      {TRACKS.map((t) => (
        <div key={t.id} class="stack-xs">
          <span class="small semi">{t.name}</span>
          <div class="chips" role="group" aria-label={t.name}>
            {SCALE.map(([v, l]) => <TChip key={v} sm on={sc[t.id] === v} label={`${t.name}: ${v}, ${l}`} onClick={() => setSc({ ...sc, [t.id]: v })}>{v}</TChip>)}
          </div>
        </div>
      ))}
      <div class="field"><label for="as-n">Nota (opcional)</label><input id="as-n" class="input" maxLength={400} value={note} onInput={(e) => setNote(e.currentTarget.value)} placeholder="Qué notaste este mes" /></div>
      <button type="button" class="btn" disabled={!n} onClick={() => { act((st, d, ev) => addAssessment(st, sc, note, d, ev)); toast('Autoevaluación guardada', 'chart'); onClose(); }}><Icon name="check" size={18} />Guardar{n < TRACKS.length ? ` (${n} de ${TRACKS.length})` : ''}</button>
    </Sheet>
  );
}

// ---------- Bitácora ----------

function Journal({ s, c, setSheet }) {
  const [f, setF] = useState('todo');
  const items = [
    ...c.log.map((x) => ({ ...x, type: 'case' })),
    ...c.feedback.map((x) => ({ ...x, type: 'feedback' })),
  ].filter((x) => f === 'todo' || (f === 'casos' ? x.type === 'case' : x.type === 'feedback')).sort((a, b) => (a.day < b.day ? 1 : -1));
  return (
    <>
      <div class="row wrap" style={{ gap: 8 }}>
        <button type="button" class="btn sm" onClick={() => setSheet({ kind: 'case' })}><Icon name="edit" size={17} />Situación</button>
        <button type="button" class="btn sm soft" onClick={() => setSheet({ kind: 'feedback' })}><Icon name="chat" size={17} />Feedback</button>
      </div>
      <div class="chips" role="group" aria-label="Qué ver">
        {[['todo', 'Todo'], ['casos', 'Situaciones'], ['fb', 'Feedback']].map(([k, l]) => <TChip key={k} sm on={f === k} onClick={() => setF(k)}>{l}</TChip>)}
      </div>
      {!items.length && <Empty icon="note">Anota situaciones reales que manejaste (qué pasó, qué hiciste, el resultado y lo que aprendiste) y el feedback que recibes. Es tu evidencia para la evaluación de desempeño y para entrevistas.</Empty>}
      {items.length > 0 && (
        <section class="card flush">
          {items.slice(0, 200).map((x) => (
            <button key={x.id} type="button" class="lrow" style={{ minHeight: 62 }} onClick={() => setSheet({ kind: x.type, item: x })}>
              <span class="tile sm" style={{ background: x.type === 'feedback' ? (x.kind === 'mejora' ? 'var(--xp-soft)' : 'var(--good-soft)') : soft(), color: x.type === 'feedback' ? (x.kind === 'mejora' ? 'var(--xp-ink)' : 'var(--good-ink)') : color() }}><Icon name={x.type === 'feedback' ? 'chat' : 'edit'} size={17} /></span>
              <span class="stack-xs grow" style={{ minWidth: 0 }}>
                <span class="semi clip">{x.type === 'case' ? x.sit : x.text}</span>
                <span class="tiny muted semi clip">{fmtShort(x.day)} · {x.type === 'case' ? 'Situación' : `${x.kind === 'mejora' ? 'Para mejorar' : 'Positivo'} · ${FROM[x.from] || ''}`}{x.track && TRACK[x.track] ? ` · ${TRACK[x.track].name}` : ''}</span>
              </span>
              <Icon name="right" size={15} />
            </button>
          ))}
        </section>
      )}
    </>
  );
}

function TrackSelect({ value, onChange, id }) {
  return (
    <select id={id} class="input" value={value} onChange={(e) => onChange(e.currentTarget.value)}>
      <option value="">Sin ruta</option>
      {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
    </select>
  );
}

function CaseSheet({ onClose, item, track = '' }) {
  const [p, setP] = useState(() => item || { track, sit: '', act: '', res: '', learn: '' });
  const set = (k) => (e) => setP({ ...p, [k]: e.currentTarget.value });
  const view = !!item;
  return (
    <Sheet onClose={onClose} label="Situación">
      <SheetHead title={view ? 'Situación' : 'Anotar una situación'} onClose={onClose} />
      {view ? (
        <div class="stack-sm">
          <span class="tiny muted semi">{fmtDay(item.day)}{item.track && TRACK[item.track] ? ` · ${TRACK[item.track].name}` : ''}</span>
          {[['Situación', item.sit], ['Qué hice', item.act], ['Resultado', item.res], ['Aprendizaje', item.learn]].filter(([, v]) => v).map(([l, v]) => <div key={l} class="stack-xs"><span class="label">{l}</span><span class="small">{v}</span></div>)}
          <button type="button" class="btn sm ghost" style={{ color: 'var(--vit-ink)', alignSelf: 'flex-start' }} onClick={async () => { if (await ask('¿Borrar esta situación?', { ok: 'Borrar', danger: true })) { act((st) => removeCase(st, item.id)); onClose(); } }}><Icon name="trash" size={16} />Borrar</button>
        </div>
      ) : (
        <>
          <div class="field"><label for="cs-t">Competencia</label><TrackSelect id="cs-t" value={p.track} onChange={(v) => setP({ ...p, track: v })} /></div>
          <div class="field"><label for="cs-s">¿Qué pasó?</label><textarea id="cs-s" class="input" rows={2} maxLength={600} value={p.sit} onInput={set('sit')} ref={focusOnMount} placeholder="Dos personas del equipo no se ponían de acuerdo con un caso" /></div>
          <div class="field"><label for="cs-a">¿Qué hiciste?</label><textarea id="cs-a" class="input" rows={2} maxLength={600} value={p.act} onInput={set('act')} /></div>
          <div class="field"><label for="cs-r">¿Cuál fue el resultado?</label><textarea id="cs-r" class="input" rows={2} maxLength={600} value={p.res} onInput={set('res')} placeholder="Con un dato si puedes: tiempo, casos, satisfacción" /></div>
          <div class="field"><label for="cs-l">¿Qué aprendiste?</label><input id="cs-l" class="input" maxLength={400} value={p.learn} onInput={set('learn')} /></div>
          <button type="button" class="btn" disabled={!p.sit.trim()} onClick={() => { act((st, d, ev) => addCase(st, p, d, ev)); toast(`Situación guardada · +${XP.case} XP`, 'edit'); onClose(); }}><Icon name="check" size={18} />Guardar</button>
        </>
      )}
    </Sheet>
  );
}

function FeedbackSheet({ onClose, item }) {
  const [p, setP] = useState(() => item || { from: 'jefe', who: '', track: '', kind: 'positivo', text: '', action: '' });
  const set = (k) => (e) => setP({ ...p, [k]: e.currentTarget.value });
  const view = !!item;
  return (
    <Sheet onClose={onClose} label="Feedback">
      <SheetHead title={view ? 'Feedback recibido' : 'Anotar feedback'} onClose={onClose} />
      {view ? (
        <div class="stack-sm">
          <span class="tiny muted semi">{fmtDay(item.day)} · {FROM[item.from]}{item.who ? ` (${item.who})` : ''}{item.track && TRACK[item.track] ? ` · ${TRACK[item.track].name}` : ''}</span>
          <span class={`chip sm ${item.kind === 'mejora' ? 'tone-xp' : 'tone-good'}`} style={{ alignSelf: 'flex-start' }}>{item.kind === 'mejora' ? 'Para mejorar' : 'Positivo'}</span>
          <span>{item.text}</span>
          {item.action && <div class="stack-xs"><span class="label">Qué haré con esto</span><span class="small">{item.action}</span></div>}
          <button type="button" class="btn sm ghost" style={{ color: 'var(--vit-ink)', alignSelf: 'flex-start' }} onClick={async () => { if (await ask('¿Borrar este feedback?', { ok: 'Borrar', danger: true })) { act((st) => removeFeedback(st, item.id)); onClose(); } }}><Icon name="trash" size={16} />Borrar</button>
        </div>
      ) : (
        <>
          <div class="chips" role="group" aria-label="Tipo">
            <TChip sm on={p.kind === 'positivo'} onClick={() => setP({ ...p, kind: 'positivo' })}>Positivo</TChip>
            <TChip sm on={p.kind === 'mejora'} onClick={() => setP({ ...p, kind: 'mejora' })}>Para mejorar</TChip>
          </div>
          <span class="label">¿De quién?</span>
          <div class="chips" role="group" aria-label="De quién">{FEEDBACK_FROM.map(([k, l]) => <TChip key={k} sm on={p.from === k} onClick={() => setP({ ...p, from: k })}>{l}</TChip>)}</div>
          <div class="field"><label for="fb-w">Nombre o cargo (opcional)</label><input id="fb-w" class="input" maxLength={60} value={p.who} onInput={set('who')} /></div>
          <div class="field"><label for="fb-x">¿Qué te dijeron?</label><textarea id="fb-x" class="input" rows={3} maxLength={600} value={p.text} onInput={set('text')} ref={focusOnMount} /></div>
          <div class="field"><label for="fb-t">Competencia</label><TrackSelect id="fb-t" value={p.track} onChange={(v) => setP({ ...p, track: v })} /></div>
          <div class="field"><label for="fb-a">¿Qué harás con esto?</label><input id="fb-a" class="input" maxLength={300} value={p.action} onInput={set('action')} placeholder={p.kind === 'mejora' ? 'Un cambio concreto' : 'Seguir haciéndolo en…'} /></div>
          <button type="button" class="btn" disabled={!p.text.trim()} onClick={() => { act((st, d, ev) => addFeedback(st, p, d, ev)); toast(`Feedback guardado · +${XP.feedback} XP`, 'chat'); onClose(); }}><Icon name="check" size={18} />Guardar</button>
        </>
      )}
    </Sheet>
  );
}

// ---------- Mi equipo ----------

const STATE_TXT = (t, today) => (t.state === 'late' ? `${t.never ? 'Primera reunión atrasada' : 'Atrasada'} ${plural(t.late, 'día', 'días')}` : t.state === 'today' ? 'Toca hoy' : `${t.never ? 'Primera reunión' : 'Próxima'}: ${whenTxt(t.due, today)}`);

function Team({ s, today, setSheet }) {
  const list = teamStatus(s, today);
  return (
    <>
      <section class="card" aria-label="Reuniones uno a uno">
        <h2 class="h2">Reuniones uno a uno</h2>
        <span class="small muted">Agrega a las personas que diriges (o que acompañas) y cada cuánto quieres reunirte con cada una. Te aviso cuando toque y guardas de qué hablaron y lo que acordaron.</span>
        <button type="button" class="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSheet({ kind: 'newMember' })}><Icon name="plus" size={17} />Agregar persona</button>
      </section>
      {list.length > 0 && (
        <section class="card flush" aria-label="Mi equipo">
          {list.map((t) => (
            <button key={t.m.id} type="button" class="lrow" style={{ minHeight: 62 }} onClick={() => setSheet({ kind: 'member', id: t.m.id })}>
              <span class="tile sm" style={{ background: t.state === 'late' ? 'var(--xp-soft)' : soft(), color: t.state === 'late' ? 'var(--xp-ink)' : color(), fontWeight: 800 }}>{t.m.name.trim()[0].toUpperCase()}</span>
              <span class="stack-xs grow" style={{ minWidth: 0 }}>
                <span class="semi clip">{t.m.name}{t.m.role ? <span class="muted"> · {t.m.role}</span> : null}</span>
                <span class="tiny semi" style={{ color: t.state === 'late' ? 'var(--vit-ink)' : 'var(--muted)' }}>{STATE_TXT(t, today)}</span>
              </span>
              <Icon name="right" size={15} />
            </button>
          ))}
        </section>
      )}
      {list.length > 0 && (
        <section class="card" aria-label="Guía">
          <h2 class="h2">Para tu próxima reunión</h2>
          <span class="small">1. ¿Qué tienes en mente esta semana?</span>
          <span class="small">2. ¿Qué te está frenando y cómo te puedo ayudar?</span>
          <span class="small">3. ¿Cómo vas con tu meta de crecimiento?</span>
          <span class="tiny muted">Deja que la persona hable primero. Cierra con un compromiso de cada lado.</span>
        </section>
      )}
    </>
  );
}

function MemberForm({ onClose, m = null }) {
  const [p, setP] = useState(() => (m ? { name: m.name, role: m.role, every: m.every, goal: m.goal } : { name: '', role: '', every: 14, goal: '' }));
  const set = (k) => (e) => setP({ ...p, [k]: e.currentTarget.value });
  return (
    <Sheet onClose={onClose} label="Persona">
      <SheetHead title={m ? 'Editar' : 'Agregar persona'} onClose={onClose} />
      <div class="field"><label for="tm-n">Nombre</label><input id="tm-n" class="input" maxLength={60} value={p.name} onInput={set('name')} ref={focusOnMount} /></div>
      <div class="field"><label for="tm-r">Cargo (opcional)</label><input id="tm-r" class="input" maxLength={60} value={p.role} onInput={set('role')} /></div>
      <span class="label">Reunión uno a uno</span>
      <div class="chips" role="group" aria-label="Cada cuánto">{ONE_ON_ONE_EVERY.map(([v, l]) => <TChip key={v} sm on={Number(p.every) === v} onClick={() => setP({ ...p, every: v })}>{l}</TChip>)}</div>
      <div class="field"><label for="tm-g">Su meta de crecimiento (opcional)</label><input id="tm-g" class="input" maxLength={200} value={p.goal} onInput={set('goal')} placeholder="Ej. liderar un proyecto, mejorar sus presentaciones" /></div>
      <button type="button" class="btn" disabled={!p.name.trim()} onClick={() => { act((st, d) => (m ? updateMember(st, m.id, p) : addMember(st, p, d))); toast(m ? 'Guardado' : `${p.name.trim()} agregada a tu equipo`, 'people'); onClose(); }}><Icon name="check" size={18} />Guardar</button>
    </Sheet>
  );
}

function MemberSheet({ s, today, id, onClose }) {
  const t = teamStatus(s, today).find((x) => x.m.id === id);
  const [edit, setEdit] = useState(false);
  const [p, setP] = useState({ text: '', next: '', toTodo: true, mood: null });
  if (!t) return null;
  if (edit) return <MemberForm m={t.m} onClose={() => setEdit(false)} />;
  const m = t.m;
  return (
    <Sheet onClose={onClose} label={m.name}>
      <SheetHead title={m.name} onClose={onClose} />
      <span class="small muted">{m.role ? `${m.role} · ` : ''}{(ONE_ON_ONE_EVERY.find(([v]) => v === m.every) || [0, ''])[1].toLowerCase()} · {STATE_TXT(t, today)}</span>
      {m.goal && <div class="note" style={{ margin: 0 }}><Icon name="target" size={18} /><span><b>Su meta:</b> {m.goal}</span></div>}
      <div class="card tight" style={{ boxShadow: 'none', background: 'var(--soft)', margin: 0 }}>
        <span class="strong">Registrar reunión de hoy</span>
        <div class="field"><label for="oo-t">¿De qué hablaron?</label><textarea id="oo-t" class="input" rows={3} maxLength={800} value={p.text} onInput={(e) => setP({ ...p, text: e.currentTarget.value })} /></div>
        <div class="field"><label for="oo-n">Compromiso acordado (opcional)</label><input id="oo-n" class="input" maxLength={200} value={p.next} onInput={(e) => setP({ ...p, next: e.currentTarget.value })} placeholder="Ej. revisar su carga de casos" /></div>
        {p.next.trim() && <label class="row small" style={{ gap: 8 }}><input type="checkbox" checked={p.toTodo} onChange={() => setP({ ...p, toTodo: !p.toTodo })} style={{ width: 22, height: 22, accentColor: 'var(--ink)', margin: 0 }} />Agregarlo a mis pendientes</label>}
        <span class="label">¿Cómo la viste?</span>
        <div class="chips" role="group" aria-label="Cómo la viste">{[[1, 'Muy mal'], [2, 'Mal'], [3, 'Normal'], [4, 'Bien'], [5, 'Muy bien']].map(([v, l]) => <TChip key={v} sm on={p.mood === v} onClick={() => setP({ ...p, mood: p.mood === v ? null : v })}>{l}</TChip>)}</div>
        <button type="button" class="btn" onClick={() => { act((st, d, ev) => logOneOnOne(st, id, p, d, ev)); toast(`Reunión guardada · +${XP.oneOnOne} XP`, 'people'); setP({ text: '', next: '', toTodo: true, mood: null }); }}><Icon name="check" size={18} />Guardar reunión</button>
      </div>
      {m.notes.length > 0 && (
        <div class="stack-sm">
          <span class="label">Reuniones anteriores</span>
          {m.notes.slice(0, 12).map((n) => (
            <div key={n.id} class="stack-xs" style={{ borderTop: '1px solid var(--line)', paddingTop: 8 }}>
              <span class="tiny muted semi">{fmtDay(n.day)}{n.mood ? ` · la viste ${['', 'muy mal', 'mal', 'normal', 'bien', 'muy bien'][n.mood]}` : ''}</span>
              {n.text && <span class="small">{n.text}</span>}
              {n.next && <span class="small"><b>Acordado:</b> {n.next}</span>}
            </div>
          ))}
        </div>
      )}
      <div class="row wrap" style={{ gap: 8 }}>
        <button type="button" class="btn sm ghost" onClick={() => setEdit(true)}><Icon name="edit" size={16} />Editar</button>
        <button type="button" class="btn sm ghost" style={{ color: 'var(--vit-ink)' }} onClick={async () => { if (await ask(`¿Quitar a ${m.name} y sus notas?`, { ok: 'Quitar', danger: true })) { act((st) => removeMember(st, id)); onClose(); } }}><Icon name="trash" size={16} />Quitar</button>
      </div>
    </Sheet>
  );
}

// ---------- Tarjeta en el área de trabajo ----------

export function CareerCard({ s, today }) {
  const c = careerOf(s);
  const next = careerNext(s, today)[0];
  const sum = careerSummary(s, today);
  return (
    <a href="#/carrera" class="card" style={{ textDecoration: 'none', color: 'var(--ink)' }} aria-label="Crecimiento laboral">
      <div class="row">
        <span class="tile" style={{ background: soft(), color: color() }}><Icon name="compass" /></span>
        <span class="stack-xs grow" style={{ minWidth: 0 }}>
          <span class="strong">Crecimiento laboral</span>
          <span class="small muted">{c.focus.length ? `${c.focus.map((k) => TRACK[k].name).join(', ')}${sum.streak.n ? ` · ${plural(sum.streak.n, 'semana seguida', 'semanas seguidas')}` : ''}` : 'Liderazgo, manejo de equipos, comunicación y más, una lección por semana'}</span>
        </span>
        <Icon name="right" size={18} />
      </div>
      {next && <span class="small"><b>{next.title}</b>{next.k.startsWith('leer') || next.k.startsWith('foco') ? '' : ` — ${next.why}`}</span>}
    </a>
  );
}
