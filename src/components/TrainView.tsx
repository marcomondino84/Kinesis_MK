import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  Loader2,
  Play,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import { EXERCISES_CATALOG, type Exercise } from '../data/exercises'
import {
  generateRoutines,
  getTrainingContextHint,
  resolveGeminiApiKey,
} from '../services/routineGenerator'
import type { AppData, EnergyLevel, GeneratedRoutine } from '../types'
import { ExerciseGuideModal } from './ExerciseGuideModal'
import { StickAnimation } from './StickAnimation'

interface TrainViewProps {
  appData: AppData
  onGoToProfile: () => void
  onStartRoutine?: (routine: GeneratedRoutine) => void
}

const DURATION_OPTIONS: { minutes: number; label: string }[] = [
  { minutes: 15, label: '15 min' },
  { minutes: 30, label: '30 min' },
  { minutes: 45, label: '45 min' },
  { minutes: 60, label: '1 hora' },
  { minutes: 90, label: '1 h 30' },
  { minutes: 120, label: '2 horas' },
]

const ENERGY_OPTIONS: { value: EnergyLevel; label: string }[] = [
  { value: 'baja', label: 'Suave' },
  { value: 'media', label: 'Media' },
  { value: 'alta', label: 'A full' },
]

export function TrainView({ appData, onGoToProfile, onStartRoutine }: TrainViewProps) {
  const [duration, setDuration] = useState<number>(30)
  const [energy, setEnergy] = useState<EnergyLevel>('media')
  const [loading, setLoading] = useState(false)
  const [routines, setRoutines] = useState<GeneratedRoutine[]>([])
  const [warning, setWarning] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [selectedRoutine, setSelectedRoutine] = useState<GeneratedRoutine | null>(null)
  const [previewExercise, setPreviewExercise] = useState<Exercise | null>(null)

  const exerciseMap = useMemo(
    () => new Map(EXERCISES_CATALOG.map((ex) => [ex.id, ex])),
    []
  )

  const hasApiKey = resolveGeminiApiKey(appData).length > 0
  const activeEquipmentCount = appData.equipment.filter((e) => e.enabled).length
  const contextHint = useMemo(
    () => getTrainingContextHint(appData.history),
    [appData.history]
  )

  const handleGenerate = async () => {
    setLoading(true)
    setWarning(null)
    setSelectedRoutine(null)
    try {
      const result = await generateRoutines({
        appData,
        durationMinutes: duration,
        energy,
      })
      setRoutines(result.routines)
      setExpandedId(result.routines[0]?.id ?? null)
      if (result.warning) {
        setWarning(result.warning)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Saludo y estado de IA / equipo */}
      <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              {appData.profile.name
                ? `Hola, ${appData.profile.name}`
                : 'Armá tu sesión de hoy'}
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              {activeEquipmentCount} elementos activos · {appData.profile.weightKg} kg
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              hasApiKey
                ? 'border-neutral-900 bg-neutral-950 text-white dark:border-neutral-200 dark:bg-neutral-100 dark:text-neutral-950'
                : 'border-neutral-300 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300'
            }`}
          >
            {hasApiKey ? (
              <>
                <Sparkles className="h-3 w-3" />
                IA lista
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" />
                Modo offline
              </>
            )}
          </span>
        </div>

        {!hasApiKey && (
          <button
            type="button"
            onClick={onGoToProfile}
            className="mt-3 text-left text-xs font-medium underline underline-offset-2 text-neutral-700 dark:text-neutral-300"
          >
            ¿Querés rutinas con IA? Pegá tu clave de Gemini en Perfil →
          </button>
        )}

        {contextHint && (
          <p className="mt-3 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs leading-relaxed text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
            {contextHint}
          </p>
        )}
      </div>

      {/* Selector de duración y energía */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60 space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            <Clock className="h-3.5 w-3.5" />
            ¿Cuánto tiempo tenés hoy?
          </label>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {DURATION_OPTIONS.map((opt) => {
              const active = duration === opt.minutes
              return (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setDuration(opt.minutes)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            ¿Cómo estás de energía?
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {ENERGY_OPTIONS.map((opt) => {
              const active = energy === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEnergy(opt.value)}
                  className={`rounded-xl border py-2 text-xs font-medium transition ${
                    active
                      ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                      : 'border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-neutral-950 py-3.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-950"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Armando opciones...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generar opciones de rutina
            </>
          )}
        </button>
      </section>

      {warning && (
        <div className="rounded-xl border border-neutral-300 bg-neutral-100 px-3.5 py-2.5 text-xs text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300">
          {warning}
        </div>
      )}

      {/* Opciones generadas */}
      {routines.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Elegí una opción ({routines.length})
            </h3>
          </div>

          {routines.map((routine) => {
            const isExpanded = expandedId === routine.id
            const isSelected = selectedRoutine?.id === routine.id
            return (
              <div
                key={routine.id}
                className={`rounded-2xl border p-4 transition ${
                  isSelected
                    ? 'border-neutral-950 bg-neutral-50 dark:border-neutral-200 dark:bg-neutral-900'
                    : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-md border border-neutral-200 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
                      {routine.source === 'gemini' ? 'IA Gemini' : 'Offline'} · {routine.focus}
                    </span>
                    <h4 className="mt-1.5 text-base font-semibold">{routine.title}</h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : routine.id)}
                    aria-label="Ver ejercicios de la rutina"
                    className="rounded-xl border border-neutral-200 p-1.5 text-neutral-600 dark:border-neutral-800 dark:text-neutral-300"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {routine.summary}
                </p>

                <div className="mt-3 flex items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {routine.durationMinutes} min
                  </span>
                  <span className="flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5" />~{routine.estimatedCalories} kcal
                  </span>
                  <span>{routine.steps.length} bloques</span>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-2 border-t border-neutral-200 pt-3 dark:border-neutral-800">
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Tocá cualquier ejercicio para ver cómo se hace antes de empezar:
                    </p>
                    {routine.steps.map((step, idx) => {
                      const ex = exerciseMap.get(step.exerciseId)
                      if (!ex) return null
                      return (
                        <button
                          key={`${routine.id}_${idx}`}
                          type="button"
                          onClick={() => setPreviewExercise(ex)}
                          className="flex w-full items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-2.5 text-left transition hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
                        >
                          <StickAnimation type={ex.animation} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                              {step.block} · {step.rounds} {step.rounds === 1 ? 'vuelta' : 'vueltas'}
                            </p>
                            <p className="truncate text-xs font-semibold">{ex.name}</p>
                            <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                              {step.workSeconds}s trabajo · {step.restSeconds}s descanso
                            </p>
                          </div>
                          <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                            Guía
                            <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (onStartRoutine) {
                      onStartRoutine(routine)
                    } else {
                      setSelectedRoutine(routine)
                    }
                  }}
                  className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-neutral-950 bg-neutral-950 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950"
                >
                  <Play className="h-3.5 w-3.5" />
                  {isSelected ? 'Rutina seleccionada (Paso 5: temporizador)' : 'Elegir esta rutina'}
                </button>
              </div>
            )
          })}
        </section>
      )}
      {previewExercise && (
        <ExerciseGuideModal
          exercise={previewExercise}
          onClose={() => setPreviewExercise(null)}
        />
      )}
    </div>
  )
}
