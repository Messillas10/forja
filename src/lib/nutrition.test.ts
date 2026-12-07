import { describe, expect, it } from 'vitest'
import { BASE_FOODS } from '../data/foods'
import { atwater, dayKey, dayTypeOf, fiveADay, recipeTotals, scale, searchFoods, shiftDay, BASE_LOGGABLE } from './nutrition'
import { pace, riegel } from './cardio'
import type { FoodEntry } from '../types'

const chicken = BASE_FOODS.find((f) => f.name === 'Pechuga de pollo, cruda')!

describe('alimentación', () => {
  it('la base del USDA trae la pechuga con sus valores oficiales', () => {
    expect(chicken).toMatchObject({ kcal: 120, p: 22.5 })
    expect(BASE_FOODS.length).toBeGreaterThan(150)
  })
  it('escala por gramos', () => {
    expect(scale(chicken, 200).p).toBeCloseTo(45)
  })
  it('receta: valores por 100 g del plato terminado', () => {
    const rice = BASE_FOODS.find((f) => f.name === 'Arroz blanco, crudo')!
    const r = recipeTotals({ items: [{ foodId: chicken.id, g: 200 }, { foodId: rice.id, g: 100 }], cookedG: 600 }, new Map())
    expect(r.total.kcal).toBeCloseTo(240 + 365)
    expect(r.per100.kcal).toBeCloseTo((240 + 365) / 6)
    expect(r.rawG).toBe(300)
  })
  it('busca sin tildes', () => {
    expect(searchFoods(BASE_LOGGABLE, 'platano')[0].name).toBe('Plátano')
  })
  it('tipo de día', () => {
    expect(dayTypeOf({ gym: true, cardio: true })).toBe('doble')
    expect(dayTypeOf({ gym: false, cardio: false })).toBe('descanso')
    expect(dayTypeOf({ manual: 'cardio', gym: true, cardio: false })).toBe('cardio')
  })
  it('5 al día: 80 g por ración', () => {
    const e = (g: number, group: FoodEntry['group']) => ({ g, group }) as FoodEntry
    expect(fiveADay([e(182, 'fruta'), e(100, 'verdura'), e(500, 'carne')])).toBe(3)
  })
  it('días locales', () => {
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(atwater(10, 10, 10)).toBe(170)
  })
})

describe('cardio', () => {
  it('ritmo y Riegel', () => {
    expect(pace({ minutes: 25, km: 5 })).toBe('5:00')
    expect(riegel(25, 5, 10)).toBeCloseTo(25 * 2 ** 1.06)
  })
})
