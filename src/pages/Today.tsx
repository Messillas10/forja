import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { MacroBar } from '../components/food'
import { Icon } from '../components/icons'
import { cap } from '../components/ui'
import { db, getActiveWorkout } from '../db'
import { ACTIVITY, fmtMin } from '../lib/cardio'
import { loadDayContext, toggleCheck } from '../lib/day'
import { DAY_TYPE_LABEL, dayKey, fmt, fmt1, shiftDay, sum } from '../lib/nutrition'

const SLEEP_H = [5, 6, 6.5, 7, 7.5, 8, 8.5, 9]

/** Pantalla de inicio: el día entero en una columna. */
export default function Today() {
  const day = dayKey()
  const data = useLiveQuery(async () => {
    const [ctx, entries, checks, active, lastWeight, weekActs, weekGym, weekChecks] = await Promise.all([
      loadDayContext(day),
      db.entries.where('day').equals(day).toArray(),
      db.checks.where('day').equals(day).toArray(),
      getActiveWorkout(),
      db.bodyweights.orderBy('date').last(),
      db.activities.where('startedAt').above(Date.now() - 7 * 86400000).count(),
      db.workouts.where('startedAt').above(Date.now() - 7 * 86400000).filter((w) => !!w.endedAt).count(),
      db.checks.where('day').between(shiftDay(day, -6), day, true, true).filter((c) => c.key === 'movilidad').count(),
    ])
    return { ctx, entries, checks: new Map(checks.map((c) => [c.key, c])), active, lastWeight, weekActs, weekGym, weekChecks }
  }, [day])
  if (!data) return null
  const { ctx, entries, checks } = data
  const t = sum(entries)
  const has = (k: string) => checks.has(k)
  const sleep = checks.get('sueno')?.value as number | undefined
  const quality = checks.get('sueno_calidad')?.value as number | undefined
  const hour = new Date().getHours()
  const hello = hour < 6 ? 'Buenas noches' : hour < 13 ? 'Buenos días' : hour < 21 ? 'Buenas tardes' : 'Buenas noches'

  async function setSleep(key: 'sueno' | 'sueno_calidad', value: number) {
    const id = `${day}:${key}`
    if (checks.get(key)?.value === value) await db.checks.delete(id)
    else await db.checks.put({ id, day, key, value, at: Date.now() })
  }

  return (
    <div className="page">
      <div className="section-head">
        <div>
          <p className="muted small">{cap(new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
          <h1 className="display title">{hello}</h1>
        </div>
        <Link to="/herramientas" className="icon-btn" aria-label="Herramientas y ajustes"><Icon name="tools" /></Link>
      </div>

      <Link to="/ia" className="ai-card">
        <Icon name="spark" />
        <div className="grow">
          <div style={{ fontWeight: 700 }}>Pregunta a tu IA</div>
          <div className="tiny">Con todos tus datos: fuerza, cardio, comida y descanso</div>
        </div>
        <Icon name="chev" className="chev" />
      </Link>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">Hoy</h2>
          <span className="tag">Día de {DAY_TYPE_LABEL[ctx.type].toLowerCase()}</span>
        </div>
        <div className="list today-list">
          <Link to="/fuerza" className="list-row">
            <Icon name="train" />
            <div className="grow">
              <div className="today-what">Fuerza</div>
              <div className="tiny muted">
                {data.active ? `En curso: ${data.active.name}` : ctx.workouts.filter((w) => w.endedAt).map((w) => `Hecho: ${w.name}`).join(', ') || 'Sin entreno hoy'}
              </div>
            </div>
            {ctx.workouts.some((w) => w.endedAt) && <span className="tick" aria-label="Hecho"><Icon name="check" /></span>}
          </Link>
          <Link to="/cardio" className="list-row">
            <Icon name="run" />
            <div className="grow">
              <div className="today-what">Cardio</div>
              <div className="tiny muted">{ctx.acts.map((a) => `${ACTIVITY[a.type].label} ${fmtMin(a.minutes)}${a.km ? `, ${fmt1(a.km)} km` : ''}`).join(' · ') || 'Nada apuntado'}</div>
            </div>
            {ctx.acts.length > 0 && <span className="tick" aria-label="Hecho"><Icon name="check" /></span>}
          </Link>
          <CheckRow label="Movilidad" hint="10–15 minutos" on={has('movilidad')} onToggle={() => toggleCheck(day, 'movilidad')} />
          <CheckRow label="Creatina" hint="4 g" on={has('creatina')} onToggle={() => toggleCheck(day, 'creatina')} />
        </div>
      </section>

      <Link to="/comida" className="block" aria-label="Comida de hoy">
        <div className="row between">
          <h2 className="h2">Comida</h2>
          <span className="small muted">{fmt(t.kcal)} / {fmt(ctx.goal.kcal)} kcal</span>
        </div>
        <MacroBar label="Proteína" value={t.p} goal={ctx.goal.p} strong />
        <MacroBar label="Calorías" value={t.kcal} goal={ctx.goal.kcal} unit="kcal" />
        <span className="small" style={{ color: 'var(--ember)', fontWeight: 650 }}>{entries.length ? 'Ver y añadir' : 'Apunta tu primera comida'}</span>
      </Link>

      <section className="block">
        <div className="row between">
          <h2 className="h2">Descanso</h2>
          <span className="small muted">Anoche</span>
        </div>
        <div className="stack tiny muted">
          Horas dormidas
          <div className="chips">
            {SLEEP_H.map((h) => <button key={h} className={`chip${sleep === h ? ' on' : ''}`} onClick={() => setSleep('sueno', h)}>{h.toLocaleString('es')}{h === 9 ? '+' : ''}</button>)}
          </div>
        </div>
        <div className="stack tiny muted">
          Cómo has descansado (1 fatal · 5 genial)
          <div className="chips">
            {[1, 2, 3, 4, 5].map((q) => <button key={q} className={`chip${quality === q ? ' on' : ''}`} onClick={() => setSleep('sueno_calidad', q)}>{q}</button>)}
          </div>
        </div>
        {sleep != null && sleep < 7 && <p className="small" style={{ color: 'var(--warn)' }}>Menos de 7 h: hoy prioriza recuperar (siesta corta, acostarte antes) antes que meter más carga.</p>}
      </section>

      <section className="section">
        <h2 className="h2">Últimos 7 días</h2>
        <div className="figures">
          <div className="figure"><b>{data.weekGym}</b><span>fuerza</span></div>
          <div className="figure"><b>{data.weekActs}</b><span>cardio</span></div>
          <div className="figure"><b>{data.weekChecks}/7</b><span>movilidad</span></div>
          <div className="figure"><b>{data.lastWeight ? fmt1(data.lastWeight.kg) : '—'}</b><span>kg (último)</span></div>
        </div>
      </section>
    </div>
  )
}

function CheckRow({ label, hint, on, onToggle }: { label: string; hint: string; on: boolean; onToggle: () => void }) {
  return (
    <button className="list-row" onClick={onToggle} aria-pressed={on}>
      <span className={`check-box${on ? ' on' : ''}`} aria-hidden="true">{on && <Icon name="check" />}</span>
      <div className="grow">
        <div className="today-what">{label}</div>
        <div className="tiny muted">{hint}</div>
      </div>
    </button>
  )
}
