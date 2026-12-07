import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { db } from '../db'
import { canScan, hasNativeScanner, lookupBarcode, OFF_COUNTRIES, searchProducts, type OffCountry } from '../lib/off'
import {
  atwater, BASE_LOGGABLE, fmt, fmt1, fromCustom, GROUP_LABEL, recipeAsFood, scale, searchFoods, type Loggable, type Macros,
} from '../lib/nutrition'
import type { CustomFood, FoodGroup } from '../types'
import { Icon } from './icons'
import { Sheet } from './ui'

/** Catálogo completo para buscar: básicos (USDA) + propios + recetas. */
export function useFoodCatalog() {
  return useLiveQuery(async () => {
    const custom = await db.foods.toArray()
    const customMap = new Map(custom.map((f) => [f.id, f]))
    const recipes = await db.recipes.toArray()
    return {
      custom: custom.map(fromCustom),
      recipes: recipes.map((r) => recipeAsFood(r, customMap)),
      base: BASE_LOGGABLE,
      customMap,
    }
  })
}

export function MacroText({ m, g }: { m: Macros; g?: number }) {
  const v = g == null ? m : scale(m, g)
  return (
    <span className="macro-text">
      {g != null && <>{fmt(g)} g · </>}
      {fmt(v.kcal)} kcal · <b className="mp">P {fmt1(v.p)}</b> · C {fmt(v.c)} · G {fmt(v.f)}
    </span>
  )
}

/** Barra de un macro frente a su objetivo. */
export function MacroBar({ label, value, goal, unit = 'g', strong }: { label: string; value: number; goal?: number; unit?: string; strong?: boolean }) {
  const pct = goal ? Math.min(100, (value / goal) * 100) : 0
  const over = goal ? value > goal * 1.05 : false
  return (
    <div className={`macro${strong ? ' strong' : ''}`}>
      <div className="row between">
        <span className="small">{label}</span>
        <span className="num">{fmt(value)}{goal ? <span className="muted"> / {fmt(goal)} {unit}</span> : <span className="muted"> {unit}</span>}</span>
      </div>
      {goal ? (
        <div className="track" role="meter" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.round(value)} aria-label={label}>
          <i style={{ width: `${pct}%` }} className={over ? 'over' : undefined} />
        </div>
      ) : null}
    </div>
  )
}

export function FoodRow({ f, onPick, recent }: { f: Loggable; onPick: (f: Loggable) => void; recent?: number }) {
  return (
    <button className="list-row food-row" onClick={() => onPick(f)}>
      <div className="grow">
        <div className="food-name">{f.name}</div>
        <div className="tiny muted"><MacroText m={f} g={recent ?? 100} /></div>
      </div>
      {f.kind !== 'base' && <span className="tag">{f.kind === 'receta' ? 'Receta' : f.kind === 'off' ? 'Envasado' : 'Mío'}</span>}
      <Icon name="plus" className="chev" />
    </button>
  )
}

/** Elegir cantidad: gramos libres o una porción casera. */
export function AmountSheet({ food, initialG, onClose, onConfirm, confirmLabel = 'Añadir', onDelete }: {
  food: Loggable
  initialG?: number
  onClose: () => void
  onConfirm: (g: number) => void
  confirmLabel?: string
  onDelete?: () => void
}) {
  const [txt, setTxt] = useState(String(Math.round((initialG ?? food.portions?.[0]?.g ?? 100) * 10) / 10))
  const g = Number(txt.replace(',', '.'))
  const ok = g > 0 && g < 5000
  return (
    <Sheet title={food.name} onClose={onClose} fit>
      <label className="stack small muted">
        Cantidad en gramos
        <input className="field num big-input" inputMode="decimal" value={txt} autoFocus onFocus={(e) => e.target.select()} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ok && onConfirm(g)} />
      </label>
      {!!food.portions?.length && (
        <div className="chips">
          {food.portions.map((p) => (
            <button key={p.label} className={`chip${Math.abs(p.g - g) < 0.05 ? ' on' : ''}`} onClick={() => setTxt(String(Math.round(p.g * 10) / 10))}>{p.label}</button>
          ))}
        </div>
      )}
      <div className="block">
        <p className="small muted">Por {ok ? fmt1(g) : '—'} g</p>
        {ok && <MacroText m={food} g={g} />}
      </div>
      <button className="btn primary lg block-w" disabled={!ok} onClick={() => onConfirm(g)}>{confirmLabel}</button>
      {onDelete && <button className="btn danger block-w" onClick={onDelete}><Icon name="trash" />Quitar</button>}
    </Sheet>
  )
}

