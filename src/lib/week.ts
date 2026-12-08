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

/**
 * Fase 1 del plan híbrido (hasta febrero de 2027), con partido el domingo:
 * Torso lun, carrera mar, Pierna mié, Full body vie, fútbol (o 4×4 sin partido) dom.
 */
export const DEFAULT_WEEK: WeekPlan = [
  { kind: 'fuerza' },
  { kind: 'cardio', act: 'carrera', label: 'Carrera suave 30-40 min' },
  { kind: 'fuerza' },
  { kind: 'descanso', label: 'Descanso o 20-30 min muy suaves' },
  { kind: 'fuerza' },
  { kind: 'descanso', label: 'Descanso: mañana hay partido' },
  { kind: 'cardio', act: 'futbol', label: 'Fútbol (sin partido: 4×4)' },
]

/** 0 = lunes … 6 = domingo. */
export const weekdayIdx = (d = new Date()) => (d.getDay() + 6) % 7

/** Semanas que fueron la de por defecto: si alguien la tiene guardada sin tocar, pasa a la actual. */
const OLD_DEFAULTS = [
  '[{"kind":"fuerza"},{"kind":"cardio","act":"carrera","label":"Carrera suave 30-40 min"},{"kind":"fuerza"},{"kind":"fuerza"},{"kind":"descanso","label":"Descanso o movilidad"},{"kind":"cardio","act":"futbol","label":"Fútbol"},{"kind":"descanso"}]',
]

export function normalizeWeek(w: unknown): WeekPlan {
  if (!Array.isArray(w) || w.length !== 7) return DEFAULT_WEEK
  return OLD_DEFAULTS.includes(JSON.stringify(w)) ? DEFAULT_WEEK : (w as WeekPlan)
}
