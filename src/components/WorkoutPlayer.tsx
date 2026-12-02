import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react'
import { EXERCISES_CATALOG, type ExerciseCategory } from '../data/exercises'
import type { EquipmentItem, GeneratedRoutine, RoutineStep, WorkoutSession } from '../types'
import { playCueSound } from '../utils/sound'
import { ExerciseGuideModal } from './ExerciseGuideModal'
import { StickAnimation } from './StickAnimation'

interface WorkoutPlayerProps {
  routine: GeneratedRoutine
  equipment: EquipmentItem[]
  soundEnabled: boolean
  wakeLockEnabled: boolean
  onToggleSound: () => void
  onComplete: (session: WorkoutSession) => void
  onClose: () => void
}

type Phase = 'work' | 'rest'

const EFFORT_LABELS = [
  { value: 1, label: 'Muy suave' },
  { value: 2, label: 'Cómodo' },
  { value: 3, label: 'Justo' },
  { value: 4, label: 'Intenso' },
  { value: 5, label: 'Al límite' },
]

export function WorkoutPlayer({
  routine,
  equipment,
  soundEnabled,
  wakeLockEnabled,
  onToggleSound,
  onComplete,
  onClose,
}: WorkoutPlayerProps) {
  const [steps, setSteps] = useState<RoutineStep[]>(routine.steps)
  const [stepIdx, setStepIdx] = useState(0)
  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState<Phase>('work')
  const [secondsLeft, setSecondsLeft] = useState(routine.steps[0]?.workSeconds ?? 40)
  const [isPaused, setIsPaused] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const [finished, setFinished] = useState(false)
  const [effortRating, setEffortRating] = useState(3)

  const exerciseMap = useMemo(
    () => new Map(EXERCISES_CATALOG.map((ex) => [ex.id, ex])),
    []
  )

  const enabledEquipment = useMemo(
    () => new Set(equipment.filter((e) => e.enabled).map((e) => e.id)),
    [equipment]
  )

  const currentStep = steps[stepIdx]
  const currentExercise = currentStep ? exerciseMap.get(currentStep.exerciseId) : undefined

  // Mantener pantalla encendida en Android mientras se entrena
  useEffect(() => {
    if (!wakeLockEnabled || finished || typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      return
    }
    let sentinel: WakeLockSentinel | null = null
    let cancelled = false

    navigator.wakeLock
      .request('screen')
      .then((s) => {
        if (cancelled) {
          void s.release()
        } else {
          sentinel = s
        }
      })
      .catch(() => {
        // Algunos navegadores bloquean Wake Lock sin HTTPS o batería baja
      })

    return () => {
      cancelled = true
      if (sentinel) {
        void sentinel.release()
      }
    }
  }, [wakeLockEnabled, finished])

  const advancePhase = () => {
    if (!currentStep) return

    if (phase === 'work') {
      const isLastRound = round >= currentStep.rounds
      const isLastStep = stepIdx >= steps.length - 1
      if (isLastRound && isLastStep) {
        playCueSound('finish', soundEnabled)
        setFinished(true)
        return
      }
      playCueSound('rest', soundEnabled)
      setPhase('rest')
      setSecondsLeft(currentStep.restSeconds)
      return
    }

    // Venimos de descanso -> pasar a siguiente vuelta o siguiente ejercicio
    if (round < currentStep.rounds) {
      playCueSound('work', soundEnabled)
      setRound((r) => r + 1)
      setPhase('work')
      setSecondsLeft(currentStep.workSeconds)
    } else if (stepIdx < steps.length - 1) {
      const nextStep = steps[stepIdx + 1]
      playCueSound('work', soundEnabled)
      setStepIdx((i) => i + 1)
      setRound(1)
      setPhase('work')
      setSecondsLeft(nextStep.workSeconds)
    } else {
      playCueSound('finish', soundEnabled)
      setFinished(true)
    }
  }

  // Temporizador principal
  useEffect(() => {
    if (isPaused || finished) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0
        }
        if (prev <= 4) {
          playCueSound('tick', soundEnabled)
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [isPaused, finished, soundEnabled])

  useEffect(() => {
    if (secondsLeft === 0 && !finished) {
      advancePhase()
    }
  })

  const handleSwapExercise = () => {
    if (!currentStep) return
    const pool = EXERCISES_CATALOG.filter(
      (ex) =>
        ex.id !== currentStep.exerciseId &&
        (ex.equipmentId === 'none' || enabledEquipment.has(ex.equipmentId))
    )
    if (pool.length === 0) return
    const sameCategory = pool.filter((ex) => ex.category === currentExercise?.category)
    const candidates = sameCategory.length > 0 ? sameCategory : pool
    const replacement = candidates[Math.floor(Math.random() * candidates.length)]

    setSteps((prev) =>
      prev.map((s, idx) =>
        idx === stepIdx
          ? {
              ...s,
              exerciseId: replacement.id,
              coachNote: replacement.cues[0] ?? s.coachNote,
            }
          : s
      )
    )
  }

  const handleSaveAndClose = () => {
    const categories = Array.from(
      new Set(
        steps
          .map((s) => exerciseMap.get(s.exerciseId)?.category)
          .filter((c): c is ExerciseCategory => Boolean(c))
      )
    )
    onComplete({
      id: `session_${Date.now()}`,
      dateIso: new Date().toISOString(),
      title: routine.title,
      durationMinutes: routine.durationMinutes,
      estimatedCalories: routine.estimatedCalories,
      effortRating,
      categories,
    })
  }

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const progressPercent = Math.round(((stepIdx + (phase === 'rest' ? 0.5 : 0)) / Math.max(1, steps.length)) * 100)

  if (finished) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-between bg-white p-6 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center space-y-6">
          <div className="flex flex-col items-center text-center">
            <CheckCircle2 className="h-14 w-14" />
            <h2 className="mt-4 text-2xl font-bold tracking-tight">¡Sesión completada!</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {routine.title} · {routine.durationMinutes} min · ~{routine.estimatedCalories} kcal
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              ¿Cómo la sentiste hoy?
            </p>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {EFFORT_LABELS.map((item) => {
                const active = effortRating === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setEffortRating(item.value)}
                    className={`rounded-xl border py-2.5 text-center transition ${
                      active
                        ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                        : 'border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300'
                    }`}
                  >
                    <span className="block text-sm font-bold">{item.value}</span>
                    <span className="block text-[10px] leading-tight">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveAndClose}
            className="w-full rounded-2xl bg-neutral-950 py-3.5 text-sm font-semibold text-white dark:bg-neutral-100 dark:text-neutral-950"
          >
            Guardar en mi progreso
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="mx-auto flex h-full w-full max-w-md flex-col justify-between px-5 py-5">
        {/* Encabezado del reproductor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="Salir del entrenamiento"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {currentStep?.block} · Paso {stepIdx + 1}/{steps.length}
              </p>
              <p className="text-xs font-medium">
                Vuelta {round} de {currentStep?.rounds ?? 1}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
            <div
              className="h-full bg-neutral-950 transition-all duration-300 dark:bg-neutral-100"
              style={{ width: `${Math.max(5, progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Centro: animación + temporizador */}
        <div className="flex flex-col items-center text-center">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
              phase === 'work'
                ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                : 'border-neutral-300 bg-neutral-100 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300'
            }`}
          >
            {phase === 'work' ? 'En movimiento' : 'Descanso'}
          </span>

          <h2 className="mt-3 text-xl font-bold tracking-tight">
            {currentExercise?.name ?? 'Ejercicio'}
          </h2>

          {currentExercise && (
            <button
              type="button"
              onClick={() => {
                setIsPaused(true)
                setShowGuide(true)
              }}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800 transition hover:bg-neutral-200 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              ¿Cómo se hace? (pausa el reloj)
            </button>
          )}

          <div className="mt-3">
            {currentExercise && (
              <StickAnimation
                type={currentExercise.animation}
                size="lg"
                paused={isPaused || phase === 'rest'}
                phaseCue={phase === 'work' ? currentExercise.phaseCue : undefined}
              />
            )}
          </div>

          <p className="mt-4 font-mono text-5xl font-bold tracking-tight">
            {formatTime(secondsLeft)}
          </p>

          <p className="mt-2 max-w-xs text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
            {phase === 'work'
              ? currentStep?.coachNote
              : 'Soltá los brazos, tomá aire profundo y preparate para la siguiente.'}
          </p>

          {currentExercise && phase === 'work' && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
              <Wind className="h-3.5 w-3.5 shrink-0" />
              <span>{currentExercise.breathing}</span>
            </div>
          )}
        </div>

        {/* Controles inferiores */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleSwapExercise}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-neutral-200 bg-neutral-50 py-3 text-xs font-medium dark:border-neutral-800 dark:bg-neutral-900"
            >
              <RefreshCw className="h-4 w-4" />
              Cambiar
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-neutral-950 py-3 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-950"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              {isPaused ? 'Seguir' : 'Pausar'}
            </button>

            <button
              type="button"
              onClick={advancePhase}
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-neutral-200 bg-neutral-50 py-3 text-xs font-medium dark:border-neutral-800 dark:bg-neutral-900"
            >
              <SkipForward className="h-4 w-4" />
              Saltar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFinished(true)}
            className="w-full py-1.5 text-center text-xs font-medium text-neutral-500 underline underline-offset-2 dark:text-neutral-400"
          >
            Terminar sesión ahora
          </button>
        </div>
      </div>

      {showGuide && currentExercise && (
        <ExerciseGuideModal
          exercise={currentExercise}
          onClose={() => setShowGuide(false)}
          actionLabel="Volver al entrenamiento"
        />
      )}
    </div>
  )
}
