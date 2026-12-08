import { describe, expect, it } from 'vitest'
import type { FoodEntry } from '../types'
import { missing, planMeals, postMeals, type Session } from './mealPlan'

const GOAL = { kcal: 2740, p: 100, c: 380, f: 91 }
const run: Session = { kind: 'cardio', label: 'Carrera', start: 11, end: 11.75 }
const gym: Session = { kind: 'fuerza', label: 'A', start: 17, end: 18.25 }
const total = (r: ReturnType<typeof planMeals>, k: 'p' | 'c' | 'f') => Object.values(r).reduce((a, m) => a + m[k], 0)

describe('macros por comida', () => {
  it('sin entreno: proteína a partes iguales y suma el objetivo del día', () => {
    const r = planMeals(GOAL, [], [])
    expect(r.desayuno.p).toBeCloseTo(25)
    expect(total(r, 'c')).toBeCloseTo(380)
    expect(total(r, 'f')).toBeCloseTo(91)
  })
  it('la comida de después del cardio lleva más carbohidrato y menos grasa', () => {
    const base = planMeals(GOAL, [], [])
    const r = planMeals(GOAL, [], [run])
    expect(r.comida.after?.label).toBe('Carrera')
    expect(r.comida.c).toBeGreaterThan(base.comida.c)
    expect(r.comida.f).toBeLessThan(base.comida.f)
    expect(total(r, 'c')).toBeCloseTo(380)
  })
  it('entreno a las 17-18:15: la de después es la cena, no la merienda', () => {
    expect([...postMeals([gym]).keys()]).toEqual(['cena'])
  })
  it('lo que falta se reparte entre las comidas que quedan', () => {
    const e = { meal: 'desayuno', p: 40, c: 100, f: 30, kcal: 830 } as FoodEntry
    const r = planMeals(GOAL, [e], [])
    expect(r.comida.p + r.merienda.p + r.cena.p).toBeCloseTo(60)
  })
  it('avisa del macro que falta en un plato', () => {
    expect(missing({ kcal: 0, p: 25, c: 90, f: 20 }, { kcal: 0, p: 30, c: 10, f: 15 })).toEqual(['c'])
  })
})
