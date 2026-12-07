import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AmountSheet, CreateFoodSheet, FoodSearch, MarketSearch, useFoodCatalog } from '../components/food'
import { Icon } from '../components/icons'
import { Figure, Sheet, TopBar } from '../components/ui'
import { db } from '../db'
import { fmt, fmt1, recipeTotals, resolveFood, type Loggable } from '../lib/nutrition'
import type { RecipeItem } from '../types'

export default function RecipeEditor() {
  const { id } = useParams()
  const isNew = id === 'nueva'
  const navigate = useNavigate()
  const cat = useFoodCatalog()
  const existing = useLiveQuery(async () => (isNew ? null : ((await db.recipes.get(Number(id))) ?? null)), [id])
  const [name, setName] = useState('')
  const [items, setItems] = useState<RecipeItem[]>([])
  const [cooked, setCooked] = useState('')
  const [servings, setServings] = useState('')
  const [loaded, setLoaded] = useState(isNew)
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<{ food: Loggable; index?: number } | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (existing && !loaded) {
      setName(existing.name)
      setItems(existing.items)
      setCooked(existing.cookedG ? String(existing.cookedG) : '')
      setServings(existing.servings ? String(existing.servings) : '')
      setLoaded(true)
    }
  }, [existing, loaded])
  if (!cat || !loaded) return null

  const cookedG = Number(cooked.replace(',', '.')) || undefined
  const nServ = Number(servings) || undefined
  const tot = recipeTotals({ items, cookedG }, cat.customMap)
  const food = (fid: string) => resolveFood(fid, cat.customMap, new Map())

  async function save() {
    const data = { name: name.trim(), items, cookedG, servings: nServ }
    if (isNew) await db.recipes.add({ ...data, createdAt: Date.now() })
    else await db.recipes.update(Number(id), data)
    navigate('/comida/recetas', { replace: true })
  }
  async function remove() {
    if (!confirm('¿Borrar la receta? Lo que ya apuntaste se queda como estaba.')) return
    await db.recipes.delete(Number(id))
    navigate('/comida/recetas', { replace: true })
  }

  return (
    <div className="page" style={{ paddingTop: 8 }}>
      <div>
        <TopBar title={isNew ? 'Nueva receta' : 'Receta'} action={!isNew && <button className="icon-btn" onClick={remove} aria-label="Borrar receta"><Icon name="trash" /></button>} />
        <input className="field wk-name" style={{ fontSize: '1.5rem' }} placeholder="Nombre de la receta" value={name} onChange={(e) => setName(e.target.value)} aria-label="Nombre" />
      </div>

      <section className="block">
        <div className="figures">
          <Figure value={fmt(tot.total.kcal)} label="kcal en total" />
          <Figure value={fmt1(tot.total.p)} label="g de proteína" />
          <Figure value={fmt(tot.finalG)} label="g de plato" />
        </div>
        <p className="tiny muted">Por 100 g: {fmt(tot.per100.kcal)} kcal · P {fmt1(tot.per100.p)} · C {fmt(tot.per100.c)} · G {fmt(tot.per100.f)}</p>
      </section>

      <section className="section">
        <h2 className="h2">Ingredientes</h2>
        <div className="list">
          {items.map((it, i) => {
            const f = food(it.foodId)
            return (
              <button key={i} className="list-row" onClick={() => f && setPicked({ food: f, index: i })}>
                <div className="grow">
                  <div className="food-name">{f?.name ?? 'Alimento borrado'}</div>
                  <div className="tiny muted">{fmt(it.g)} g{f ? ` · ${fmt((f.kcal * it.g) / 100)} kcal · P ${fmt1((f.p * it.g) / 100)}` : ''}</div>
                </div>
              </button>
            )
          })}
        </div>
        <button className="btn outline" onClick={() => setPicking(true)}><Icon name="plus" />Añadir ingrediente</button>
      </section>

      <section className="section">
        <div className="grid2">
          <label className="stack tiny muted">
            Peso del plato terminado (g), opcional
            <input className="field num" inputMode="decimal" value={cooked} onChange={(e) => setCooked(e.target.value)} placeholder={fmt(tot.rawG)} />
          </label>
          <label className="stack tiny muted">
            Raciones
            <input className="field num" inputMode="numeric" value={servings} onChange={(e) => setServings(e.target.value)} placeholder="1" />
          </label>
        </div>
        <p className="tiny muted">Si pesas la olla al acabar, los valores por 100 g tienen en cuenta el agua que pierde o gana al cocinar.</p>
      </section>

      <button className="btn primary lg block-w" disabled={!name.trim() || !items.length} onClick={save}>Guardar receta</button>

      {picking && (
        <Sheet title="Añadir ingrediente" onClose={() => setPicking(false)}>
          <button className="btn outline" onClick={() => setCreating(true)}><Icon name="plus" />Crear alimento</button>
          <FoodSearch autoFocus lists={[{ key: 'todo', label: 'Todo', items: [...cat.custom, ...cat.base] }]} onPick={(f) => { setPicking(false); setPicked({ food: f }) }}
            extra={(q) => <MarketSearch q={q} onPick={(f) => { setPicking(false); setPicked({ food: f }) }} />} />
        </Sheet>
      )}
      {creating && <CreateFoodSheet onClose={() => setCreating(false)} onSaved={(f) => { setCreating(false); setPicking(false); setPicked({ food: { ...f, kind: f.source } }) }} />}
      {picked && (
        <AmountSheet food={picked.food} initialG={picked.index != null ? items[picked.index].g : 100} confirmLabel={picked.index != null ? 'Guardar' : 'Añadir'}
          onClose={() => setPicked(null)}
          onConfirm={(g) => {
            if (picked.index != null) setItems(items.map((it, i) => (i === picked.index ? { ...it, g } : it)))
            else setItems([...items, { foodId: picked.food.id, g }])
            setPicked(null)
          }}
          onDelete={picked.index != null ? () => { setItems(items.filter((_, i) => i !== picked.index)); setPicked(null) } : undefined} />
      )}
    </div>
  )
}
