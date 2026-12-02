import {
  CATEGORY_LABELS,
  EXERCISES_CATALOG,
  type Exercise,
  type ExerciseCategory,
} from '../data/exercises'
import type {
  AppData,
  EnergyLevel,
  GeneratedRoutine,
  RoutineBlock,
  RoutineStep,
  WorkoutSession,
} from '../types'

interface GenerateParams {
  appData: AppData
  durationMinutes: number
  energy: EnergyLevel
}

interface GenerateResult {
  routines: GeneratedRoutine[]
  usedSource: 'gemini' | 'offline'
  warning?: string
}

function getAvailableExercises(appData: AppData): Exercise[] {
  const enabled = new Set(appData.equipment.filter((e) => e.enabled).map((e) => e.id))
  return EXERCISES_CATALOG.filter(
    (ex) => ex.equipmentId === 'none' || enabled.has(ex.equipmentId)
  )
}

function estimateCalories(weightKg: number, durationMinutes: number, energy: EnergyLevel): number {
  const factor = energy === 'alta' ? 7.2 : energy === 'media' ? 5.8 : 4.3
  const weightScale = Math.max(0.75, Math.min(1.4, weightKg / 75))
  return Math.round(durationMinutes * factor * weightScale)
}

const ALL_CATEGORIES: ExerciseCategory[] = ['cardio_flow', 'core', 'upper', 'lower', 'mobility']

function formatRelativeDay(dateIso: string): { label: string; daysAgo: number } {
  const sessionDate = new Date(dateIso)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfSession = new Date(
    sessionDate.getFullYear(),
    sessionDate.getMonth(),
    sessionDate.getDate()
  ).getTime()
  const daysAgo = Math.max(0, Math.round((startOfToday - startOfSession) / (24 * 60 * 60 * 1000)))
  if (daysAgo === 0) return { label: 'hoy', daysAgo }
  if (daysAgo === 1) return { label: 'ayer', daysAgo }
  return { label: `hace ${daysAgo} días`, daysAgo }
}

function analyzeRecentHistory(history: WorkoutSession[]) {
  const recent = [...history]
    .sort((a, b) => new Date(b.dateIso).getTime() - new Date(a.dateIso).getTime())
    .slice(0, 5)
    .map((session) => ({
      session,
      ...formatRelativeDay(session.dateIso),
    }))
    .filter((item) => item.daysAgo <= 7)

  const recent48hCategories = new Set<ExerciseCategory>()
  for (const item of recent) {
    if (item.daysAgo <= 1) {
      for (const cat of item.session.categories) {
        recent48hCategories.add(cat)
      }
    }
  }

  const restedCategories = ALL_CATEGORIES.filter((cat) => !recent48hCategories.has(cat))
  return { recent, recent48hCategories, restedCategories }
}

/** Devuelve un resumen breve para mostrar en Entrenar qué se hizo recientemente y qué priorizar hoy. */
export function getTrainingContextHint(history: WorkoutSession[]): string | null {
  const { recent, restedCategories } = analyzeRecentHistory(history)
  if (recent.length === 0) return null

  const latest = recent[0]
  const latestZones = latest.session.categories.map((c) => CATEGORY_LABELS[c]).join(', ')
  const zonesText = latestZones || 'trabajo general'

  if (restedCategories.length > 0) {
    const suggested = restedCategories
      .slice(0, 2)
      .map((c) => CATEGORY_LABELS[c])
      .join(' o ')
    return `Última sesión (${latest.label}): ${latest.session.title} (${zonesText}). Hoy conviene priorizar: ${suggested}.`
  }

  return `Última sesión (${latest.label}): ${latest.session.title} (${zonesText}). Hoy conviene priorizar Movilidad o ritmo suave para recuperar.`
}

export function resolveGeminiApiKey(appData: AppData): string {
  const fromSettings = appData.settings.geminiApiKey.trim()
  if (fromSettings) return fromSettings
  const fromEnv = import.meta.env.VITE_GEMINI_API_KEY
  return typeof fromEnv === 'string' ? fromEnv.trim() : ''
}

/**
 * Genera rutinas usando Gemini API si hay clave configurada,
 * o cae de forma segura al generador local offline.
 */
