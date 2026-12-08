import type { Routine, Workout } from '../types'

/**
 * Grupo de rotación de una rutina: «1 · Torso» → «1», «B · Torso (semana de 2 días)» → «B».
 * Si el nombre no empieza por un código corto (≤ 2 caracteres), no tiene grupo: es una rutina extra.
 */
export const groupOf = (name: string) => {
  const first = name.trim().split(/\s+/)[0]
  return first.length <= 2 ? first.toUpperCase() : name
}

const isCoded = (name: string) => name.trim().split(/\s+/)[0].length <= 2

function mondayOf(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}

/**
 * Siguiente rutina: el grupo que sigue al del último entreno con rutina (1 → 2 → 1…).
 * Las rutinas sin código («Full body (tercer día)») quedan fuera de la rotación: solo se
 * proponen cuando esta semana ya se han hecho todos los grupos (el tercer día).
 */
export function nextRoutine(routines: Routine[], workouts: Workout[], now = Date.now()): Routine | undefined {
  if (!routines.length) return undefined
  const rotation = routines.some((r) => isCoded(r.name)) ? routines.filter((r) => isCoded(r.name)) : routines
  const extras = routines.filter((r) => !rotation.includes(r))
  const groups = [...new Set(rotation.map((r) => groupOf(r.name)))].sort((a, b) => a.localeCompare(b, 'es'))
  const firstOf = (g: string) => rotation.filter((r) => groupOf(r.name) === g).sort((a, b) => a.name.length - b.name.length)[0]
  const done = workouts.filter((w) => w.endedAt && w.routineId).sort((a, b) => b.startedAt - a.startedAt)
  const byId = new Map(routines.map((r) => [r.id, r]))

  if (extras.length) {
    const monday = mondayOf(now)
    const thisWeek = new Set(done.filter((w) => w.startedAt >= monday).map((w) => byId.get(w.routineId))
      .filter((r) => r && rotation.includes(r)).map((r) => groupOf(r!.name)))
    const extraDone = done.some((w) => w.startedAt >= monday && extras.includes(byId.get(w.routineId)!))
    if (groups.every((g) => thisWeek.has(g)) && !extraDone) return extras[0]
  }

  const last = done.map((w) => byId.get(w.routineId)).find((r) => r && rotation.includes(r))
  if (!last) return firstOf(groups[0])
  const i = groups.indexOf(groupOf(last.name))
  return firstOf(groups[(i + 1) % groups.length])
}
