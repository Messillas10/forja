import type { Activity, ActivityType } from '../types'

export const ACTIVITY: Record<ActivityType, { label: string; distance: boolean }> = {
  carrera: { label: 'Carrera', distance: true },
  futbol: { label: 'Fútbol', distance: false },
  bici: { label: 'Bici', distance: true },
  caminar: { label: 'Caminar', distance: true },
  padel: { label: 'Pádel', distance: false },
  natacion: { label: 'Natación', distance: true },
  otro: { label: 'Otro', distance: false },
}

/** Ritmo en min/km («5:32»). */
export function pace(a: Pick<Activity, 'minutes' | 'km'>) {
  if (!a.km || !a.minutes) return null
  const s = Math.round((a.minutes * 60) / a.km)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Mejor tiempo estimado en una distancia a partir de una salida más larga o igual (Riegel 1981: T2 = T1·(D2/D1)^1.06). */
export function riegel(minutes: number, km: number, targetKm: number) {
  return minutes * (targetKm / km) ** 1.06
}

export const fmtMin = (m: number) => {
  const h = Math.floor(m / 60)
  const mm = Math.round(m % 60)
  return h ? `${h} h ${mm} min` : `${mm} min`
}