export async function generateRoutines(params: GenerateParams): Promise<GenerateResult> {
  const apiKey = resolveGeminiApiKey(params.appData)
  if (!apiKey) {
    return {
      routines: generateOfflineRoutines(params),
      usedSource: 'offline',
    }
  }

  try {
    const aiRoutines = await fetchGeminiRoutines(params, apiKey)
    if (aiRoutines.length > 0) {
      return {
        routines: aiRoutines,
        usedSource: 'gemini',
      }
    }
    return {
      routines: generateOfflineRoutines(params),
      usedSource: 'offline',
      warning: 'La IA no devolvió opciones válidas; se usó el respaldo offline.',
    }
  } catch (err) {
    return {
      routines: generateOfflineRoutines(params),
      usedSource: 'offline',
      warning:
        err instanceof Error
          ? `No se pudo conectar con Gemini (${err.message}). Se usó el respaldo offline.`
          : 'Sin conexión con Gemini. Se usó el respaldo offline.',
    }
  }
}

async function fetchGeminiRoutines(
  { appData, durationMinutes, energy }: GenerateParams,
  apiKey: string
): Promise<GeneratedRoutine[]> {
  const available = getAvailableExercises(appData)
  const validIds = new Set(available.map((e) => e.id))
  const catalogForPrompt = available.map((e) => ({
    id: e.id,
    name: e.name,
    category: e.category,
    equipment: e.equipmentLabel,
  }))

  const { recent, restedCategories } = analyzeRecentHistory(appData.history)
  const historyBlock =
    recent.length > 0
      ? `\nHistorial reciente de entrenamiento:\n${recent
          .map((item) => {
            const zones = item.session.categories.map((c) => CATEGORY_LABELS[c]).join(', ')
            return `- ${item.label}: "${item.session.title}" (${item.session.durationMinutes} min, esfuerzo ${item.session.effortRating}/5, zonas: ${zones || 'general'})`
          })
          .join('\n')}\n- Zonas más descansadas para priorizar hoy: ${
          restedCategories.length > 0
            ? restedCategories.map((c) => CATEGORY_LABELS[c]).join(', ')
            : 'Movilidad y recuperación suave (trabajó casi todas las zonas en las últimas 48h)'
        }\nRegla de rotación: tené en cuenta lo que el usuario entrenó ayer y en los últimos días para NO repetir la misma rutina ni sobrecargar las mismas zonas seguidas. Priorizá las zonas descansadas y explicá brevemente en el summary cómo complementa lo anterior.`
      : '\nHistorial reciente: el usuario recién empieza o no registró sesiones recientes.'

  const prompt = `Sos entrenador de calistenia asiática en casa. Hablá en español rioplatense/cotidiano, claro y sin tecnicismos.
Datos del usuario:
- Peso: ${appData.profile.weightKg} kg, Altura: ${appData.profile.heightCm} cm, Edad: ${appData.profile.age}
- Nivel: ${appData.profile.level}, Objetivo: ${appData.profile.goal}
- Molestias a cuidar: ${appData.profile.discomforts || 'ninguna'}
- Energía hoy: ${energy}
- Duración total exacta deseada: ${durationMinutes} minutos.${historyBlock}

Catálogo permitido (SOLO podés usar estos exerciseId exactos):
${JSON.stringify(catalogForPrompt)}

Devolvé un JSON con este formato exacto:
{
  "routines": [
    {
      "title": "Nombre corto motivador",
      "focus": "Ej. Flujo quemagrasa y core",
      "summary": "1 oración simple de qué se logra hoy",
      "steps": [
        {
          "exerciseId": "id_del_catalogo",
          "block": "Calentamiento" | "Bloque principal" | "Vuelta a la calma",
          "workSeconds": 40,
          "restSeconds": 20,
          "rounds": 2,
          "coachNote": "Tip simple de 1 frase sin jerga técnica"
        }
      ]
    }
  ]
}
Generá 3 opciones variadas que sumen aproximadamente ${durationMinutes} minutos.`

  const callGeminiModel = async (modelId: string) => {
    const cleanId = modelId.replace(/^models\//, '')
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${cleanId}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      }
    )

    if (!response.ok) {
      let apiMsg = ''
      try {
        const errJson = (await response.json()) as { error?: { message?: string } }
        apiMsg = errJson.error?.message ? ` - ${errJson.error.message}` : ''
      } catch {
        // Ignoramos si el cuerpo de error no es JSON
      }
      const error = new Error(`HTTP ${response.status} (${cleanId})${apiMsg}`) as Error & {
        status?: number
      }
      error.status = response.status
      throw error
    }

    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[]
    }
    const candidateText = json.candidates?.[0]?.content?.parts?.[0]?.text
    if (!candidateText) {
      throw new Error(`Respuesta vacía (${cleanId})`)
    }
    return candidateText
  }

  const discoverFallbackModels = async (excludeModel: string): Promise<string[]> => {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
      )
      if (!res.ok) return []
      const data = (await res.json()) as {
        models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>
      }
      const candidates = (data.models ?? [])
        .filter(
          (m) =>
            m.name &&
            m.supportedGenerationMethods?.includes('generateContent') &&
            !m.name.includes(excludeModel) &&
            /gemini/i.test(m.name) &&
            !/embedding|imagen|veo|tts|audio/i.test(m.name)
        )
        .map((m) => (m.name as string).replace(/^models\//, ''))

      // Priorizamos variantes flash primero y luego el resto
      candidates.sort((a, b) => {
        const aFlash = /flash/i.test(a) ? 0 : 1
        const bFlash = /flash/i.test(b) ? 0 : 1
        return aFlash - bFlash
      })
      return candidates.slice(0, 3)
    } catch {
      return []
    }
  }

  let rawText: string | undefined
  let lastError: unknown = new Error('No se pudo conectar con Gemini')
  const primaryModel = 'gemini-3.8-flash'

  // 1. Intentamos con el modelo principal (y 1 reintento breve ante 503/429 transitorio)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      rawText = await callGeminiModel(primaryModel)
      break
    } catch (err) {
      lastError = err
      const status = (err as { status?: number })?.status
      if (status === 400 || status === 401 || status === 403) {
        throw err
      }
      if ((status === 503 || status === 429) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 1200))
        continue
      }
      break
    }
  }

  // 2. Si el modelo principal sigue caído o no disponible, consultamos modelos activos de la API key
  if (!rawText) {
    const fallbacks = await discoverFallbackModels(primaryModel)
    for (const model of fallbacks) {
      try {
        rawText = await callGeminiModel(model)
        break
      } catch (err) {
        lastError = err
        const status = (err as { status?: number })?.status
        if (status === 400 || status === 401 || status === 403) {
          throw err
        }
      }
    }
  }

  if (!rawText) {
    throw lastError instanceof Error ? lastError : new Error('No se pudo conectar con Gemini')
  }

  const parsed = JSON.parse(rawText) as {
    routines?: Array<{
      title?: string
      focus?: string
      summary?: string
      steps?: Array<Partial<RoutineStep>>
    }>
  }

  if (!Array.isArray(parsed.routines)) return []

  return parsed.routines
    .slice(0, 3)
    .map((r, idx): GeneratedRoutine => {
      const steps: RoutineStep[] = (r.steps ?? [])
        .filter((s) => s.exerciseId && validIds.has(s.exerciseId))
        .map((s) => ({
          exerciseId: s.exerciseId as string,
          block: normalizeBlock(s.block),
          workSeconds: clampNumber(s.workSeconds, 20, 90, 40),
          restSeconds: clampNumber(s.restSeconds, 10, 60, 20),
          rounds: clampNumber(s.rounds, 1, 8, 2),
          coachNote: s.coachNote || 'Mantené el ritmo parejo y respirá fluido.',
        }))

      return {
        id: `gemini_${Date.now()}_${idx}`,
        title: r.title || `Opción ${idx + 1} con IA`,
        focus: r.focus || 'Calistenia asiática',
        durationMinutes,
        estimatedCalories: estimateCalories(appData.profile.weightKg, durationMinutes, energy),
        source: 'gemini',
        summary: r.summary || 'Rutina armada según tu perfil, tiempo y equipo en casa.',
        steps:
          steps.length > 0
            ? steps
            : buildScaledSteps(available, durationMinutes, energy, 'cardio_flow'),
      }
    })
}