const GROUPS: FoodGroup[] = ['carne', 'pescado', 'huevo', 'lacteo', 'cereal', 'tuberculo', 'legumbre', 'fruta', 'verdura', 'fruto_seco', 'grasa', 'bebida', 'plato', 'otros']

/** Crear (o corregir) un alimento copiando la etiqueta, por 100 g o por ración. */
export function CreateFoodSheet({ onClose, onSaved, initial }: { onClose: () => void; onSaved: (f: CustomFood) => void; initial?: Partial<CustomFood> }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [group, setGroup] = useState<FoodGroup>(initial?.group ?? 'otros')
  const [serving, setServing] = useState(initial?.servingG ? String(initial.servingG) : '')
  const [per, setPer] = useState<'100' | 'racion'>('100')
  const [v, setV] = useState({
    kcal: initial?.kcal != null ? String(initial.kcal) : '',
    p: initial?.p != null ? String(initial.p) : '',
    c: initial?.c != null ? String(initial.c) : '',
    f: initial?.f != null ? String(initial.f) : '',
  })
  const n = (s: string) => Number(s.replace(',', '.'))
  const sg = n(serving)
  const factor = per === 'racion' ? (sg > 0 ? 100 / sg : NaN) : 1
  const vals = { kcal: n(v.kcal) * factor, p: n(v.p) * factor, c: n(v.c) * factor, f: n(v.f) * factor }
  const valid = name.trim() && [vals.kcal, vals.p, vals.c, vals.f].every((x) => Number.isFinite(x) && x >= 0) && v.kcal !== ''
  const check = valid ? atwater(vals.p, vals.c, vals.f) : 0
  const mismatch = valid && vals.kcal > 20 && Math.abs(check - vals.kcal) / vals.kcal > 0.2

  async function save() {
    const food: CustomFood = {
      id: initial?.id ?? `c-${Date.now().toString(36)}`,
      name: name.trim(), group, source: initial?.source ?? 'propio', barcode: initial?.barcode, createdAt: initial?.createdAt ?? Date.now(),
      kcal: Math.round(vals.kcal), p: Math.round(vals.p * 10) / 10, c: Math.round(vals.c * 10) / 10, f: Math.round(vals.f * 10) / 10,
      servingG: sg > 0 ? sg : undefined,
    }
    await db.foods.put(food)
    onSaved(food)
  }
  const field = (k: keyof typeof v, label: string) => (
    <label className="stack tiny muted">
      {label}
      <input className="field num" inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
    </label>
  )
  return (
    <Sheet title={initial?.id ? 'Corregir alimento' : 'Crear alimento'} onClose={onClose}>
      <p className="small muted">Copia los valores de la etiqueta.{initial?.barcode ? ` Código ${initial.barcode}.` : ''}</p>
      <label className="stack tiny muted">
        Nombre
        <input className="field" value={name} autoFocus={!initial?.name} onChange={(e) => setName(e.target.value)} placeholder="Yogur proteico Hacendado" />
      </label>
      <label className="stack tiny muted">
        Una ración (g), opcional
        <input className="field num" inputMode="decimal" value={serving} onChange={(e) => setServing(e.target.value)} placeholder="125" />
      </label>
      <div className="segmented" role="group" aria-label="Los valores son">
        <button className={per === '100' ? 'on' : undefined} aria-pressed={per === '100'} onClick={() => setPer('100')}>Por 100 g</button>
        <button className={per === 'racion' ? 'on' : undefined} aria-pressed={per === 'racion'} disabled={!(sg > 0)} onClick={() => setPer('racion')}>Por ración</button>
      </div>
      <div className="grid2">
        {field('kcal', 'Calorías (kcal)')}
        {field('p', 'Proteína (g)')}
        {field('c', 'Carbohidratos (g)')}
        {field('f', 'Grasas (g)')}
      </div>
      {mismatch && <p className="small" style={{ color: 'var(--warn)' }}>Con esos macros salen unas {fmt(check)} kcal por 100 g. Revisa que no falte ningún número.</p>}
      <div className="stack tiny muted">
        Tipo (fruta y verdura cuentan para las 5 al día)
        <div className="chips">
          {GROUPS.map((gk) => (
            <button key={gk} className={`chip${group === gk ? ' on' : ''}`} onClick={() => setGroup(gk)}>{GROUP_LABEL[gk]}</button>
          ))}
        </div>
      </div>
      <button className="btn primary lg block-w" disabled={!valid} onClick={save}>Guardar</button>
    </Sheet>
  )
}

