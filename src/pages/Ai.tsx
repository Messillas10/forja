import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/icons'
import { TopBar } from '../components/ui'
import { db, getSetting, setSetting } from '../db'
import { buildAiSummary } from '../lib/aiSummary'
import { decodeText } from '../lib/routineShare'

const Q_KEY = 'forja.aiQuestion'
const read = () => {
  try {
    return localStorage.getItem(Q_KEY) ?? ''
  } catch {
    return ''
  }
}

const QUICK = [
  '¿Cómo voy esta semana?',
  '¿Qué como en lo que queda de día para cumplir?',
  '¿Qué hago en el próximo entreno?',
  '¿Estoy recuperando bien?',
]

/**
 * Tu IA: genera un archivo con TODOS tus datos (y las instrucciones para la IA dentro)
 * y lo manda a la app de Claude, a Drive o al portapapeles. Gratis: usa tu cuenta de Claude.
 */
export default function Ai() {
  const [q, setQ] = useState(read)
  const [days, setDays] = useState(14)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  useEffect(() => {
    try {
      localStorage.setItem(Q_KEY, q)
    } catch { /* ignorar */ }
  }, [q])
  const plan = useLiveQuery(() => getSetting<string>('plan', ''))
  const version = useLiveQuery(async () => (await Promise.all([db.entries.count(), db.sets.count(), db.activities.count(), db.checks.count(), db.bodyweights.count()])).join('-'))
  useEffect(() => {
    buildAiSummary(days, q).then(setText)
  }, [days, q, version, plan])

  const fileName = `forja-ia-${new Date().toISOString().slice(0, 10)}.md`
  async function share() {
    const file = new File([text], fileName, { type: 'text/markdown' })
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: q || 'Mis datos de Forja' })
      else if (navigator.share) await navigator.share({ title: 'Mis datos de Forja', text })
      else return copyAndOpen()
      setMsg('')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg('Este navegador no deja compartir. Usa «Copiar y abrir Claude».')
    }
  }
  async function copyAndOpen() {
    try {
      await navigator.clipboard.writeText(text)
      setMsg('Copiado. Pégalo en el chat de Claude que se abre.')
      window.open('https://claude.ai/new', '_blank', 'noopener')
    } catch {
      setMsg('No se pudo copiar.')
    }
  }

  return (
    <div className="page" style={{ paddingTop: 8 }}>
      <div>
        <TopBar />
        <h1 className="display title">Tu IA</h1>
        <p className="small muted" style={{ marginTop: 6 }}>Le pasas todo lo que apuntas en Forja (fuerza, cardio, comida, sueño, peso) y te responde como tu entrenador.</p>
      </div>

      <section className="section">
        <label className="stack small muted">
          ¿Qué le quieres preguntar o contar?
          <textarea className="field" rows={3} style={{ color: 'var(--ink)' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ayer jugué un partido y tengo los gemelos cargados. ¿Mañana hago pierna?" />
        </label>
        <div className="chips">
          {QUICK.map((x) => <button key={x} className="chip" onClick={() => setQ(x)}>{x}</button>)}
        </div>
        <div className="segmented" role="group" aria-label="Detalle">
          {[7, 14, 28].map((n) => <button key={n} className={days === n ? 'on' : undefined} aria-pressed={days === n} onClick={() => setDays(n)}>{n} días</button>)}
        </div>
        <button className="btn primary lg block-w" onClick={share} disabled={!text}><Icon name="spark" />Enviar a Claude</button>
        <button className="btn outline block-w" onClick={copyAndOpen} disabled={!text}>Copiar y abrir Claude</button>
        {msg && <p className="small" role="status">{msg}</p>}
      </section>

      <section className="block">
        <h2 className="h2">Cómo funciona</h2>
        <ol className="small steps">
          <li>Pulsa <b>Enviar a Claude</b> y elige <b>Claude</b> en el menú de compartir: se abre un chat con tu archivo. Envíalo y pregunta.</li>
          <li>Si quieres guardarlo para tu entrenador del PC (Kepler), elige <b>Guardar en Drive</b> en la carpeta <i>Forja/ia</i>.</li>
          <li>El archivo ya lleva dentro las instrucciones para la IA: funciona en cualquier chat, sin configurar nada.</li>
        </ol>
      </section>

      <PlanEditor plan={plan ?? ''} />

      <details>
        <summary className="small">Ver lo que se envía</summary>
        <pre className="preview">{text}</pre>
      </details>

      <Link to="/entrenador" className="list" aria-label="Entrenador semanal">
        <div className="list-row">
          <Icon name="coach" />
          <div className="grow">
            <div style={{ fontWeight: 650 }}>Revisión semanal y rutinas nuevas</div>
            <div className="tiny muted">El resumen de siempre para Kepler e importar rutinas</div>
          </div>
          <Icon name="chev" className="chev" />
        </div>
      </Link>
    </div>
  )
}

/** El plan acordado con el entrenador: la IA lo lee siempre. Llega por enlace o QR desde el PC, o se escribe aquí. */
function PlanEditor({ plan }: { plan: string }) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? plan
  return (
    <section className="block">
      <div className="row between">
        <h2 className="h2">Tu plan</h2>
        <span className="small muted">{plan.trim() ? 'La IA lo lee siempre' : 'Vacío'}</span>
      </div>
      <p className="small muted">Lo acordado con tu entrenador (días, reglas, objetivos). Sin él, la IA te da consejos genéricos. Lo normal es importarlo con el enlace o el QR que genera el PC.</p>
      <textarea className="field" rows={draft != null ? 12 : 4} style={{ color: 'var(--ink)', fontSize: '0.875rem' }} value={text}
        onChange={(e) => setDraft(e.target.value)} placeholder="Fase 1: lun A, mar carrera suave, mié B, jue C, fútbol el finde. ≥72 h entre pierna y fútbol…" />
      {draft != null && draft !== plan && (
        <div className="row">
          <button className="btn ink grow" onClick={async () => { await setSetting('plan', draft); setDraft(null) }}>Guardar plan</button>
          <button className="btn outline" onClick={() => setDraft(null)}>Descartar</button>
        </div>
      )}
    </section>
  )
}

/** Abre un enlace /plan/<código> del entrenador y guarda el plan tras revisarlo. */
export function ImportPlan() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [text, setText] = useState<string | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    decodeText(code ?? '').then(setText).catch(() => setError('Este enlace no es válido o está cortado. Genera uno nuevo en el PC.'))
  }, [code])
  if (error) return <div className="page"><TopBar back="/" /><div className="empty"><h1 className="display title">Enlace no válido</h1><p>{error}</p></div></div>
  if (text == null) return null
  return (
    <div className="page" style={{ paddingTop: 8, paddingBottom: 'calc(40px + var(--safe-b))' }}>
      <div>
        <TopBar back="/" />
        <h1 className="display title">Plan nuevo</h1>
        <p className="small muted" style={{ marginTop: 6 }}>Revísalo. Sustituye al plan que tenga ahora tu IA.</p>
      </div>
      <pre className="preview" style={{ color: 'var(--ink)', fontSize: '0.875rem' }}>{text}</pre>
      <button className="btn primary lg block-w" onClick={async () => { await setSetting('plan', text); navigate('/ia', { replace: true }) }}>Guardar plan</button>
    </div>
  )
}
