import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AmountSheet, CreateFoodSheet, FoodSearch, MacroBar, MacroText, MarketSearch, ScanSheet, useFoodCatalog } from '../components/food'
import { Icon } from '../components/icons'
import { cap, Sheet, TopBar } from '../components/ui'
import { db, setSetting } from '../db'
import { loadDayContext, setDayType } from '../lib/day'
import { comboCount, mealIdea } from '../lib/mealIdea'
import { MACRO_EXAMPLES, MACRO_NAME, missing, planMeals, sessionsOf, type MainMeal, type MealTarget } from '../lib/mealPlan'
import {
  DAY_TYPE_LABEL, DAY_TYPES, dayDate, dayKey, entryFor, fmt, MEAL_LABEL, MEALS, resolveFood, shiftDay, sum, type Loggable,
} from '../lib/nutrition'
import type { CustomFood, DayGoal, DayType, FoodEntry, Meal, NutritionGoals } from '../types'

export function dayTitle(day: string) {
  const today = dayKey()
  if (day === today) return 'Hoy'
  if (day === shiftDay(today, -1)) return 'Ayer'
  if (day === shiftDay(today, 1)) return 'Mañana'
  return cap(dayDate(day).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'short' }))
}

/** Pestaña Comida: el día con sus comidas y los macros frente al objetivo del tipo de día. */
export default function Food() {
  const { day: dayParam } = useParams()
  const day = dayParam ?? dayKey()
  const navigate = useNavigate()
  const [editing, setEditing] = useState<FoodEntry | null>(null)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const data = useLiveQuery(async () => {
    const [entries, ctx, custom, recipes] = await Promise.all([
      db.entries.where('day').equals(day).toArray(),
      loadDayContext(day),
      db.foods.toArray(),
      db.recipes.toArray(),
    ])
    return { entries, ctx, custom: new Map(custom.map((f) => [f.id, f])), recipes: new Map(recipes.map((r) => [r.id!, r])) }
  }, [day])
  if (!data) return null
  const { entries, ctx } = data
  const t = sum(entries)
  const goal = ctx.goal
  const left = goal.kcal - t.kcal
  const sessions = sessionsOf(ctx.workouts, ctx.acts)
  const targets = planMeals(goal, entries, sessions)
  const go = (d: string) => navigate(d === dayKey() ? '/comida' : `/comida/dia/${d}`, { replace: true })
  const editFood = editing ? resolveFood(editing.foodId, data.custom, data.recipes) ?? snapshotFood(editing) : null

  return (
    <div className="page">
      <div className="section-head">
        <h1 className="display title">Comida</h1>
        <button className="icon-btn" onClick={() => setGoalsOpen(true)} aria-label="Objetivos"><Icon name="tools" /></button>
      </div>

      <div className="day-nav">
        <button className="icon-btn" onClick={() => go(shiftDay(day, -1))} aria-label="Día anterior"><Icon name="back" /></button>
        <span className="h2">{dayTitle(day)}</span>
        <button className="icon-btn" onClick={() => go(shiftDay(day, 1))} aria-label="Día siguiente"><Icon name="chev" /></button>
      </div>

      <section className="block">
        <div className="kcal-head">
          <div>
            <b className="num kcal-big">{fmt(Math.abs(left))}</b>
            <span className="small muted">{left >= 0 ? 'kcal restantes' : 'kcal de más'}</span>
          </div>
          <div className="tiny muted" style={{ textAlign: 'right' }}>
            {fmt(t.kcal)} de {fmt(goal.kcal)} kcal<br />
            Día de {DAY_TYPE_LABEL[ctx.type].toLowerCase()}{ctx.manual ? '' : ' (automático)'}
          </div>
        </div>
        <MacroBar label="Proteína" value={t.p} goal={goal.p} strong />
        <MacroBar label="Carbohidratos" value={t.c} goal={goal.c} />
        <MacroBar label="Grasas" value={t.f} goal={goal.f} />
        <p className="small">
          {t.p < goal.p ? <>Te quedan <b>{fmt(goal.p - t.p)} g de proteína</b>.</> : <>Proteína cumplida.</>}
        </p>
        <div className="chips" role="group" aria-label="Tipo de día">
          {DAY_TYPES.map((d) => (
            <button key={d.key} className={`chip${ctx.type === d.key ? ' on' : ''}`} aria-pressed={ctx.type === d.key}
              onClick={() => setDayType(day, ctx.manual && ctx.type === d.key ? null : d.key)}>{d.label}</button>
          ))}
        </div>
      </section>

      {MEALS.map((m) => {
        const items = entries.filter((e) => e.meal === m.key)
        const mt = sum(items)
        if (m.key === 'picoteo' && !items.length) return null
        return (
          <section key={m.key} className="section">
            <div className="section-head">
              <h2 className="h2">{m.label}</h2>
              <span className="small muted">{items.length ? `${fmt(mt.kcal)} kcal` : ''}</span>
            </div>
            {m.key !== 'picoteo' && <MealGoal meal={m.key as MainMeal} day={day} target={targets[m.key as MainMeal]} got={mt} has={items.length > 0} />}
            {items.length > 0 && (
              <div className="list">
                {items.map((e) => (
                  <button key={e.id} className="list-row" onClick={() => setEditing(e)}>
                    <div className="grow">
                      <div className="food-name">{e.name}</div>
                      <div className="tiny muted">{fmt(e.g)} g · {fmt(e.kcal)} kcal · P {fmt(e.p)} · C {fmt(e.c)} · G {fmt(e.f)}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            <Link to={`/comida/anadir/${day}/${m.key}`} className="btn outline sm"><Icon name="plus" />Añadir a {m.label.toLowerCase()}</Link>
          </section>
        )
      })}
      {!entries.some((e) => e.meal === 'picoteo') && (
        <Link to={`/comida/anadir/${day}/picoteo`} className="btn quiet sm" style={{ alignSelf: 'flex-start' }}><Icon name="plus" />Picoteo entre horas</Link>
      )}

      <Link to="/comida/recetas" className="list" aria-label="Recetas">
        <div className="list-row">
          <Icon name="food" />
          <div className="grow">
            <div style={{ fontWeight: 650 }}>Recetas</div>
            <div className="tiny muted">Suma los ingredientes una vez y apúntala en un toque</div>
          </div>
          <Icon name="chev" className="chev" />
        </div>
      </Link>

      {editing && editFood && (
        <AmountSheet food={editFood} initialG={editing.g} confirmLabel="Guardar" onClose={() => setEditing(null)}
          onConfirm={async (g) => {
            const e = entryFor(editFood, g, editing.day, editing.meal)
            await db.entries.update(editing.id!, { g, kcal: e.kcal, p: e.p, c: e.c, f: e.f })
            setEditing(null)
          }}
          onDelete={async () => {
            await db.entries.delete(editing.id!)
            setEditing(null)
          }} />
      )}
      {goalsOpen && <GoalsSheet goals={ctx.goals} onClose={() => setGoalsOpen(false)} />}
    </div>
  )
}

/** Si el alimento original ya no existe, se edita con los valores guardados en la entrada. */
function snapshotFood(e: FoodEntry): Loggable {
  const k = 100 / e.g
  return { id: e.foodId, name: e.name, kind: 'propio', group: e.group, kcal: e.kcal * k, p: e.p * k, c: e.c * k, f: e.f * k }
}

function GoalsSheet({ goals, onClose }: { goals: NutritionGoals; onClose: () => void }) {
  const [g, setG] = useState(goals)
  const upd = (t: DayType, k: keyof DayGoal, v: string) => {
    const next = { ...g[t], [k]: Number(v.replace(',', '.')) || 0 }
    if (k !== 'kcal') next.kcal = Math.round(4 * next.p + 4 * next.c + 9 * next.f)
    setG({ ...g, [t]: next })
  }
  return (
    <Sheet title="Objetivos por tipo de día" onClose={onClose}>
      <p className="small muted">Se come más los días de más carga, sobre todo carbohidratos; la proteína se mantiene. Las kcal se calculan solas con los macros (4/4/9).</p>
      {DAY_TYPES.map((d) => (
        <section key={d.key} className="block">
          <div className="row between"><h3 className="h2">{d.label}</h3><span className="num">{fmt(g[d.key].kcal)} kcal</span></div>
          <div className="grid3">
            {(['p', 'c', 'f'] as const).map((k) => (
              <label key={k} className="stack tiny muted">
                {{ p: 'Proteína', c: 'Carbos', f: 'Grasas' }[k]} (g)
                <input className="field num" inputMode="decimal" value={g[d.key][k]} onChange={(e) => upd(d.key, k, e.target.value)} />
              </label>
            ))}
          </div>
        </section>
      ))}
      <button className="btn primary lg block-w" onClick={async () => { await setSetting('goals', g); onClose() }}>Guardar</button>
    </Sheet>
  )
}

/** Añadir a una comida: recientes, buscador, crear y escanear. */
export function FoodAdd() {
  const { day = dayKey(), meal = 'comida' } = useParams() as { day?: string; meal?: Meal }
  const navigate = useNavigate()
  const cat = useFoodCatalog()
  const recent = useLiveQuery(async () => {
    const es = await db.entries.where('day').aboveOrEqual(shiftDay(dayKey(), -30)).reverse().sortBy('at')
    const seen = new Map<string, number>()
    for (const e of es) if (!seen.has(e.foodId)) seen.set(e.foodId, e.g)
    return [...seen.entries()].slice(0, 8)
  })
  const [picked, setPicked] = useState<Loggable | null>(null)
  const [creating, setCreating] = useState<Partial<CustomFood> | null>(null)
  const [scanning, setScanning] = useState(false)
  const [added, setAdded] = useState<string[]>([])
  if (!cat) return null
  const recentFoods = (recent ?? [])
    .map(([id, g]) => ({ food: resolveFood(id, cat.customMap, new Map()) ?? cat.recipes.find((r) => r.id === id), g }))
    .filter((r): r is { food: Loggable; g: number } => !!r.food)
  const lists = [
    { key: 'todo', label: 'Todo', items: [...cat.custom, ...cat.recipes, ...cat.base] },
    { key: 'mios', label: 'Míos', items: cat.custom },
    { key: 'recetas', label: 'Recetas', items: cat.recipes },
  ]

  return (
    <div className="page" style={{ paddingTop: 8 }}>
      <div>
        <TopBar title={dayTitle(day)} action={<button className="btn quiet sm" onClick={() => navigate(-1)}>Listo</button>} />
        <h1 className="display title">{MEAL_LABEL[meal]}</h1>
        {added.length > 0 && <p className="small" role="status" style={{ color: 'var(--done)', marginTop: 6 }}>Añadido: {added.join(', ')}</p>}
      </div>
      <div className="row">
        <button className="btn ink grow" onClick={() => setScanning(true)}><Icon name="scan" />Escanear</button>
        <button className="btn outline grow" onClick={() => setCreating({})}><Icon name="plus" />Crear alimento</button>
      </div>
      <div className="section">
        <FoodSearch lists={lists} recent={recentFoods} onPick={setPicked} extra={(q) => <MarketSearch q={q} onPick={setPicked} />} />
      </div>
      <p className="tiny muted">Básicos: USDA FoodData Central (valores por 100 g). Supermercado y envasados: Open Food Facts.</p>

      {picked && (
        <AmountSheet food={picked} initialG={recentFoods.find((r) => r.food.id === picked.id)?.g} onClose={() => setPicked(null)}
          onConfirm={async (g) => {
            await db.entries.add(entryFor(picked, g, day, meal))
            setAdded((a) => [...a, picked.name])
            setPicked(null)
          }} />
      )}
      {creating && (
        <CreateFoodSheet initial={creating} onClose={() => setCreating(null)} onSaved={(f) => {
          setCreating(null)
          setPicked(cat.custom.find((c) => c.id === f.id) ?? { ...f, kind: f.source, portions: f.servingG ? [{ label: `1 ración (${fmt(f.servingG)} g)`, g: f.servingG }] : undefined })
        }} />
      )}
      {scanning && (
        <ScanSheet onClose={() => setScanning(false)}
          onFound={(f) => {
            setScanning(false)
            // Si OFF no trae macros, que los complete a mano.
            if (!f.kcal) setCreating(f)
            else setPicked({ ...f, kind: f.source, portions: f.servingG ? [{ label: `1 ración (${fmt(f.servingG)} g)`, g: f.servingG }] : undefined })
          }}
          onUnknown={(code) => {
            setScanning(false)
            setCreating({ barcode: code })
          }} />
      )}
    </div>
  )
}

/** Lista de recetas. */
export function Recipes() {
  const cat = useFoodCatalog()
  if (!cat) return null
  return (
    <div className="page" style={{ paddingTop: 8 }}>
      <div>
        <TopBar action={<Link to="/comida/receta/nueva" className="btn quiet sm"><Icon name="plus" />Nueva</Link>} />
        <h1 className="display title">Recetas</h1>
        <p className="small muted" style={{ marginTop: 6 }}>Añade lo que lleva con sus gramos: la receta suma sola las calorías y los macros.</p>
      </div>
      <div className="list">
        {cat.recipes.map((r) => (
          <Link key={r.id} to={`/comida/receta/${r.id.slice(2)}`} className="list-row">
            <div className="grow">
              <div className="food-name">{r.name}</div>
              <div className="tiny muted"><MacroText m={r} g={100} /></div>
            </div>
            <Icon name="chev" className="chev" />
          </Link>
        ))}
        {!cat.recipes.length && <p className="small muted" style={{ padding: 16 }}>Aún no tienes recetas.</p>}
      </div>
    </div>
  )
}

/**
 * Lo que debería llevar el plato: proteína, carbohidrato y grasa.
 * Tras entrenar, más carbohidrato y menos grasa (ver lib/mealPlan).
 */
function MealGoal({ meal, day, target, got, has }: { meal: MainMeal; day: string; target: MealTarget; got: { p: number; c: number; f: number }; has: boolean }) {
  const [variant, setVariant] = useState(0)
  const lack = has ? missing(target, { kcal: 0, ...got }) : []
  const need = { kcal: 0, p: Math.max(0, target.p - got.p), c: Math.max(0, target.c - got.c), f: Math.max(0, target.f - got.f) }
  // Plato vacío: propuesta entera. Plato empezado: solo si le falta algún macro.
  const idea = !has || lack.length ? mealIdea(meal, need, variant) : null
  const cell = (k: 'p' | 'c' | 'f', label: string) => (
    <span className={has && lack.includes(k) ? 'warn-text' : undefined}>
      {label} <b className="num">{has ? `${fmt(got[k])}/` : ''}{fmt(target[k])}</b>
    </span>
  )
  return (
    <div className="stack" style={{ gap: 4 }}>
      {target.after && (
        <span className="tag" style={{ alignSelf: 'flex-start' }}>
          Después de {target.after.kind === 'fuerza' ? 'entrenar' : target.after.label.toLowerCase()}: más carbohidrato, menos grasa
        </span>
      )}
      <p className="small muted row" style={{ gap: 12, flexWrap: 'wrap' }}>
        {cell('p', 'Prote')}{cell('c', 'Carbos')}{cell('f', 'Grasa')}<span>g</span>
      </p>
      {lack.length > 0 && !idea && (
        <p className="tiny warn-text">
          Le falta {lack.map((k) => MACRO_NAME[k]).join(' y ')}: {lack.map((k) => MACRO_EXAMPLES[k]).join('; ')}.
        </p>
      )}
      {idea && (
        <div className="idea">
          <p className="small"><span className="muted">{has ? `Le falta ${lack.map((k) => MACRO_NAME[k]).join(' y ')}. Añade: ` : 'Idea: '}</span>{idea.items.map((i) => i.text).join(' + ')}</p>
          <div className="row between" style={{ gap: 8 }}>
            <span className="tiny muted">≈ P {fmt(idea.total.p)} · C {fmt(idea.total.c)} · G {fmt(idea.total.f)} g</span>
            <span className="row" style={{ gap: 6 }}>
              {comboCount(meal) > 1 && <button className="btn quiet sm" onClick={() => setVariant(variant + 1)}>Otra</button>}
              <button className="btn outline sm" onClick={() => db.entries.bulkAdd(idea.items.map((i) => entryFor(i.food, i.g, day, meal)))}><Icon name="plus" />Apuntar</button>
            </span>
          </div>
          {idea.extraC > 25 && <p className="tiny muted">Quedan {fmt(idea.extraC)} g de carbohidrato sin cubrir: pásalos a otra comida o a un picoteo.</p>}
        </div>
      )}
    </div>
  )
}
