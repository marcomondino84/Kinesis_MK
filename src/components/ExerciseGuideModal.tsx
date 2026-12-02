import { AlertCircle, CheckCircle2, Dumbbell, Wind, X } from 'lucide-react'
import { CATEGORY_LABELS, type Exercise } from '../data/exercises'
import { StickAnimation } from './StickAnimation'

interface ExerciseGuideModalProps {
  exercise: Exercise
  onClose: () => void
  actionLabel?: string
}

/**
 * Modal unificado de guía para principiantes: muestra animación ampliada,
 * músculos trabajados, posición inicial, paso a paso y error común a evitar.
 */
export function ExerciseGuideModal({
  exercise,
  onClose,
  actionLabel = 'Entendido',
}: ExerciseGuideModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={exercise.name}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {CATEGORY_LABELS[exercise.category]} · {exercise.equipmentLabel}
            </span>
            <h3 className="mt-0.5 text-lg font-bold tracking-tight">{exercise.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
              <Dumbbell className="h-3.5 w-3.5 shrink-0" />
              Trabaja: {exercise.targetMuscles}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center">
          <StickAnimation type={exercise.animation} size="lg" phaseCue={exercise.phaseCue} />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {exercise.simpleSummary}
        </p>

        {/* Posición inicial */}
        <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            1. Posición inicial
          </p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-800 dark:text-neutral-200">
            {exercise.startPosition}
          </p>
        </div>

        {/* Paso a paso */}
        <div className="mt-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            2. Cómo se hace paso a paso
          </p>
          <ol className="mt-2 space-y-2">
            {exercise.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-neutral-800 dark:text-neutral-200"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-[10px] font-bold text-white dark:bg-neutral-100 dark:text-neutral-950">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Error común / qué sentir */}
        <div className="mt-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Qué cuidar para no lastimarte
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-950 dark:text-amber-100">
            {exercise.commonMistake}
          </p>
        </div>

        {/* Respiración */}
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
          <Wind className="h-4 w-4 shrink-0" />
          <span>{exercise.breathing}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-neutral-950 py-3 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-950"
        >
          <CheckCircle2 className="h-4 w-4" />
          {actionLabel}
        </button>
      </div>
    </div>
  )
}
