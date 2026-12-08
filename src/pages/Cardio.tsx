import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '../components/icons'
import { Figure, Sheet } from '../components/ui'
import { db } from '../db'
import { ACTIVITY, fmtMin, pace, riegel } from '../lib/cardio'
import { parseGpx } from '../lib/gpx'
import { fmt1 } from '../lib/nutrition'
import type { Activity, ActivityType } from '../types'

const TYPES = Object.keys(ACTIVITY) as ActivityType[]

function mondayOf(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}

/** Pestaña Cardio: carrera, fútbol, bici… apuntado a mano o importado de un GPX. */
export default function Cardio() {
  const acts = useLiveQuery(() => db.activities.orderBy('startedAt').reverse().toArray())
  // Desde «Hoy» se llega con la actividad del día para apuntarla directamente.
  const nueva = (useLocation().state as { nueva?: ActivityType } | null)?.nueva
  const navigate = useNavigate()
  useEffect(() => { if (nueva) navigate('/cardio', { replace: true, state: null }) }, [nueva, navigate])
  const [editing, setEditing] = useState<Partial<Activity> | null>(nueva ? { type: nueva, startedAt: Date.now(), source: 'manual' } : null)
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  if (!acts) return null

  const monday = mondayOf(Date.now())
  const week = acts.filter((a) => a.startedAt >= monday)
  const weekMin = week.reduce((s, a) => s + a.minutes, 0)
  const weekKm = week.reduce((s, a) => s + (a.km ?? 0), 0)
  const rated = week.filter((a) => a.rpe != null)
  const ratedMin = rated.reduce((s, a) => s + a.minutes, 0)
  const hard = rated.filter((a) => a.rpe! >= 7).reduce((s, a) => s + a.minutes, 0)
  const runs = acts.filter((a) => a.type === 'carrera' && a.km && a.minutes)
  const best = (km: number) => {
    const c = runs.filter((a) => a.km! >= km * 0.98).map((a) => riegel(a.minutes, a.km!, km))
    return c.length ? Math.min(...c) : null
  }

  async function importGpx(f: File) {
    try {
      const g = parseGpx(await f.text())
      setEditing({ type: 'carrera', startedAt: g.startedAt, minutes: g.minutes, km: g.km, elevGain: g.elevGain, source: 'gpx' })
      setMsg('')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  return (
    <div className="page">
      <h1 className="display title">Cardio</h1>

      <section className="block">
        <div className="figures">
          <Figure value={fmtMin(weekMin)} label="esta semana" />
          <Figure value={fmt1(weekKm)} label="km" />
          <Figure value={ratedMin ? `${Math.round(100 - (hard / ratedMin) * 100)} %` : '—'} label="suave (RPE < 7)" />
        </div>
        <p className="tiny muted">La mayoría del cardio de resistencia suele hacerse suave y una parte pequeña muy intensa (distribución polarizada, Seiler). Marca el RPE para verlo.</p>
      </section>

      <div className="stack">
        <button className="btn primary lg block-w" onClick={() => setEditing({ type: 'carrera', startedAt: Date.now(), minutes: 30, source: 'manual' })}><Icon name="plus" />Apuntar actividad</button>
        <button className="btn outline block-w" onClick={() => fileRef.current?.click()}>Importar GPX (reloj, Strava…)</button>
        <input ref={fileRef} type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml" hidden onChange={(e) => e.target.files?.[0] && importGpx(e.target.files[0])} />
        {msg && <p className="small" style={{ color: 'var(--danger)' }}>{msg}</p>}
      </div>

      {runs.length > 0 && (
        <section className="section">
          <h2 className="h2">Mejores marcas estimadas</h2>
          <div className="figures">
            {[1, 5, 10, 21.1].map((km) => {
              const m = best(km)
              return <Figure key={km} value={m ? fmtClockMin(m) : '—'} label={km === 21.1 ? 'media' : `${km} km`} />
            })}
          </div>
          <p className="tiny muted">Estimadas desde salidas de esa distancia o más largas (Riegel, 1981). Orientativas.</p>
        </section>
      )}

      <section className="section">
        <h2 className="h2">Actividades</h2>
        {acts.length ? (
          <div className="list">
            {acts.map((a) => (
              <button key={a.id} className="list-row" onClick={() => setEditing(a)}>
                <div className="grow">
                  <div style={{ fontWeight: 650 }}>{ACTIVITY[a.type].label}</div>
                  <div className="tiny muted">
                    {new Date(a.startedAt).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })} · {fmtMin(a.minutes)}
                    {a.km ? ` · ${fmt1(a.km)} km` : ''}{pace(a) ? ` · ${pace(a)}/km` : ''}{a.rpe ? ` · RPE ${a.rpe}` : ''}
                  </div>
                </div>
                <Icon name="chev" className="chev" />
              </button>
            ))}
          </div>
        ) : <p className="small muted">Aquí saldrán tus salidas y partidos.</p>}
      </section>

      {editing && <ActivitySheet initial={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

const fmtClockMin = (m: number) => {
  const s = Math.round(m * 60)
  const h = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = s % 60
  return h ? `${h}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${mm}:${String(ss).padStart(2, '0')}`
}

const toLocalInput = (t: number) => {
  const d = new Date(t - new Date(t).getTimezoneOffset() * 60000)
  return d.toISOString().slice(0, 16)
}

function ActivitySheet({ initial, onClose }: { initial: Partial<Activity>; onClose: () => void }) {
  const [a, setA] = useState<Partial<Activity>>(initial)
  const [min, setMin] = useState(initial.minutes != null ? String(Math.round(initial.minutes * 10) / 10).replace('.', ',') : '')
  const [km, setKm] = useState(initial.km != null ? String(initial.km).replace('.', ',') : '')
  const [rhythm, setRhythm] = useState(pace({ minutes: initial.minutes ?? 0, km: initial.km }) ?? '')
  const minutes = toNum(min)
  const kms = toNum(km)
  // Minutos, km y ritmo van enlazados: con dos de ellos se calcula el tercero.
  function onMin(v: string) {
    setMin(v)
    if (kms) setRhythm(pace({ minutes: toNum(v), km: kms }) ?? '')
  }
  function onKm(v: string) {
    setKm(v)
    const k = toNum(v)
    const r = parsePace(rhythm)
    if (k && r && !minutes) setMin(fmtDec(r * k))
    else if (k && minutes) setRhythm(pace({ minutes, km: k }) ?? '')
  }
  function onRhythm(v: string) {
    setRhythm(v)
    const r = parsePace(v)
    if (r && kms) setMin(fmtDec(r * kms))
  }
  const ok = minutes > 0 && a.type
  async function save() {
    const data: Activity = {
      type: a.type!, startedAt: a.startedAt ?? Date.now(), minutes, km: kms || undefined,
      rpe: a.rpe, notes: a.notes?.trim() || undefined, elevGain: a.elevGain, source: a.source ?? 'manual',
    }
    if (a.id) await db.activities.update(a.id, data)
    else await db.activities.add(data)
    onClose()
  }
  return (
    <Sheet title={a.id ? 'Actividad' : 'Nueva actividad'} onClose={onClose}>
      <div className="chips">
        {TYPES.map((t) => <button key={t} className={`chip${a.type === t ? ' on' : ''}`} onClick={() => setA({ ...a, type: t })}>{ACTIVITY[t].label}</button>)}
      </div>
      <label className="stack tiny muted">
        Cuándo
        <input className="field" type="datetime-local" value={toLocalInput(a.startedAt ?? Date.now())} onChange={(e) => setA({ ...a, startedAt: new Date(e.target.value).getTime() })} />
      </label>
      <div className="grid2">
        <label className="stack tiny muted">
          Minutos
          <input className="field num" inputMode="decimal" value={min} onChange={(e) => onMin(e.target.value)} />
        </label>
        {a.type && ACTIVITY[a.type].distance && (
          <label className="stack tiny muted">
            Kilómetros
            <input className="field num" inputMode="decimal" value={km} onChange={(e) => onKm(e.target.value)} />
          </label>
        )}
      </div>
      {a.type && ACTIVITY[a.type].distance && (
        <label className="stack tiny muted">
          Ritmo medio, min/km
          <input className="field num" inputMode="decimal" placeholder="6:30" value={rhythm} onChange={(e) => onRhythm(e.target.value)} />
          <span>Escribe dos de los tres (minutos, km, ritmo) y el tercero se calcula solo.</span>
        </label>
      )}
      <div className="stack tiny muted">
        Esfuerzo (RPE 1-10): 1-4 suave, conversación fácil · 5-6 moderado · 7-10 duro
        <div className="chips">
          {[...Array(10).keys()].map((i) => <button key={i} className={`chip${a.rpe === i + 1 ? ' on' : ''}`} onClick={() => setA({ ...a, rpe: a.rpe === i + 1 ? undefined : i + 1 })}>{i + 1}</button>)}
        </div>
      </div>
      <label className="stack tiny muted">
        Notas
        <textarea className="field" rows={2} style={{ color: 'var(--ink)' }} value={a.notes ?? ''} onChange={(e) => setA({ ...a, notes: e.target.value })} placeholder="Partido de 7, jugué de medio" />
      </label>
      <button className="btn primary lg block-w" disabled={!ok} onClick={save}>Guardar</button>
      {a.id && <button className="btn danger block-w" onClick={async () => { if (confirm('¿Borrar la actividad?')) { await db.activities.delete(a.id!); onClose() } }}><Icon name="trash" />Borrar</button>}
    </Sheet>
  )
}

const toNum = (v: string) => Number(v.replace(',', '.')) || 0
const fmtDec = (m: number) => String(Math.round(m * 10) / 10).replace('.', ',')

/** «6:30» o «6,5» → minutos por km. */
function parsePace(v: string): number | null {
  const m = v.trim().match(/^(\d{1,2})[:'](\d{1,2})$/)
  if (m) return Number(m[2]) < 60 ? Number(m[1]) + Number(m[2]) / 60 : null
  const n = toNum(v)
  return n > 0 && n < 30 ? n : null
}
