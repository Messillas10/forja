import { describe, expect, it } from 'vitest'
import type { Routine, Workout } from '../types'
import { nextRoutine } from './routines'

const R = (id: number, name: string) => ({ id, name, createdAt: 0, exercises: [] }) as Routine
const T = R(1, '1 · Torso'), P = R(2, '2 · Pierna'), F = R(3, 'Full body (tercer día)')
const MON = new Date(2026, 11, 7, 10).getTime() // lunes 7/12/2026
const W = (routine: Routine, daysAfterMon: number) =>
  ({ name: routine.name, routineId: routine.id, startedAt: MON + daysAfterMon * 86400000, endedAt: MON + daysAfterMon * 86400000 + 3600000 }) as Workout

describe('rotación torso / pierna con full body extra', () => {
  const all = [T, P, F]
  it('sin historial empieza por torso', () => expect(nextRoutine(all, [], MON)?.name).toBe('1 · Torso'))
  it('alterna torso y pierna', () => {
    expect(nextRoutine(all, [W(T, 2)], MON + 3 * 86400000)?.name).toBe('2 · Pierna')
  })
  it('con torso y pierna hechos esta semana, propone el full body', () => {
    expect(nextRoutine(all, [W(T, 2), W(P, 3)], MON + 5 * 86400000)?.name).toBe('Full body (tercer día)')
  })
  it('tras el full body vuelve a la rotación', () => {
    expect(nextRoutine(all, [W(T, 2), W(P, 3), W(F, 5)], MON + 6 * 86400000)?.name).toBe('1 · Torso')
  })
  it('la semana siguiente sigue la rotación, no el extra', () => {
    expect(nextRoutine(all, [W(T, 2), W(P, 3)], MON + 7 * 86400000)?.name).toBe('1 · Torso')
  })
  it('rutinas viejas sin código siguen funcionando', () => {
    expect(nextRoutine([R(9, 'Push'), R(8, 'Pull')], [], MON)?.name).toBe('Pull')
  })
})

import { DEFAULT_WEEK, normalizeWeek } from './week'
describe('semana tipo', () => {
  it('la semana por defecto antigua guardada pasa a la nueva', () => {
    const old = [{ kind: 'fuerza' }, { kind: 'cardio', act: 'carrera', label: 'Carrera suave 30-40 min' }, { kind: 'fuerza' }, { kind: 'fuerza' }, { kind: 'descanso', label: 'Descanso o movilidad' }, { kind: 'cardio', act: 'futbol', label: 'Fútbol' }, { kind: 'descanso' }]
    expect(normalizeWeek(old)).toBe(DEFAULT_WEEK)
  })
  it('una semana personalizada se respeta', () => {
    const mine = DEFAULT_WEEK.map((d, i) => (i === 3 ? { kind: 'fuerza' as const } : d))
    expect(normalizeWeek(mine)).toBe(mine)
  })
})