function normalizeBlock(block?: string): RoutineBlock {
  if (block === 'Calentamiento' || block === 'Vuelta a la calma') return block
  return 'Bloque principal'
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val)
  if (!Number.isFinite(num)) return fallback
  return Math.max(min, Math.min(max, Math.round(num)))
}

/** Generador local offline que escala bloques y vueltas al tiempo exacto elegido. */
export function generateOfflineRoutines({
  appData,
  durationMinutes,
  energy,
}: GenerateParams): GeneratedRoutine[] {
  const available = getAvailableExercises(appData)
  const calories = estimateCalories(appData.profile.weightKg, durationMinutes, energy)
  const { recent48hCategories, restedCategories } = analyzeRecentHistory(appData.history)

  const options: Array<{
    primary: 'cardio_flow' | 'upper' | 'mobility'
    routine: GeneratedRoutine
  }> = [
    {
      primary: 'cardio_flow',
      routine: {
        id: `offline_flow_${Date.now()}`,
        title: 'Flujo Asiático Quemagrasa',
        focus: 'Cintura, core y ritmo continuo',
        durationMinutes,
        estimatedCalories: calories,
        source: 'offline',
        summary:
          'Circuito dinámico con descansos cortos para mantener las pulsaciones altas y activar el abdomen.',
        steps: buildScaledSteps(available, durationMinutes, energy, 'cardio_flow'),
      },
    },
    {
      primary: 'upper',
      routine: {
        id: `offline_strength_${Date.now()}`,
        title: 'Tonicidad y Postura en Casa',
        focus: 'Fuerza equilibrada con tu equipo',
        durationMinutes,
        estimatedCalories: Math.round(calories * 0.92),
        source: 'offline',
        summary:
          'Combina tus elementos disponibles para tonificar brazos, espalda y piernas con control.',
        steps: buildScaledSteps(available, durationMinutes, energy, 'upper'),
      },
    },
    {
      primary: 'mobility',
      routine: {
        id: `offline_mobility_${Date.now()}`,
        title: 'Control Suave y Movilidad',
        focus: 'Postura, respiración y bajo impacto',
        durationMinutes,
        estimatedCalories: Math.round(calories * 0.78),
        source: 'offline',
        summary:
          'Ideal para cuidar articulaciones, soltar tensión de espalda y trabajar el centro sin prisa.',
        steps: buildScaledSteps(available, durationMinutes, energy, 'mobility'),
      },
    },
  ]

  // Si hubo sesiones en las últimas 48h, ponemos primero las opciones con zonas descansadas
  if (recent48hCategories.size > 0) {
    options.sort((a, b) => {
      const aRested = restedCategories.includes(a.primary) ? 0 : 1
      const bRested = restedCategories.includes(b.primary) ? 0 : 1
      return aRested - bRested
    })
  }

  return options.map((o) => o.routine)
}

