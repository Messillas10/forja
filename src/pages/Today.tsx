import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MacroBar } from '../components/food'
import { Icon, type IconName } from '../components/icons'
import { cap } from '../components/ui'
import { db, getActiveWorkout, getSetting, startWorkout } from '../db'
import { ACTIVITY, fmtMin, pace } from '../lib/cardio'
import { loadDayContext, toggleCheck } from '../lib/day'
import { DAY_TYPE_LABEL, dayKey, fmt, fmt1, shiftDay, sum } from '../lib/nutrition'
import { nextRoutine } from '../lib/routines'
import { normalizeWeek, weekdayIdx, type DayPlan } from '../lib/week'

const SLEEP_H = [5, 6, 6.5, 7, 7.5, 8, 8.5, 9]
/** Su botella es de 1 L; un vaso en cada comida. */
const BOTTLE_ML = 1000
const GLASS_ML = 250
const litres = (ml: number) => (ml / 1000).toLocaleString('es', { maximumFractionDigits: 2 })

/** Pantalla de inicio: lo siguiente que toca, en grande, y el día entero como una línea temporal. */
export default function Today() {
  const day = dayKey()
  const navigate = useNavigate()
  const [editSleep, setEditSleep] = useState(false)
  const data = useLiveQuery(async () => {
    const [ctx, entries, checks, active, lastWeight, weekActs, weekGym, weekChecks, routines, workouts, week] = await Promise.all([
      loadDayContext(day),
      db.entries.where('day').equals(day).toArray(),
      db.checks.where('day').equals(day).toArray(),
      getActiveWorkout(),
      db.bodyweights.orderBy('date').last(),
      db.activities.where('startedAt').above(Date.now() - 7 * 86400000).count(),
      db.workouts.where('startedAt').above(Date.now() - 7 * 86400000).filter((w) => !!w.endedAt).count(),
      db.checks.where('day').between(shiftDay(day, -6), day, true, true).filter((c) => c.key === 'movilidad').count(),
      db.routines.toArray(),
      db.workouts.toArray(),
      getSetting<unknown>('semana', null),
    ])
    return {
      ctx, entries, checks: new Map(checks.map((c) => [c.key, c])), active, lastWeight, weekActs, weekGym, weekChecks,
      next: nextRoutine(routines, workouts), week: normalizeWeek(week),
    }
  }, [day])

  const date = cap(new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }))

  // Mientras abre la base de datos se ve la estructura, nunca una pantalla en blanco.
  if (!data) {
    return (
      <div className="page" aria-busy="true">
        <header className="today-head">
          <p className="muted small">{date}</p>
          <h1 className="display title">Hoy</h1>
        </header>
        <div className="next skeleton" />
        <p className="muted small">Cargando tu día…</p>
      </div>
    )
  }

  const { ctx, entries, checks } = data
  const t = sum(entries)
  const has = (k: string) => checks.has(k)
  const sleep = checks.get('sueno')?.value as number | undefined
  const quality = checks.get('sueno_calidad')?.value as number | undefined
  const gymDone = ctx.workouts.filter((w) => w.endedAt)
  const proteinLeft = Math.max(0, ctx.goal.p - t.p)

  // Qué toca hoy: el tipo de día elegido a mano manda; si no, la semana tipo (Herramientas).
  const idx = weekdayIdx()
  const plan: DayPlan = data.week[idx]
  const wantGym = ctx.manual ? ctx.type === 'fuerza' || ctx.type === 'doble' : plan.kind === 'fuerza'
  const wantCardio = ctx.manual ? ctx.type === 'cardio' || ctx.type === 'doble' : plan.kind === 'cardio'
  const cardioAct = plan.act ?? 'carrera'
  const cardioName = (!ctx.manual && plan.label) || ACTIVITY[cardioAct].label
  const describe = (p: DayPlan) => p.kind === 'fuerza' ? (data.next?.name ?? 'fuerza') : p.kind === 'cardio' ? (p.label || ACTIVITY[p.act ?? 'carrera'].label) : 'descanso'
  const tomorrow = describe(data.week[(idx + 1) % 7])
  const doneNames = [...gymDone.map((w) => w.name), ...ctx.acts.map((a) => ACTIVITY[a.type].label)]

  async function setSleep(key: 'sueno' | 'sueno_calidad', value: number) {
    const id = `${day}:${key}`
    if (checks.get(key)?.value === value) await db.checks.delete(id)
    else await db.checks.put({ id, day, key, value, at: Date.now() })
  }
  // Agua: más los días de entreno (se suda más). 2 L de bebida ≈ referencia EFSA de ~2,5 L totales con la comida.
  const water = (checks.get('agua')?.value as number | undefined) ?? 0
  const waterGoal = wantGym || wantCardio || gymDone.length > 0 || ctx.acts.length > 0 ? 2500 : 2000
  async function addWater(ml: number) {
    const v = Math.max(0, water + ml)
    if (!v) await db.checks.delete(`${day}:agua`)
    else await db.checks.put({ id: `${day}:agua`, day, key: 'agua', value: v, at: Date.now() })
  }
  async function start() {
    await startWorkout(data!.next)
    navigate('/entreno')
  }

  // Lo siguiente: un único bloque con el color de «actúa ahora».
  let next: ReactNode
  if (data.active) {
    next = (
      <section className="next" aria-labelledby="next-h">
        <p className="next-kicker">Entreno en curso</p>
        <h2 id="next-h" className="display next-name">{data.active.name}</h2>
        <Link to="/entreno" className="btn primary lg block-w"><Icon name="play" />Continuar entreno</Link>
      </section>
    )
  } else if (wantGym && !gymDone.length && data.next) {
    next = (
      <section className="next" aria-labelledby="next-h">
        <p className="next-kicker">Te toca</p>
        <h2 id="next-h" className="display next-name">{data.next.name}</h2>
        <p className="next-meta">{data.next.exercises.length} ejercicios{wantCardio && !ctx.acts.length ? ` y ${cardioName.toLowerCase()}` : ''}</p>
        <button className="btn primary lg block-w" onClick={start}><Icon name="play" />Empezar</button>
      </section>
    )
  } else if (wantCardio && !ctx.acts.length) {
    next = (
      <section className="next" aria-labelledby="next-h">
        <p className="next-kicker">Te toca</p>
        <h2 id="next-h" className="display next-name">{cardioName}</h2>
        {cardioAct === 'carrera' && <p className="next-meta">Suave: que puedas hablar en frases.</p>}
        <Link to="/cardio" state={{ nueva: cardioAct }} className="btn primary lg block-w"><Icon name="plus" />Apuntar {ACTIVITY[cardioAct].label.toLowerCase()}</Link>
      </section>
    )
  } else if (wantGym && !data.next && !doneNames.length) {
    next = (
      <section className="next" aria-labelledby="next-h">
        <p className="next-kicker">Para empezar</p>
        <h2 id="next-h" className="display next-name">Crea tu primera rutina</h2>
        <Link to="/rutinas/nueva" className="btn primary lg block-w">Crear rutina</Link>
      </section>
    )
  } else if (doneNames.length) {
    next = (
      <section className="next calm" aria-labelledby="next-h">
        <p className="next-kicker">Hecho: {doneNames.join(', ')}</p>
        <h2 id="next-h" className="display next-name">{proteinLeft > 0 ? <>Faltan <span className="num">{fmt(proteinLeft)}</span> g de proteína</> : 'Día completo'}</h2>
        <Link to="/comida" className="btn outline block-w">{proteinLeft > 0 ? 'Apuntar comida' : 'Ver la comida de hoy'}</Link>
      </section>
    )
  } else {
    next = (
      <section className="next calm" aria-labelledby="next-h">
        <p className="next-kicker">Día de descanso</p>
        <h2 id="next-h" className="display next-name">Recupera</h2>
        <p className="next-meta">{!ctx.manual && plan.label ? `${plan.label}. ` : ''}Mañana toca {tomorrow}.</p>
        {data.next && <button className="btn outline block-w" onClick={start}><Icon name="play" />Entrenar igualmente: {data.next.name}</button>}
      </section>
    )
  }

  return (
    <div className="page">
      <header className="today-head">
        <div className="row between">
          <p className="muted small">{date}</p>
          <Link to="/herramientas" className="icon-btn" aria-label="Herramientas y ajustes"><Icon name="tools" /></Link>
        </div>
        <div className="row between">
          <h1 className="display title">Hoy</h1>
          {(ctx.manual || ctx.workouts.length > 0 || ctx.acts.length > 0) && <span className="tag">Día de {DAY_TYPE_LABEL[ctx.type].toLowerCase()}</span>}
        </div>
      </header>

      {next}

      <section className="section" aria-labelledby="day-h">
        <h2 id="day-h" className="h2">Tu día</h2>
        <ol className="timeline">
          <Step icon="moon" done={sleep != null} title="Sueño" detail={sleep != null ? `${sleep.toLocaleString('es')}${sleep === 9 ? '+' : ''} h${quality ? `, calidad ${quality} de 5` : ''}` : 'Anoche: apunta cuánto dormiste'}
            action={sleep != null && quality != null && !editSleep ? <button className="btn quiet sm" onClick={() => setEditSleep(true)}>Cambiar</button> : undefined}>
            {(sleep == null || quality == null || editSleep) && (
              <div className="stack">
                <div className="chips" role="group" aria-label="Horas dormidas">
                  {SLEEP_H.map((h) => <button key={h} className={`chip${sleep === h ? ' on' : ''}`} aria-pressed={sleep === h} onClick={() => setSleep('sueno', h)}>{h.toLocaleString('es')}{h === 9 ? '+' : ''} h</button>)}
                </div>
                <div className="chips" role="group" aria-label="Cómo has descansado, de 1 (fatal) a 5 (genial)">
                  {[1, 2, 3, 4, 5].map((q) => <button key={q} className={`chip${quality === q ? ' on' : ''}`} aria-pressed={quality === q} onClick={() => { setSleep('sueno_calidad', q); setEditSleep(false) }}>{q}{q === 1 ? ' fatal' : q === 5 ? ' genial' : ''}</button>)}
                </div>
              </div>
            )}
            {sleep != null && sleep < 7 && <p className="small warn-text">Menos de 7 h: hoy prioriza recuperar (siesta corta, acostarte antes) antes que meter más carga.</p>}
          </Step>
          <Step icon="pill" done={has('creatina')} title="Creatina" detail="4 g, con el desayuno" onToggle={() => toggleCheck(day, 'creatina')} />
          <Step icon="drop" done={water >= waterGoal} title="Agua" detail={`${litres(water)} de ${litres(waterGoal)} L`}>
            <div className="chips" role="group" aria-label="Apuntar agua">
              <button className="chip" onClick={() => addWater(BOTTLE_ML)}>+ Botella (1 L)</button>
              <button className="chip" onClick={() => addWater(GLASS_ML)}>+ Vaso</button>
              {water > 0 && <button className="chip" onClick={() => addWater(-GLASS_ML)} aria-label="Quitar un vaso">−</button>}
            </div>
            {water < waterGoal && <p className="tiny muted">Botella 1: de clase al gimnasio. Botella 2: del gimnasio a la noche. Un vaso en cada comida.</p>}
          </Step>
          {(wantGym || data.active || gymDone.length > 0) && (
            <Step icon="train" done={gymDone.length > 0} title="Fuerza" to="/fuerza"
              detail={data.active ? `En curso: ${data.active.name}` : gymDone.map((w) => `Hecho: ${w.name}`).join(', ') || (data.next ? `Toca ${data.next.name}` : 'Crea una rutina')} />
          )}
          {(wantCardio || ctx.acts.length > 0) && (
            <Step icon="run" done={ctx.acts.length > 0} title="Cardio" to="/cardio"
              detail={ctx.acts.map((a) => `${ACTIVITY[a.type].label} ${fmtMin(a.minutes)}${a.km ? `, ${fmt1(a.km)} km` : ''}${pace(a) ? `, ${pace(a)}/km` : ''}`).join(', ') || `Toca ${cardioName.toLowerCase()}`} />
          )}
          <Step icon="food" done={ctx.goal.p > 0 && t.p >= ctx.goal.p} title="Comida" to="/comida"
            detail={entries.length ? `${fmt(t.kcal)} de ${fmt(ctx.goal.kcal)} kcal` : 'Apunta tu primera comida'}>
            <Link to="/comida" className="macros-link" aria-label="Ver y añadir comida">
              <MacroBar label="Proteína" value={t.p} goal={ctx.goal.p} strong />
            </Link>
          </Step>
          <Step icon="stretch" done={has('movilidad')} title="Movilidad" detail="10–15 minutos" onToggle={() => toggleCheck(day, 'movilidad')} last />
        </ol>
      </section>

      <Link to="/ia" className="ai-card">
        <Icon name="spark" />
        <div className="grow">
          <div style={{ fontWeight: 700 }}>Pregunta a tu IA</div>
          <div className="tiny">Con todos tus datos: fuerza, cardio, comida y descanso</div>
        </div>
        <Icon name="chev" className="chev" />
      </Link>

      <section className="section" aria-labelledby="week-h">
        <h2 id="week-h" className="h2">Últimos 7 días</h2>
        <div className="figures">
          <div className="figure"><b>{data.weekGym}</b><span>{data.weekGym === 1 ? 'sesión' : 'sesiones'} de fuerza</span></div>
          <div className="figure"><b>{data.weekActs}</b><span>de cardio</span></div>
          <div className="figure"><b>{data.weekChecks}<small>/7</small></b><span>días de movilidad</span></div>
          <div className="figure"><b>{data.lastWeight ? fmt1(data.lastWeight.kg) : '—'}{data.lastWeight && <small> kg</small>}</b><span>último peso</span></div>
        </div>
      </section>
    </div>
  )
}

/** Un paso de la línea temporal. Con `to` lleva a su sección; con `onToggle` es una casilla. */
function Step({ icon, title, detail, done, to, onToggle, action, last, children }: {
  icon: IconName; title: string; detail: string; done: boolean; to?: string; onToggle?: () => void
  action?: ReactNode; last?: boolean; children?: ReactNode
}) {
  const head = (
    <>
      <span className="step-icon" aria-hidden="true"><Icon name={icon} /></span>
      <span className="grow">
        <span className="today-what">{title}</span>
        <span className="tiny muted step-detail">{detail}</span>
      </span>
      {to && <Icon name="chev" className="chev" />}
    </>
  )
  return (
    <li className={`step${done ? ' done' : ''}${last ? ' last' : ''}`}>
      <span className="node" aria-hidden="true">{done && <Icon name="check" />}</span>
      <div className="step-body">
        {onToggle ? (
          <button className="step-head" onClick={onToggle} aria-pressed={done}>{head}</button>
        ) : to ? (
          <Link to={to} className="step-head">{head}<span className="sr-only">{done ? ' (hecho)' : ''}</span></Link>
        ) : (
          <div className="step-head">{head}{action}</div>
        )}
        {children}
      </div>
    </li>
  )
}
