export type Muscle =
  | 'pecho'
  | 'dorsales'
  | 'espalda_media'
  | 'trapecio'
  | 'lumbares'
  | 'hombro_anterior'
  | 'hombro_lateral'
  | 'hombro_posterior'
  | 'biceps'
  | 'triceps'
  | 'antebrazo'
  | 'cuadriceps'
  | 'isquios'
  | 'gluteos'
  | 'aductores'
  | 'gemelos'
  | 'abdominales'
  | 'oblicuos'

export type Equipment =
  | 'barra'
  | 'mancuerna'
  | 'maquina'
  | 'polea'
  | 'peso_corporal'
  | 'kettlebell'
  | 'barra_z'
  | 'banda'
  | 'smith'

/**
 * weight_reps: carga externa × repeticiones (press banca)
 * bodyweight_reps: solo repeticiones (flexiones)
 * weighted_bodyweight: peso corporal + lastre (dominadas lastradas)
 * duration: tiempo (plancha)
 */
export type ExerciseType = 'weight_reps' | 'bodyweight_reps' | 'weighted_bodyweight' | 'duration'

export interface Exercise {
  id: string
  name: string
  primary: Muscle
  secondary: Muscle[]
  equipment: Equipment
  type: ExerciseType
  /** Incremento mínimo de carga en kg (para redondear sugerencias). */
  increment?: number
  /** Movimiento de tren inferior / multiarticular grande: progresa con saltos mayores. */
  lowerBody?: boolean
  custom?: boolean
}

export type SetKind = 'normal' | 'warmup' | 'drop' | 'failure'

export interface Workout {
  id?: number
  name: string
  startedAt: number
  endedAt?: number
  routineId?: number
  notes?: string
  /** RPE de sesión (Foster 2001), 1-10. */
  sessionRpe?: number
}

export interface WorkoutSet {
  id?: number
  workoutId: number
  exerciseId: string
  /** Orden del ejercicio dentro del entrenamiento. */
  exerciseOrder: number
  setIndex: number
  kind: SetKind
  weight?: number
  reps?: number
  rpe?: number
  durationSec?: number
  done: boolean
  completedAt?: number
}

export interface RoutineExercise {
  exerciseId: string
  sets: number
  repMin: number
  repMax: number
  targetRpe?: number
  restSec: number
}

export interface Routine {
  id?: number
  name: string
  exercises: RoutineExercise[]
  createdAt: number
}

/** Configuración de ejercicio dentro de un entrenamiento activo (objetivos, descanso). */
export interface WorkoutExerciseMeta {
  id?: number
  workoutId: number
  exerciseId: string
  exerciseOrder: number
  repMin?: number
  repMax?: number
  targetRpe?: number
  restSec: number
  /** Nota del atleta sobre este ejercicio en este entreno (sensaciones, máquina ocupada, molestias…). */
  notes?: string
}

/** Cómo venías al pesarte. Solo los «normales» (o sin marcar, los antiguos) cuentan para la media y el ritmo. */
export type WeighCond = 'normal' | 'ayunas' | 'comido'

export interface BodyWeight {
  id?: number
  /** Marca de tiempo de la medición. */
  date: number
  kg: number
  /** Condiciones del pesaje; sin valor = normal. */
  cond?: WeighCond
}

// ───────── Alimentación ─────────

export type FoodGroup =
  | 'carne' | 'pescado' | 'huevo' | 'lacteo' | 'cereal' | 'tuberculo' | 'legumbre'
  | 'fruta' | 'verdura' | 'fruto_seco' | 'grasa' | 'bebida' | 'plato' | 'otros'

export type Meal = 'desayuno' | 'comida' | 'merienda' | 'cena' | 'picoteo'

/** Alimento creado por el atleta (de una etiqueta) o traído de Open Food Facts. Valores por 100 g. */
export interface CustomFood {
  id: string
  name: string
  group: FoodGroup
  kcal: number
  p: number
  c: number
  f: number
  /** Gramos de una ración (la de la etiqueta o la habitual). */
  servingG?: number
  barcode?: string
  source: 'propio' | 'off'
  createdAt: number
}

export interface RecipeItem {
  foodId: string
  g: number
}

/** Receta: suma los ingredientes. `cookedG` = peso final si se pesa la olla (si no, la suma de ingredientes). */
export interface Recipe {
  id?: number
  name: string
  items: RecipeItem[]
  cookedG?: number
  /** Raciones en que se divide (para apuntar «1 ración»). */
  servings?: number
  createdAt: number
}

/** Lo que se ha comido. Guarda una copia de los valores para que el historial no cambie si se edita el alimento. */
export interface FoodEntry {
  id?: number
  /** Día local AAAA-MM-DD. */
  day: string
  meal: Meal
  foodId: string
  name: string
  g: number
  kcal: number
  p: number
  c: number
  f: number
  group?: FoodGroup
  at: number
}

/** Objetivo de un día. */
export interface DayGoal {
  kcal: number
  p: number
  c: number
  f: number
}

/**
 * Tipo de día para la alimentación periodizada: se come más (sobre todo carbohidratos) los días de más carga
 * (Thomas, Erdman y Burke 2016, posición ACSM/AND/DC). La proteína se mantiene estable.
 */
export type DayType = 'descanso' | 'fuerza' | 'cardio' | 'doble'

export type NutritionGoals = Record<DayType, DayGoal>

/** Casillas diarias (creatina, horas de sueño, tipo de día elegido a mano…). id = «AAAA-MM-DD:clave». */
export interface DayCheck {
  id: string
  day: string
  key: string
  at: number
  /** Valor opcional: horas dormidas, calidad 1-5, tipo de día… */
  value?: number | string
}

// ───────── Cardio y deportes ─────────

export type ActivityType = 'carrera' | 'futbol' | 'bici' | 'caminar' | 'padel' | 'natacion' | 'otro'

export interface Activity {
  id?: number
  type: ActivityType
  startedAt: number
  minutes: number
  km?: number
  /** RPE de sesión 1-10 (Foster 2001): permite sumar su carga a la del gimnasio. */
  rpe?: number
  /** Desnivel positivo en metros (si viene de un GPX). */
  elevGain?: number
  notes?: string
  source?: 'manual' | 'gpx'
}

/** Ajustes sueltos guardados en la base de datos (para que viajen en la copia). */
export interface Setting {
  key: string
  value: unknown
}