interface Detector { detect(src: CanvasImageSource): Promise<{ rawValue: string }[]> }

/** Escanea un código de barras con la cámara y lo busca en tus alimentos o en Open Food Facts. */
export function ScanSheet({ onClose, onFound, onUnknown }: { onClose: () => void; onFound: (f: CustomFood) => void; onUnknown: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState(canScan() ? 'Apunta al código de barras.' : 'No hay cámara disponible: escribe el número de debajo de las barras.')
  const busy = useRef(false)

  async function resolve(c: string) {
    if (busy.current) return
    busy.current = true
    setMsg(`Buscando ${c}…`)
    try {
      const mine = await db.foods.where('barcode').equals(c).first()
      if (mine) return onFound(mine)
      const off = await lookupBarcode(c)
      if (off) {
        await db.foods.put(off)
        return onFound(off)
      }
      onUnknown(c)
    } catch {
      setMsg('Sin conexión con Open Food Facts. Créalo a mano o prueba luego.')
      busy.current = false
    }
  }

  useEffect(() => {
    if (!canScan() || !video.current) return
    let stop = false
    let cleanup = () => {}
    const el = video.current
    const constraints = { video: { facingMode: 'environment' } }
    const fail = () => !stop && setMsg('No hay permiso para la cámara. Escribe el número de debajo de las barras.')

    if (hasNativeScanner()) {
      // Lector nativo (Chrome en Android): rápido y sin descargar nada.
      const Det = (window as unknown as { BarcodeDetector: new (o: object) => Detector }).BarcodeDetector
      const det = new Det({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] })
      let timer = 0
      let stream: MediaStream | undefined
      navigator.mediaDevices.getUserMedia(constraints).then(async (s) => {
        stream = s
        if (stop) return s.getTracks().forEach((t) => t.stop())
        el.srcObject = s
        await el.play()
        const tick = async () => {
          if (stop) return
          try {
            const found = await det.detect(el)
            if (found[0]?.rawValue) return resolve(found[0].rawValue)
          } catch { /* fotograma no listo */ }
          timer = window.setTimeout(tick, 250)
        }
        tick()
      }).catch(fail)
      cleanup = () => {
        clearTimeout(timer)
        stream?.getTracks().forEach((t) => t.stop())
      }
    } else {
      // Resto de navegadores (Firefox, Brave…): ZXing, que se carga solo al abrir el escáner.
      let controls: { stop(): void } | undefined
      import('@zxing/browser').then(async ({ BrowserMultiFormatOneDReader }) => {
        if (stop) return
        const reader = new BrowserMultiFormatOneDReader()
        controls = await reader.decodeFromConstraints(constraints, el, (result) => {
          if (result) {
            controls?.stop()
            resolve(result.getText())
          }
        })
        if (stop) controls.stop()
      }).catch(fail)
      cleanup = () => controls?.stop()
    }
    return () => {
      stop = true
      cleanup()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Sheet title="Escanear" onClose={onClose} fit>
      {canScan() && <video ref={video} className="scan-video" muted playsInline />}
      <p className="small muted" role="status">{msg}</p>
      <div className="row">
        <input className="field num grow" inputMode="numeric" placeholder="Código de barras" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        <button className="btn ink" disabled={code.length < 8} onClick={() => resolve(code)}>Buscar</button>
      </div>
      <p className="tiny muted">Los envasados vienen de Open Food Facts (base abierta y colaborativa). Revisa los valores con la etiqueta.</p>
    </Sheet>
  )
}

/** Lista con buscador sobre el catálogo. */
export function FoodSearch({ lists, onPick, recent, autoFocus, extra }: {
  lists: { key: string; label: string; items: Loggable[] }[]
  onPick: (f: Loggable) => void
  recent?: { food: Loggable; g: number }[]
  autoFocus?: boolean
  /** Lo que va debajo de los resultados (p. ej. buscar en supermercados), con el texto buscado. */
  extra?: (q: string) => ReactNode
}) {
  const [q, setQ] = useState('')
  const [tab, setTab] = useState(lists[0].key)
  const items = lists.find((l) => l.key === tab)?.items ?? []
  const results = useMemo(() => searchFoods(items, q).slice(0, 80), [items, q])
  return (
    <>
      <input className="field search" type="search" placeholder="Buscar alimento" value={q} autoFocus={autoFocus} onChange={(e) => setQ(e.target.value)} aria-label="Buscar alimento" />
      {lists.length > 1 && (
        <div className="segmented" role="group" aria-label="Lista">
          {lists.map((l) => (
            <button key={l.key} className={tab === l.key ? 'on' : undefined} aria-pressed={tab === l.key} onClick={() => setTab(l.key)}>{l.label}</button>
          ))}
        </div>
      )}
      {!q && recent && recent.length > 0 && tab === lists[0].key && (
        <section className="section">
          <h2 className="h2">Recientes</h2>
          <div className="list">
            {recent.map((r) => <FoodRow key={r.food.id} f={r.food} recent={r.g} onPick={onPick} />)}
          </div>
        </section>
      )}
      <div className="list">
        {results.map((f) => <FoodRow key={f.id} f={f} onPick={onPick} />)}
        {!results.length && <p className="small muted" style={{ padding: 16 }}>{q ? 'Nada con ese nombre en tu lista. Búscalo en el supermercado, créalo o escanéalo.' : 'Aún no hay nada aquí.'}</p>}
      </div>
      {extra?.(q)}
    </>
  )
}

const COUNTRY_KEY = 'forja.offCountry'
const readCountry = (): OffCountry => {
  try {
    return (localStorage.getItem(COUNTRY_KEY) as OffCountry) || 'czech-republic'
  } catch {
    return 'czech-republic'
  }
}

/** Productos de supermercado de España o Chequia (Open Food Facts), buscados por nombre. */
export function MarketSearch({ q, onPick }: { q: string; onPick: (f: Loggable) => void }) {
  const [country, setCountry] = useState<OffCountry>(readCountry)
  const [state, setState] = useState<{ q: string; country: OffCountry; items: CustomFood[] } | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const term = q.trim()
  if (term.length < 3) return null
  const fresh = state && state.q === term && state.country === country

  async function run(c = country) {
    setBusy(true)
    setErr('')
    try {
      setState({ q: term, country: c, items: await searchProducts(term, c) })
    } catch {
      setErr('Sin conexión con Open Food Facts. Prueba luego o créalo a mano.')
    }
    setBusy(false)
  }
  function pickCountry(c: OffCountry) {
    setCountry(c)
    try {
      localStorage.setItem(COUNTRY_KEY, c)
    } catch { /* ignorar */ }
    if (state) run(c)
  }
  async function pick(f: CustomFood) {
    await db.foods.put(f) // se queda en «Míos» para la próxima vez
    onPick({ ...f, kind: 'off', portions: f.servingG ? [{ label: `1 ración (${fmt(f.servingG)} g)`, g: f.servingG }] : undefined })
  }

  return (
    <section className="section">
      <div className="section-head">
        <h2 className="h2">Supermercado</h2>
        <div className="row">
          {OFF_COUNTRIES.map((c) => (
            <button key={c.key} className={`chip${country === c.key ? ' on' : ''}`} aria-pressed={country === c.key} onClick={() => pickCountry(c.key)}>{c.label}</button>
          ))}
        </div>
      </div>
      {!fresh && (
        <button className="btn outline block-w" disabled={busy} onClick={() => run()}>
          {busy ? 'Buscando…' : `Buscar «${term}» en ${OFF_COUNTRIES.find((c) => c.key === country)!.label}`}
        </button>
      )}
      {err && <p className="small" style={{ color: 'var(--danger)' }}>{err}</p>}
      {fresh && (
        <div className="list">
          {state.items.map((f) => <FoodRow key={f.id} f={{ ...f, kind: 'off' }} onPick={() => pick(f)} />)}
          {!state.items.length && <p className="small muted" style={{ padding: 16 }}>Nada en {OFF_COUNTRIES.find((c) => c.key === country)!.label}. Prueba otra palabra (en checo: «tvaroh», «kuřecí»…) o escanéalo.</p>}
        </div>
      )}
      {fresh && <p className="tiny muted">Datos de Open Food Facts, rellenados por gente: compara con la etiqueta si algo no cuadra.</p>}
    </section>
  )
}
