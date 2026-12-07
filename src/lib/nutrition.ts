import { BASE_FOODS, type BaseFood } from '../data/foods'
import type { CustomFood, DayType, FoodEntry, FoodGroup, Meal, NutritionGoals, Recipe } from '../types'

export const MEALS: { key: Meal; label: string }[] = [
  { key: 'desayuno', label: 'Desayuno' },
  { key: 'comida', label: 'Comida' },
  { key: 'merienda', label: 'Merienda' },
  { key: 'cena', label: 'Cena' },
  { key: 'picoteo', label: 'Picoteo' },
]
export const MEAL_LABEL = Object.fromEntries(MEALS.map((m) => [m.key, m.label])) as Record<Meal, string>

export const GROUP_LABEL: Record<FoodGroup, string> = {
  carne: 'Carne', pescado: 'Pescado', huevo: 'Huevos', lacteo: 'Lácteos', cereal: 'Cereales y pan', tuberculo: 'Patata y boniato',
  legumbre: 'Legumbres', fruta: 'Fruta', verdura: 'Verdura', fruto_seco: 'Frutos secos y semillas', grasa: 'Aceites y grasas',
  bebida: 'Bebidas', plato: 'Platos', otros: 'Otros',
}

/**
 * Objetivos de partida (provisionales hasta ajustar el perfil): día de fuerza = 2740 kcal, 100 g P, 380 g C, 91 g G.
 * Descanso: −100 g de carbohidratos. Día doble (fuerza + cardio): +60 g. Proteína y grasa fijas.
 */
export const DEFAULT_GOALS: NutritionGoals = {
  descanso: { kcal: 2340, p: 100, c: 280, f: 91 },
  fuerza: { kcal: 2740, p: 100, c: 380, f: 91 },
  cardio: { kcal: 2740, p: 100, c: 380, f: 91 },
  doble: { kcal: 2980, p: 100, c: 440, f: 91 },
}
export const DAY_TYPES: { key: DayType; label: string }[] = [
  { key: 'descanso', label: 'Descanso' },
  { key: 'fuerza', label: 'Fuerza' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'doble', label: 'Doble' },
]
export const DAY_TYPE_LABEL = Object.fromEntries(DAY_TYPES.map((d) => [d.key, d.label])) as Record<DayType, string>

/** Tipo de día: el elegido a mano manda; si no, lo que se ha registrado ese día. */
export function dayTypeOf(opts: { manual?: DayType; gym: boolean; cardio: boolean }): DayType {
  if (opts.manual) return opts.manual
  if (opts.gym && opts.cardio) return 'doble'
  if (opts.gym) return 'fuerza'
  if (opts.cardio) return 'cardio'
  return 'descanso'
}

/** Lee objetivos guardados con el formato antiguo ({kcal, p}) o el nuevo. */
export function normalizeGoals(g: unknown): NutritionGoals {
  if (g && typeof g === 'object' && 'fuerza' in g) return { ...DEFAULT_GOALS, ...(g as NutritionGoals) }
  return DEFAULT_GOALS
}

/** Macros por 100 g de cualquier cosa que se pueda apuntar. */
export interface Macros { kcal: number; p: number; c: number; f: number }
export interface Loggable extends Macros {
  id: string
  name: string
  group?: FoodGroup
  kind: 'base' | 'propio' | 'off' | 'receta'
  portions?: { label: string; g: number }[]
}

export const ZERO: Macros = { kcal: 0, p: 0, c: 0, f: 0 }
export const add = (a: Macros, b: Macros): Macros => ({ kcal: a.kcal + b.kcal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f })
export const scale = (m: Macros, g: number): Macros => ({ kcal: (m.kcal * g) / 100, p: (m.p * g) / 100, c: (m.c * g) / 100, f: (m.f * g) / 100 })
export const sum = (l: Macros[]) => l.reduce(add, ZERO)

