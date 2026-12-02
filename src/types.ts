import type { ExerciseCategory } from './data/exercises'

export type FitnessLevel = 'principiante' | 'intermedio' | 'avanzado'

export type FitnessGoal = 'quemar_grasa' | 'tonificar' | 'movilidad' | 'fuerza'

export type EnergyLevel = 'baja' | 'media' | 'alta'

export type RoutineBlock = 'Calentamiento' | 'Bloque principal' | 'Vuelta a la calma'

export interface UserProfile {
  name: string
  weightKg: number
  heightCm: number
  age: number
  level: FitnessLevel
  goal: FitnessGoal
  discomforts: string
}

export interface EquipmentItem {
  id: string
  name: string
  detail: string
  enabled: boolean
}

export interface AppSettings {
  geminiApiKey: string
  soundEnabled: boolean
  wakeLockEnabled: boolean
}

export interface RoutineStep {
  exerciseId: string
  block: RoutineBlock
  workSeconds: number
  restSeconds: number
  rounds: number
  coachNote: string
}

export interface GeneratedRoutine {
  id: string
  title: string
  focus: string
  durationMinutes: number
  estimatedCalories: number
  source: 'gemini' | 'offline'
  summary: string
  steps: RoutineStep[]
}

export interface WorkoutSession {
  id: string
  dateIso: string
  title: string
  durationMinutes: number
  estimatedCalories: number
  effortRating: number
  categories: ExerciseCategory[]
}

export interface WeightEntry {
  dateIso: string
  weightKg: number
}

export interface AppData {
  version: number
  profile: UserProfile
  equipment: EquipmentItem[]
  settings: AppSettings
  history: WorkoutSession[]
  weightLog: WeightEntry[]
}
