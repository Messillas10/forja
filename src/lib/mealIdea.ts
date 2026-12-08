import { BASE_LOGGABLE, fmt, scale, sum, type Loggable, type Macros } from './nutrition'
import type { MainMeal } from './mealPlan'

/**
 * Propuesta de plato: una base de carbohidrato, una de proteína y una de grasa,
 * con las cantidades calculadas para llegar a lo que le falta a esa comida.
 */

type Unit = { g: number; one: string; many: string }
interface Part { id: string; short: string; unit?: Unit; step: number; max: number }

const EGG: Unit = { g: 50, one: 'huevo', many: 'huevos' }
const SLICE: Unit = { g: 30, one: 'rebanada de pan', many: 'rebanadas de pan' }
const BANANA: Unit = { g: 118, one: 'plátano', many: 'plátanos' }
const TBSP: Unit = { g: 13.5, one: 'cucharada de aceite', many: 'cucharadas de aceite' }

const P = {
  arroz: { id: 'usda-168877', short: 'arroz (en crudo)', step: 10, max: 150 },
  pasta: { id: 'usda-169736', short: 'pasta (en crudo)', step: 10, max: 150 },
  patata: { id: 'usda-170440', short: 'patata cocida', step: 25, max: 600 },
  boniato: { id: 'usda-168483', short: 'boniato al horno', step: 25, max: 500 },
  avena: { id: 'usda-173904', short: 'copos de avena', step: 10, max: 120 },
  pan: { id: 'usda-172688', short: 'pan integral', unit: SLICE, step: 1, max: 4 },
  platano: { id: 'usda-173944', short: 'plátano', unit: BANANA, step: 1, max: 2 },
  tortitas: { id: 'usda-170250', short: 'tortitas de arroz', step: 10, max: 60 },
  pollo: { id: 'usda-171077', short: 'pechuga de pollo (en crudo)', step: 10, max: 250 },
  ternera: { id: 'usda-174763', short: 'filete de ternera magro (en crudo)', step: 10, max: 250 },
  atun: { id: 'usda-173709', short: 'atún al natural', step: 10, max: 200 },
  salmon: { id: 'usda-175167', short: 'salmón (en crudo)', step: 10, max: 200 },
  huevo: { id: 'usda-171287', short: 'huevo', unit: EGG, step: 1, max: 4 },
  griego: { id: 'usda-170894', short: 'yogur griego desnatado', step: 25, max: 400 },
  requeson: { id: 'usda-172182', short: 'requesón', step: 25, max: 300 },
  pavo: { id: 'usda-172941', short: 'fiambre de pavo', step: 10, max: 120 },
  aceite: { id: 'usda-171413', short: 'aceite de oliva', unit: TBSP, step: 0.5, max: 2 },
  nueces: { id: 'usda-170187', short: 'nueces', step: 5, max: 40 },
  almendras: { id: 'usda-170567', short: 'almendras', step: 5, max: 40 },
  aguacate: { id: 'usda-171705', short: 'aguacate', step: 25, max: 150 },
} satisfies Record<string, Part>

/** Combinaciones de cada comida: [carbohidrato, proteína, grasa]. */
const COMBOS: Record<MainMeal, [Part, Part, Part][]> = {
  desayuno: [[P.avena, P.griego, P.nueces], [P.pan, P.huevo, P.aceite], [P.pan, P.pavo, P.aguacate]],
  comida: [[P.arroz, P.pollo, P.aceite], [P.pasta, P.atun, P.aceite], [P.patata, P.ternera, P.aceite], [P.boniato, P.salmon, P.aceite]],
  merienda: [[P.pan, P.atun, P.aceite], [P.platano, P.griego, P.almendras], [P.tortitas, P.requeson, P.nueces]],
  cena: [[P.patata, P.huevo, P.aceite], [P.arroz, P.pollo, P.aguacate], [P.pasta, P.atun, P.aceite], [P.boniato, P.salmon, P.aceite]],
}

export const comboCount = (meal: MainMeal) => COMBOS[meal].length

const food = new Map(BASE_LOGGABLE.map((f) => [f.id, f]))

export interface IdeaItem { food: Loggable; g: number; text: string }
export interface Idea { items: IdeaItem[]; total: Macros; /** Carbohidrato que no cabe en un plato normal. */ extraC: number }

/** Cantidad en gramos para cubrir `need` del macro `k`, redondeada a la unidad de la pieza. */
function amount(part: Part, need: number, k: 'p' | 'c' | 'f') {
  const f = food.get(part.id)!
  if (need <= 0 || !f[k]) return 0
  const g = (need / f[k]) * 100
  const per = part.unit?.g ?? 1
  const n = Math.min(part.max, Math.round(g / per / part.step) * part.step)
  return n * per
}

function describe(part: Part, g: number) {
  if (!part.unit) return `${fmt(g)} g de ${part.short}`
  const n = Math.round((g / part.unit.g) * 2) / 2
  if (n === 0.5) return `½ ${part.unit.one}`
  return `${n.toLocaleString('es')} ${n <= 1 ? part.unit.one : part.unit.many}`
}

/** Propuesta para lo que le falta a una comida (`need` = objetivo − lo ya apuntado). */
export function mealIdea(meal: MainMeal, need: Macros, variant = 0): Idea | null {
  if (need.p < 8 && need.c < 15 && need.f < 5) return null
  const [carb, prot, fat] = COMBOS[meal][variant % COMBOS[meal].length]
  const items: IdeaItem[] = []
  const got = () => sum(items.map((i) => scale(i.food, i.g)))
  const push = (part: Part, g: number) => { if (g > 0) items.push({ food: food.get(part.id)!, g, text: describe(part, g) }) }

  push(carb, need.c >= 15 ? amount(carb, need.c, 'c') : 0)
  // Si el plato no llega a su carbohidrato con la base, se complementa con fruta o pan.
  const cLeft = need.c - got().c
  if (cLeft >= 20) {
    const side = carb === P.platano ? P.pan : P.platano
    push(side, amount(side, cLeft, 'c'))
  }
  // Todo plato lleva algo de proteína (al menos ~10 g) si aún le falta.
  if (need.p > 0) push(prot, amount(prot, Math.max(10, need.p - got().p), 'p'))
  const fLeft = need.f - got().f
  push(fat, fLeft >= 4 ? amount(fat, fLeft, 'f') : 0)

  const total = got()
  return items.length ? { items, total, extraC: Math.max(0, need.c - total.c) } : null
}
