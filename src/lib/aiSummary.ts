import { db, getSetting } from '../db'
import type { Activity, DayType, FoodEntry } from '../types'
import { ACTIVITY, pace } from './cardio'
import { DAY_TYPE_LABEL, DAY_TYPES, dayDate, dayKey, dayTypeOf, MEAL_LABEL, MEALS, normalizeGoals, shiftDay, sum } from './nutrition'
import { buildSummary } from './summary'

const DAY = 86400000
const r = (n: number) => Math.round(n)
const r1 = (n: number) => Math.round(n * 10) / 10
const dShort = (day: string) => dayDate(day).toLocaleDateString('es', { weekday: 'short', day: '2-digit', month: '2-digit' })

/** Cómo debe comportarse la IA. Va dentro del archivo para que funcione en cualquier chat (app de Claude, Proyecto, Drive). */
const INSTRUCCIONES = `## Instrucciones para la IA
Eres el entrenador personal del atleta que te pasa este archivo. Es un atleta híbrido: fuerza (verse fuerte y definido), cardio, movilidad, alimentación y descanso. La recuperación y el sueño cuentan tanto como el entreno.
- Responde en español, corto y concreto: primero la respuesta (qué hacer, cuánto, cuándo), y el porqué solo si lo pide.
- Basa todo en estos datos. Si un dato no está, dilo; no lo inventes. Un día «sin apuntar» no es un día sin comer.
- Convierte la teoría en acciones: kg × reps, gramos de proteína, qué comer hoy con lo que le queda.
- Si citas un estudio, que sea real y dilo con autor y año; si no estás seguro, no cites.
- Si abajo hay un apartado «Mi plan», ese plan manda: ajusta dentro de él y propón cambiarlo solo si los datos lo justifican (y di por qué).
- Si algo del plan no aparece en los datos (un partido, una carrera), pregunta si se hizo y no se apuntó antes de concluir que no existe.
- No eres médico: ante dolor, lesión o síntomas raros, recomienda consultar a un profesional.`

