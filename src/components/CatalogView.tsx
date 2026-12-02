import { useMemo, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import {
  CATEGORY_LABELS,
  EXERCISES_CATALOG,
  type Exercise,
  type ExerciseCategory,
} from '../data/exercises'
import type { EquipmentItem } from '../types'
import { ExerciseGuideModal } from './ExerciseGuideModal'
import { StickAnimation } from './StickAnimation'

interface CatalogViewProps {
  equipment: EquipmentItem[]
}

const FILTER_OPTIONS: { id: 'all' | ExerciseCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'cardio_flow', label: 'Flujo' },
  { id: 'core', label: 'Core' },
  { id: 'upper', label: 'Superior' },
  { id: 'lower', label: 'Inferior' },
  { id: 'mobility', label: 'Movilidad' },
]

export function CatalogView({ equipment }: CatalogViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExerciseCategory>('all')
  const [onlyMyGear, setOnlyMyGear] = useState(true)
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)

  const enabledEquipmentIds = useMemo(
    () => new Set(equipment.filter((item) => item.enabled).map((item) => item.id)),
    [equipment]
  )

  const filteredExercises = useMemo(() => {
    return EXERCISES_CATALOG.filter((ex) => {
      const matchesCategory = categoryFilter === 'all' || ex.category === categoryFilter
      const matchesGear =
        !onlyMyGear || ex.equipmentId === 'none' || enabledEquipmentIds.has(ex.equipmentId)
      return matchesCategory && matchesGear
    })
  }, [categoryFilter, onlyMyGear, enabledEquipmentIds])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Catálogo de movimientos</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Tocá cualquier ejercicio para ver la guía paso a paso
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyMyGear((prev) => !prev)}
          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
            onlyMyGear
              ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
              : 'border-neutral-200 bg-white text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300'
          }`}
        >
          {onlyMyGear ? 'Mi equipo' : 'Ver todos'}
        </button>
      </div>

      {/* Filtros por zona */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FILTER_OPTIONS.map((opt) => {
          const active = categoryFilter === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCategoryFilter(opt.id)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {/* Lista de ejercicios */}
      <div className="space-y-3">
        {filteredExercises.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setSelectedExercise(ex)}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-neutral-200 bg-neutral-50 p-3 text-left transition hover:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-600"
          >
            <StickAnimation type={ex.animation} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300">
                  {ex.equipmentLabel}
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {CATEGORY_LABELS[ex.category]}
                </span>
              </div>
              <h3 className="mt-1 truncate text-sm font-semibold">{ex.name}</h3>
              <p className="mt-0.5 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-400">
                {ex.simpleSummary}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
          </button>
        ))}

        {filteredExercises.length === 0 && (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
            No hay ejercicios para ese filtro con tu equipo actual. Probá activar &quot;Ver todos&quot;.
          </div>
        )}
      </div>

      {/* Detalle del ejercicio */}
      {selectedExercise && (
        <ExerciseGuideModal
          exercise={selectedExercise}
          onClose={() => setSelectedExercise(null)}
        />
      )}
    </div>
  )
}