function buildScaledSteps(
  available: Exercise[],
  durationMinutes: number,
  energy: EnergyLevel,
  priorityCategory: 'cardio_flow' | 'upper' | 'mobility'
): RoutineStep[] {
  const warmup =
    available.find((e) => e.category === 'mobility') ??
    available.find((e) => e.id === 'asian_waist_pump') ??
    available[0]

  const cooldown =
    available.find((e) => e.id === 'mat_cat_cow_flow') ??
    available.find((e) => e.category === 'mobility') ??
    warmup

  const mainPool = available.filter((e) => e.id !== warmup.id || available.length === 1)
  mainPool.sort((a, b) => {
    const aMatch = a.category === priorityCategory ? 0 : 1
    const bMatch = b.category === priorityCategory ? 0 : 1
    return aMatch - bMatch
  })

  const selectedMain = mainPool.slice(0, Math.min(5, mainPool.length))
  const workSeconds = energy === 'alta' ? 45 : energy === 'media' ? 40 : 35
  const restSeconds = energy === 'alta' ? 15 : energy === 'media' ? 20 : 25

  // Calculamos cuántas vueltas por ejercicio entran en el tiempo elegido
  const totalSeconds = durationMinutes * 60
  const warmupSec = 120
  const cooldownSec = 120
  const mainBudget = Math.max(300, totalSeconds - warmupSec - cooldownSec)
  const perRoundAllExercises = selectedMain.length * (workSeconds + restSeconds)
  const rounds = Math.max(1, Math.min(8, Math.round(mainBudget / Math.max(60, perRoundAllExercises))))

  const steps: RoutineStep[] = [
    {
      exerciseId: warmup.id,
      block: 'Calentamiento',
      workSeconds: 45,
      restSeconds: 15,
      rounds: 2,
      coachNote: 'Empezá suave para despertar articulaciones y respiración.',
    },
    ...selectedMain.map((ex) => ({
      exerciseId: ex.id,
      block: 'Bloque principal' as RoutineBlock,
      workSeconds,
      restSeconds,
      rounds,
      coachNote: ex.cues[0] ?? 'Mantené el movimiento fluido y controlado.',
    })),
    {
      exerciseId: cooldown.id,
      block: 'Vuelta a la calma',
      workSeconds: 45,
      restSeconds: 15,
      rounds: 2,
      coachNote: 'Bajá las pulsaciones respirando profundo y lento.',
    },
  ]

  return steps
}