export async function buildAiSummary(days = 14, notes = ''): Promise<string> {
  const now = Date.now()
  const today = dayKey(now)
  const from = shiftDay(today, -(days - 1))
  const [entries, activities, checks, weights, workouts, goals, plan] = await Promise.all([
    db.entries.where('day').between(shiftDay(today, -55), today, true, true).toArray(),
    db.activities.where('startedAt').above(now - 56 * DAY).toArray(),
    db.checks.toArray(),
    db.bodyweights.toArray(),
    db.workouts.filter((w) => !!w.endedAt).toArray(),
    getSetting<unknown>('goals', null).then(normalizeGoals),
    getSetting<string>('plan', ''),
  ])
  const byDay = new Map<string, FoodEntry[]>()
  for (const e of entries) byDay.set(e.day, [...(byDay.get(e.day) ?? []), e])
  const actByDay = new Map<string, Activity[]>()
  for (const a of activities) actByDay.set(dayKey(a.startedAt), [...(actByDay.get(dayKey(a.startedAt)) ?? []), a])
  const creatine = new Set(checks.filter((c) => c.key === 'creatina').map((c) => c.day))
  const checkVal = (day: string, key: string) => checks.find((c) => c.id === `${day}:${key}`)?.value
  const out: string[] = []

  out.push('# Forja · todos mis datos (fuerza, cardio y alimentación)')
  out.push(`Generado: ${new Date(now).toLocaleString('es')}. Detalle de los últimos ${days} días y tendencias de 8 semanas.`)
  out.push('')
  out.push(INSTRUCCIONES)
  out.push('')
  if (plan.trim()) {
    out.push('## Mi plan (lo acordado con mi entrenador; manda sobre lo genérico)')
    // El título del plan sobra y sus apartados bajan de nivel para no confundirse con los del resumen.
    out.push(plan.trim().replace(/^# .*\n+/, '').replace(/^#+ /gm, '### '))
    out.push('')
  }
  out.push('## Lo que quiero comentar')
  out.push(notes.trim() || '(nada)')
  out.push('')

  out.push('## Objetivos diarios de alimentación (según el tipo de día)')
  for (const t of DAY_TYPES) {
    const g = goals[t.key]
    out.push(`- ${t.label}: ${g.kcal} kcal · P ${g.p} g · C ${g.c} g · G ${g.f} g`)
  }
  out.push('')

  // Día a día
  out.push(`## Día a día (últimos ${days} días)`)
  out.push('| Día | Tipo | kcal (objetivo) | P | C | G | Creatina | Agua (L) | Sueño (h, calidad 1-5) | Gimnasio | Cardio/deporte | Peso |')
  out.push('|---|---|---|---|---|---|---|---|---|---|---|---|')
  for (let i = 0; i < days; i++) {
    const day = shiftDay(from, i)
    const es = byDay.get(day) ?? []
    const t = sum(es)
    const gym = workouts.filter((w) => dayKey(w.startedAt) === day).map((w) => w.name).join(', ')
    const card = (actByDay.get(day) ?? []).map((a) => `${ACTIVITY[a.type].label} ${r(a.minutes)}′${a.km ? ` ${r1(a.km)} km` : ''}`).join(', ')
    const kg = weights.filter((w) => dayKey(w.date) === day).map((w) => `${r1(w.kg)}${w.cond && w.cond !== 'normal' ? ` (${w.cond})` : ''}`).join(', ')
    const type = dayTypeOf({ manual: checkVal(day, 'tipo') as DayType | undefined, gym: !!gym, cardio: !!card })
    const food = es.length ? `${r(t.kcal)} (${goals[type].kcal}) | ${r(t.p)} | ${r(t.c)} | ${r(t.f)}` : `sin apuntar (${goals[type].kcal}) | | | `
    const h = checkVal(day, 'sueno')
    const q = checkVal(day, 'sueno_calidad')
    const sleep = h != null ? `${h}${q != null ? `, ${q}` : ''}` : '—'
    out.push(`| ${dShort(day)} | ${DAY_TYPE_LABEL[type]} | ${food} | ${creatine.has(day) ? 'sí' : '—'} | ${checkVal(day, 'agua') ? r1((checkVal(day, 'agua') as number) / 1000) : '—'} | ${sleep} | ${gym || '—'} | ${card || '—'} | ${kg || '—'} |`)
  }
  out.push('')

  // Comidas detalladas
  out.push('## Qué comí (últimos 7 días)')
  for (let i = 0; i < 7; i++) {
    const day = shiftDay(today, -i)
    const es = byDay.get(day)
    if (!es?.length) continue
    out.push(`### ${dShort(day)}`)
    for (const m of MEALS) {
      const items = es.filter((e) => e.meal === m.key)
      if (!items.length) continue
      const t = sum(items)
      out.push(`- ${MEAL_LABEL[m.key]} (${r(t.kcal)} kcal, P ${r(t.p)}): ${items.map((e) => `${e.name} ${r(e.g)} g`).join(', ')}`)
    }
  }
  if (![...Array(7).keys()].some((i) => byDay.get(shiftDay(today, -i))?.length)) out.push('(nada apuntado)')
  out.push('')

  // Cardio
  out.push('## Cardio y deportes (8 semanas, de reciente a antiguo)')
  const acts = [...activities].sort((a, b) => b.startedAt - a.startedAt)
  if (!acts.length) out.push('(nada)')
  for (const a of acts) {
    const extra = [a.km ? `${r1(a.km)} km` : null, pace(a) ? `${pace(a)} min/km` : null, a.elevGain ? `+${a.elevGain} m` : null, a.rpe ? `RPE ${a.rpe}` : null].filter(Boolean).join(', ')
    out.push(`- ${dShort(dayKey(a.startedAt))} · ${ACTIVITY[a.type].label} ${r(a.minutes)} min${extra ? ` (${extra})` : ''}${a.notes ? ` — «${a.notes}»` : ''}`)
  }
  out.push('')

  // Tendencias semanales
  out.push('## Tendencias por semana (semana 0 = últimos 7 días)')
  out.push('| Semana | Días apuntados | kcal media | Proteína media | Entrenos gym | Cardio (min) | Peso medio |')
  out.push('|---|---|---|---|---|---|---|')
  for (let wk = 0; wk < 8; wk++) {
    const daysW = [...Array(7).keys()].map((i) => shiftDay(today, -(wk * 7 + i)))
    const logged = daysW.filter((d) => byDay.get(d)?.length)
    const tots = logged.map((d) => sum(byDay.get(d)!))
    const avg = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN)
    const start = dayDate(daysW[6]).getTime()
    const end = start + 7 * DAY
    const gym = workouts.filter((w) => w.startedAt >= start && w.startedAt < end).length
    const cMin = activities.filter((a) => a.startedAt >= start && a.startedAt < end).reduce((a, x) => a + x.minutes, 0)
    const kgs = weights.filter((w) => w.date >= start && w.date < end && (!w.cond || w.cond === 'normal')).map((w) => w.kg)
    const f = (n: number) => (Number.isNaN(n) ? '—' : String(r(n)))
    out.push(`| ${wk} | ${logged.length}/7 | ${f(avg(tots.map((t) => t.kcal)))} | ${f(avg(tots.map((t) => t.p)))} | ${gym} | ${r(cMin)} | ${kgs.length ? r1(avg(kgs)) : '—'} |`)
  }
  out.push('')

  // Fuerza: el resumen de siempre (sesiones, sobrecarga, series por músculo, rutinas)
  const gymText = await buildSummary(days, '')
  out.push(gymText.replace(/^# Forja · resumen de entrenamiento/, '# Fuerza (gimnasio)').replace(/## Comentarios del atleta\n[^\n]*\n\n/, ''))
  return out.join('\n')
}