const baseById = new Map(BASE_FOODS.map((f) => [f.id, f]))
export const fromBase = (f: BaseFood): Loggable => ({ ...f, kind: 'base' })
export const fromCustom = (f: CustomFood): Loggable => ({
  id: f.id, name: f.name, group: f.group, kcal: f.kcal, p: f.p, c: f.c, f: f.f, kind: f.source,
  portions: f.servingG ? [{ label: `1 ración (${fmt(f.servingG)} g)`, g: f.servingG }] : undefined,
})

/** Resuelve un id de alimento (base, propio o «r-N» de receta). */
export function resolveFood(id: string, custom: Map<string, CustomFood>, recipes: Map<number, Recipe>): Loggable | undefined {
  if (id.startsWith('r-')) {
    const r = recipes.get(Number(id.slice(2)))
    return r ? recipeAsFood(r, custom) : undefined
  }
  const b = baseById.get(id)
  if (b) return fromBase(b)
  const c = custom.get(id)
  return c ? fromCustom(c) : undefined
}

/** Totales de una receta (sus ingredientes) y sus valores por 100 g de plato terminado. */
export function recipeTotals(r: Pick<Recipe, 'items' | 'cookedG'>, custom: Map<string, CustomFood>) {
  let total = ZERO
  let rawG = 0
  for (const it of r.items) {
    const f = it.foodId.startsWith('r-') ? undefined : resolveFood(it.foodId, custom, new Map())
    if (!f) continue
    total = add(total, scale(f, it.g))
    rawG += it.g
  }
  const finalG = r.cookedG && r.cookedG > 0 ? r.cookedG : rawG
  return { total, rawG, finalG, per100: finalG ? scale(total, 10000 / finalG) : ZERO }
}

export function recipeAsFood(r: Recipe, custom: Map<string, CustomFood>): Loggable {
  const { per100, finalG } = recipeTotals(r, custom)
  const portions = [{ label: `Todo (${fmt(finalG)} g)`, g: finalG }]
  if (r.servings && r.servings > 1) portions.unshift({ label: `1 ración (${fmt(finalG / r.servings)} g)`, g: finalG / r.servings })
  return { id: `r-${r.id}`, name: r.name, group: 'plato', kind: 'receta', ...per100, portions }
}

export function entryFor(food: Loggable, g: number, day: string, meal: Meal): FoodEntry {
  const m = scale(food, g)
  return { day, meal, foodId: food.id, name: food.name, g, group: food.group, at: Date.now(), kcal: m.kcal, p: m.p, c: m.c, f: m.f }
}

/** Búsqueda sin tildes; prioriza lo que empieza por el término. */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
export function searchFoods(list: Loggable[], q: string): Loggable[] {
  const terms = norm(q).split(/\s+/).filter(Boolean)
  if (!terms.length) return list
  return list
    .filter((f) => terms.every((t) => norm(f.name).includes(t)))
    .sort((a, b) => Number(!norm(b.name).startsWith(terms[0])) - Number(!norm(a.name).startsWith(terms[0])) || a.name.length - b.name.length)
}

export const BASE_LOGGABLE = BASE_FOODS.map(fromBase)

/** Día local AAAA-MM-DD. */
export function dayKey(t: number | Date = Date.now()) {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function shiftDay(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}
export function dayDate(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Kcal a partir de macros (Atwater 4/4/9), para comprobar etiquetas. */
export const atwater = (p: number, c: number, f: number) => 4 * p + 4 * c + 9 * f

/** Raciones de fruta y verdura del día: cada 80 g cuenta una (criterio OMS/NHS «5 al día»). */
export function fiveADay(entries: FoodEntry[]) {
  const g = entries.filter((e) => e.group === 'fruta' || e.group === 'verdura').reduce((a, e) => a + e.g, 0)
  return Math.floor(g / 80)
}

export const fmt = (n: number) => Math.round(n).toLocaleString('es')
export const fmt1 = (n: number) => (Math.round(n * 10) / 10).toLocaleString('es')
