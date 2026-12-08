import type { Activity, DayGoal, FoodEntry, Meal, Workout } from '../types'
import { ACTIVITY } from './cardio'
import { atwater, sum, type Macros } from './nutrition'

export type MainMeal = Exclude<Meal, 'picoteo'>
export const MAIN_MEALS: MainMeal[] = ['desayuno', 'comida', 'merienda', 'cena']

/** Hora típica de cada comida (para saber cuál cae justo después de entrenar). */
export const MEAL_HOUR: Record<MainMeal, number> = { desayuno: 8.5, comida: 14, merienda: 18, cena: 21 }

/** Reparto base del día. */
const BASE: Record<MainMeal, number> = { desayuno: 0.25, comida: 0.35, merienda: 0.15, cena: 0.25 }

/** Si la comida cae más de 4 h después de entrenar, ya no cuenta como «la de después». */
const POST_WINDOW_H = 4

export interface Session { kind: 'fuerza' | 'cardio'; label: string; start: number; end: number }

export interface MealTarget extends Macros {
  /** Sesión tras la que va esta comida (más carbohidratos, menos grasa). */
  after?: Session
}

const hourOf = (t: number) => {
  const d = new Date(t)
  return d.getHours() + d.getMinutes() / 60
}

/** Sesiones del día en horas locales. Un entreno sin terminar acaba «ahora». */
export function sessionsOf(workouts: Workout[], acts: Activity[], now = Date.now()): Session[] {
  return [
    ...workouts.map((w) => ({ kind: 'fuerza' as const, label: w.name, start: hourOf(w.startedAt), end: hourOf(w.endedAt ?? now) })),
    ...acts.map((a) => ({
      kind: 'cardio' as const, label: ACTIVITY[a.type].label,
      start: hourOf(a.startedAt), end: hourOf(a.startedAt + a.minutes * 60000),
    })),
  ]
}

/** Comida que va justo después de cada sesión. */
export function postMeals(sessions: Session[]) {
  const out = new Map<MainMeal, Session>()
  for (const s of [...sessions].sort((a, b) => a.end - b.end)) {
    const m = MAIN_MEALS.find((k) => MEAL_HOUR[k] >= s.end && MEAL_HOUR[k] - s.end <= POST_WINDOW_H)
    // Si dos sesiones comparten comida, manda el cardio (gasta más glucógeno).
    if (m && (!out.has(m) || s.kind === 'cardio')) out.set(m, s)
  }
  return out
}

/**
 * Pesos de reparto por macro.
 * - Proteína: a partes iguales (repartirla en 4 tomas es lo que mejor funciona para ganar músculo;
 *   Schoenfeld y Aragon 2018, ~0,4 g/kg por comida).
 * - Carbohidratos: más en la comida de después de entrenar, para reponer glucógeno; sobre todo tras el
 *   cardio (Burke et al. 2011; Kerksick et al. 2017, ISSN).
 * - Grasa: menos en esa comida, para que el plato de después sea más ligero; el resto del día la compensa.
 */
function weights(post: Map<MainMeal, Session>) {
  const p = {} as Record<MainMeal, number>
  const c = {} as Record<MainMeal, number>
  const f = {} as Record<MainMeal, number>
  for (const m of MAIN_MEALS) {
    const s = post.get(m)
    p[m] = 1
    c[m] = BASE[m] * (s ? (s.kind === 'cardio' ? 1.6 : 1.3) : 1)
    f[m] = BASE[m] * (s ? 0.5 : 1)
  }
  return { p, c, f }
}

function share(w: Record<MainMeal, number>, meals: MainMeal[], m: MainMeal) {
  const total = meals.reduce((a, k) => a + w[k], 0)
  return total ? w[m] / total : 0
}

/**
 * Objetivo de cada comida principal.
 * Las que ya tienen algo apuntado se quedan con su parte del plan; lo que falta del día
 * (objetivo − todo lo comido, picoteo incluido) se reparte entre las comidas que quedan.
 */
export function planMeals(goal: DayGoal, entries: FoodEntry[], sessions: Session[]): Record<MainMeal, MealTarget> {
  const post = postMeals(sessions)
  const w = weights(post)
  const eaten = sum(entries)
  const empty = MAIN_MEALS.filter((m) => !entries.some((e) => e.meal === m))
  const left = { p: Math.max(0, goal.p - eaten.p), c: Math.max(0, goal.c - eaten.c), f: Math.max(0, goal.f - eaten.f) }
  const out = {} as Record<MainMeal, MealTarget>
  for (const m of MAIN_MEALS) {
    const [base, pool] = empty.includes(m) ? [left, empty] : [goal, MAIN_MEALS]
    const p = base.p * share(w.p, pool, m)
    const c = base.c * share(w.c, pool, m)
    const f = base.f * share(w.f, pool, m)
    out[m] = { p, c, f, kcal: atwater(p, c, f), after: post.get(m) }
  }
  return out
}

/** Qué macro le falta a un plato ya apuntado (menos del 40 % de su objetivo). */
export function missing(target: Macros, got: Macros) {
  const out: ('p' | 'c' | 'f')[] = []
  for (const k of ['p', 'c', 'f'] as const) if (target[k] >= 5 && got[k] < target[k] * 0.4) out.push(k)
  return out
}

export const MACRO_NAME = { p: 'proteína', c: 'carbohidrato', f: 'grasa' } as const
export const MACRO_EXAMPLES = {
  p: 'pollo, huevos, atún, yogur griego, legumbres',
  c: 'arroz, pasta, pan, patata, avena, fruta',
  f: 'aceite de oliva, aguacate, frutos secos, queso',
} as const
