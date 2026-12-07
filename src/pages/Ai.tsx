import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/icons'
import { TopBar } from '../components/ui'
import { db } from '../db'
import { buildAiSummary } from '../lib/aiSummary'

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
  const version = useLiveQuery(async () => [db.entries, db.sets, db.activities, db.checks, db.bodyweights, db.workouts].map((t) => t.name).join() + (await Promise.all([db.entries.count(), db.sets.count(), db.activities.count(), db.checks.count(), db.bodyweights.count()])).join('-'))
  useEffect(() => {
    buildAiSummary(days, q).then(setText)
  }, [days, q, version])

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
