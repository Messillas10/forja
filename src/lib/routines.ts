import type { Routine, Workout } from '../types'

/**
 * Grupo de rotación de una rutina: «A · Full body» → «A», «B · Torso (semana de 2 días)» → «B».
 * Si el nombre no empieza por una letra/código corto, la rutina es su propio grupo.
 */
export const groupOf = (name: string) => {
  const first = name.trim().split(/\s+/)[0]
  return first.length <= 2 ? first.toUpperCase() : name
}

/** Siguiente rutina: el grupo que sigue al del último entreno con rutina (A → B → C → A). */
export function nextRoutine(routines: Routine[], workouts: Workout[]): Routine | undefined {
  if (!routines.length) return undefined
  const groups = [...new Set(routines.map((r) => groupOf(r.name)))].sort((a, b) => a.localeCompare(b, 'es'))
  const firstOf = (g: string) => routines.filter((r) => groupOf(r.name) === g).sort((a, b) => a.name.length - b.name.length)[0]
  const last = workouts.filter((w) => w.endedAt && w.routineId).sort((a, b) => b.startedAt - a.startedAt)[0]
  const lastRoutine = last && routines.find((r) => r.id === last.routineId)
  if (!lastRoutine) return firstOf(groups[0])
  const i = groups.indexOf(groupOf(lastRoutine.name))
  return firstOf(groups[(i + 1) % groups.length])
}
