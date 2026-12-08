import { describe, expect, it } from 'vitest'
import { mealIdea } from './mealIdea'

describe('propuesta de plato', () => {
  it('comida tras el cardio: arroz, pollo y aceite que cuadran con lo que falta', () => {
    const idea = mealIdea('comida', { kcal: 0, p: 30, c: 120, f: 15 })!
    expect(idea.items.map((i) => i.text)).toEqual(['150 g de arroz (en crudo)', '90 g de pechuga de pollo (en crudo)', '1 cucharada de aceite'])
    expect(idea.total.c).toBeGreaterThan(110)
    expect(Math.abs(idea.total.p - 30)).toBeLessThan(4)
  })
  it('los huevos van en unidades', () => {
    const idea = mealIdea('cena', { kcal: 0, p: 25, c: 60, f: 20 })!
    expect(idea.items[1].text).toMatch(/^\d huevos?$/)
  })
  it('otra opción cambia la combinación', () => {
    const a = mealIdea('comida', { kcal: 0, p: 30, c: 90, f: 15 }, 0)!
    const b = mealIdea('comida', { kcal: 0, p: 30, c: 90, f: 15 }, 1)!
    expect(a.items[0].text).not.toEqual(b.items[0].text)
  })
  it('si ya está completa no propone nada', () => {
    expect(mealIdea('cena', { kcal: 0, p: 2, c: 5, f: 1 })).toBeNull()
  })
})
