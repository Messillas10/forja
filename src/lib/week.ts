import type { ActivityType } from '../types'

/** Qué toca un día de la semana tipo. */
export interface DayPlan {
  kind: 'fuerza' | 'cardio' | 'descanso'
  /** Para los días de cardio: la actividad que se apunta por defecto. */
  act?: ActivityType
  /** Texto corto que sale en «Hoy», p. ej. «Carrera suave 30-40 min». */
  label?: string
}

/** Lunes a domingo. */
export type WeekPlan = DayPlan[]

export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

/** Fase 1 del plan híbrido (hasta febrero de 2027): A lun, carrera mar, B mié, C jue, fútbol el finde. */
export const DEFAULT_WEEK: WeekPlan = [
  { kind: 'fuerza' },
  { kind: 'cardio', act: 'carrera', label: 'Carrera suave 30-40 min' },
  { kind: 'fuerza' },
  { kind: 'fuerza' },
  { kind: 'descanso', label: 'Descanso o movilidad' },
  { kind: 'cardio', act: 'futbol', label: 'Fútbol' },
  { kind: 'descanso' },
]

/** 0 = lunes … 6 = domingo. */
export const weekdayIdx = (d = new Date()) => (d.getDay() + 6) % 7

export function normalizeWeek(w: unknown): WeekPlan {
  return Array.isArray(w) && w.length === 7 ? (w as WeekPlan) : DEFAULT_WEEK
}
