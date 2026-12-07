import { db, getSetting } from '../db'
import type { DayType } from '../types'
import { dayDate, dayTypeOf, normalizeGoals } from './nutrition'

/** Todo lo que hace falta para saber qué tipo de día es y su objetivo. */
export async function loadDayContext(day: string) {
  const start = dayDate(day).getTime()
  const end = start + 86400000
  const [workouts, acts, manual, goalsRaw] = await Promise.all([
    db.workouts.where('startedAt').between(start, end).toArray(),
    db.activities.where('startedAt').between(start, end).toArray(),
    db.checks.get(`${day}:tipo`),
    getSetting<unknown>('goals', null),
  ])
  const goals = normalizeGoals(goalsRaw)
  const type = dayTypeOf({ manual: manual?.value as DayType | undefined, gym: workouts.length > 0, cardio: acts.length > 0 })
  return { type, manual: !!manual, goal: goals[type], goals, workouts, acts }
}

export async function setDayType(day: string, type: DayType | null) {
  if (type) await db.checks.put({ id: `${day}:tipo`, day, key: 'tipo', value: type, at: Date.now() })
  else await db.checks.delete(`${day}:tipo`)
}

export async function toggleCheck(day: string, key: string) {
  const id = `${day}:${key}`
  if (await db.checks.get(id)) await db.checks.delete(id)
  else await db.checks.put({ id, day, key, at: Date.now() })
}
