import { useMemo, useState } from 'react'
import { Award, Calendar, Flame, Plus, Scale, TrendingDown } from 'lucide-react'
import { CATEGORY_LABELS, type ExerciseCategory } from '../data/exercises'
import type { AppData, WeightEntry } from '../types'

interface ProgressViewProps {
  appData: AppData
  onAddWeight: (weightKg: number) => void
}

const CATEGORIES_ORDER: ExerciseCategory[] = [
  'cardio_flow',
  'core',
  'upper',
  'lower',
  'mobility',
]

function toDayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`
}

export function ProgressView({ appData, onAddWeight }: ProgressViewProps) {
  const [weightInput, setWeightInput] = useState(() => String(appData.profile.weightKg))

  const stats = useMemo(() => {
    const minutesByDay = new Map<string, number>()
    let totalMinutes = 0
    let totalCalories = 0

    for (const s of appData.history) {
      totalMinutes += s.durationMinutes
      totalCalories += s.estimatedCalories
      const key = toDayKey(new Date(s.dateIso))
      minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + s.durationMinutes)
    }

    // Cálculo de racha actual (contando desde hoy o ayer)
    let streak = 0
    const cursor = new Date()
    if (!minutesByDay.has(toDayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1)
    }
    while (minutesByDay.has(toDayKey(cursor))) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    }

    // Mapa de calor de los últimos 70 días (10 semanas)
    const days: { key: string; minutes: number }[] = []
    const start = new Date()
    start.setDate(start.getDate() - 69)
    for (let i = 0; i < 70; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const key = toDayKey(d)
      days.push({ key, minutes: minutesByDay.get(key) ?? 0 })
    }

    // Balance muscular de los últimos 7 días
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    const categoryCounts = new Map<ExerciseCategory, number>()
    for (const s of appData.history) {
      if (new Date(s.dateIso).getTime() >= weekAgo) {
        for (const cat of s.categories) {
          categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1)
        }
      }
    }
    const maxCatCount = Math.max(1, ...Array.from(categoryCounts.values()))

    return {
      totalMinutes,
      totalCalories,
      streak,
      days,
      categoryCounts,
      maxCatCount,
    }
  }, [appData.history])

  const weightPoints: WeightEntry[] = useMemo(() => {
    if (appData.weightLog.length > 0) return appData.weightLog.slice(-12)
    return [{ dateIso: new Date().toISOString(), weightKg: appData.profile.weightKg }]
  }, [appData.weightLog, appData.profile.weightKg])

  const handleSaveWeight = () => {
    const val = Number(weightInput)
    if (!Number.isFinite(val) || val < 30 || val > 250) return
    onAddWeight(Math.round(val * 10) / 10)
  }

  const milestones = [
    { label: 'Primera sesión', unlocked: appData.history.length >= 1 },
    { label: 'Racha de 3 días', unlocked: stats.streak >= 3 },
    { label: '5 horas activas', unlocked: stats.totalMinutes >= 300 },
    { label: '10 sesiones', unlocked: appData.history.length >= 10 },
  ]

  return (
    <div className="space-y-5">
      {/* Resumen superior */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Racha</p>
          <p className="mt-1 text-xl font-bold">{stats.streak} d</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Tiempo</p>
          <p className="mt-1 text-xl font-bold">{stats.totalMinutes} m</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-800 dark:bg-neutral-900/60">
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Calorías</p>
          <p className="mt-1 flex items-center gap-1 text-xl font-bold">
            <Flame className="h-4 w-4" />
            {stats.totalCalories}
          </p>
        </div>
      </div>

      {/* Mapa de constancia (70 días) */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <Calendar className="h-4 w-4" />
            Constancia (últimos 70 días)
          </h2>
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {appData.history.length} sesiones
          </span>
        </div>

        <div className="mt-3 grid grid-cols-10 gap-1.5">
          {stats.days.map((d) => {
            const intensity =
              d.minutes === 0
                ? 'bg-neutral-200/70 dark:bg-neutral-800'
                : d.minutes < 30
                ? 'bg-neutral-400 dark:bg-neutral-500'
                : d.minutes < 60
                ? 'bg-neutral-700 dark:bg-neutral-300'
                : 'bg-neutral-950 dark:bg-white'
            return (
              <div
                key={d.key}
                title={`${d.key}: ${d.minutes} min`}
                className={`aspect-square rounded-sm ${intensity}`}
              />
            )
          })}
        </div>
      </section>

      {/* Curva de peso */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <Scale className="h-4 w-4" />
            Peso corporal y tendencia
          </h2>
          <span className="flex items-center gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-300">
            <TrendingDown className="h-3.5 w-3.5" />
            {weightPoints[weightPoints.length - 1]?.weightKg} kg
          </span>
        </div>

        <div className="mt-3">
          <WeightChart points={weightPoints} />
        </div>

        <div className="mt-3 flex gap-2">
          <input
            type="number"
            step="0.1"
            min={30}
            max={250}
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-200"
          />
          <button
            type="button"
            onClick={handleSaveWeight}
            className="flex items-center gap-1 rounded-xl bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Registrar peso
          </button>
        </div>
      </section>

      {/* Balance muscular de la semana */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <h2 className="text-sm font-semibold">Balance muscular (últimos 7 días)</h2>
        <div className="mt-3 space-y-2.5">
          {CATEGORIES_ORDER.map((cat) => {
            const count = stats.categoryCounts.get(cat) ?? 0
            const pct = count === 0 ? 0 : Math.round((count / stats.maxCatCount) * 100)
            return (
              <div key={cat}>
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-700 dark:text-neutral-300">
                    {CATEGORY_LABELS[cat]}
                  </span>
                  <span className="font-medium text-neutral-500 dark:text-neutral-400">
                    {count} {count === 1 ? 'vez' : 'veces'}
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-neutral-950 transition-all dark:bg-neutral-100"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Micro-hitos */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Award className="h-4 w-4" />
          Logros
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {milestones.map((m) => (
            <div
              key={m.label}
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                m.unlocked
                  ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                  : 'border-neutral-200 bg-white text-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-600'
              }`}
            >
              {m.label}
            </div>
          ))}
        </div>
      </section>

      {/* Historial reciente */}
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Historial reciente</h2>
        {appData.history.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-4 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
            Todavía no completaste sesiones. Cuando termines una rutina desde <strong>Entrenar</strong>,
            va a aparecer acá.
          </p>
        ) : (
          appData.history.slice(0, 10).map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-950"
            >
              <div>
                <p className="text-xs font-semibold">{s.title}</p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {new Date(s.dateIso).toLocaleDateString('es-AR')} · {s.durationMinutes} min · ~
                  {s.estimatedCalories} kcal
                </p>
              </div>
              <span className="rounded-lg border border-neutral-200 px-2 py-0.5 text-[11px] font-medium dark:border-neutral-800">
                Esfuerzo {s.effortRating}/5
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  )
}

function WeightChart({ points }: { points: WeightEntry[] }) {
  const width = 300
  const height = 84
  const pad = 10

  const weights = points.map((p) => p.weightKg)
  const minW = Math.min(...weights) - 1
  const maxW = Math.max(...weights) + 1
  const span = Math.max(1, maxW - minW)

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : pad + (idx / (points.length - 1)) * (width - pad * 2)
    const y = height - pad - ((p.weightKg - minW) / span) * (height - pad * 2)
    return { x, y }
  })

  const pathD = coords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-24 w-full rounded-xl border border-neutral-200 bg-white text-neutral-950 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
      aria-label="Gráfico de evolución de peso"
    >
      {coords.length > 1 && (
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {coords.map((c, idx) => (
        <circle key={idx} cx={c.x} cy={c.y} r="4" fill="currentColor" />
      ))}
    </svg>
  )
}
