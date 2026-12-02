import type { AppData } from './types'

const STORAGE_KEY = 'kinesis_mk_data_v1'

export const DEFAULT_APP_DATA: AppData = {
  version: 1,
  profile: {
    name: '',
    weightKg: 75,
    heightCm: 175,
    age: 30,
    level: 'principiante',
    goal: 'quemar_grasa',
    discomforts: '',
  },
  equipment: [
    {
      id: 'pullup_bar',
      name: 'Barra para colgarse',
      detail: 'Para tracción, colgado y core',
      enabled: true,
    },
    {
      id: 'resistance_bands',
      name: 'Bandas elásticas',
      detail: 'Distintos pesos / resistencias',
      enabled: true,
    },
    {
      id: 'dumbbells',
      name: 'Mancuernas',
      detail: 'Pesitas de distintos pesos',
      enabled: true,
    },
    {
      id: 'mat',
      name: 'Colchoneta',
      detail: 'Suelo, core y movilidad',
      enabled: true,
    },
    {
      id: 'chair',
      name: 'Silla',
      detail: 'Apoyo, fondos y elevaciones',
      enabled: true,
    },
  ],
  settings: {
    geminiApiKey: '',
    soundEnabled: true,
    wakeLockEnabled: true,
  },
  history: [],
  weightLog: [],
}

/** Normaliza cualquier objeto parcial al esquema completo de AppData. */
export function normalizeAppData(parsed: Partial<AppData> | null | undefined): AppData {
  if (!parsed || typeof parsed !== 'object') {
    return DEFAULT_APP_DATA
  }
  return {
    version: 1,
    profile: { ...DEFAULT_APP_DATA.profile, ...parsed.profile },
    equipment:
      Array.isArray(parsed.equipment) && parsed.equipment.length > 0
        ? parsed.equipment
        : DEFAULT_APP_DATA.equipment,
    settings: { ...DEFAULT_APP_DATA.settings, ...parsed.settings },
    history: Array.isArray(parsed.history) ? parsed.history : [],
    weightLog: Array.isArray(parsed.weightLog) ? parsed.weightLog : [],
  }
}

/** Indica si existen datos locales guardados en localStorage. */
export function hasLocalStorageData(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

/** Carga los datos locales desde localStorage mezclando valores por defecto. */
export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_APP_DATA
    return normalizeAppData(JSON.parse(raw) as Partial<AppData>)
  } catch {
    return DEFAULT_APP_DATA
  }
}

/** Guarda el estado completo de Kinesis MK en localStorage. */
export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

/** Lee los datos persistidos en el archivo local del servidor Vite (data/kinesis-data.json). */
export async function fetchServerAppData(): Promise<AppData | null> {
  try {
    const res = await fetch('/api/data', { cache: 'no-store' })
    if (!res.ok) return null
    const payload = (await res.json()) as { exists?: boolean; data?: Partial<AppData> | null }
    if (!payload.exists || !payload.data) return null
    return normalizeAppData(payload.data)
  } catch {
    return null
  }
}

/** Guarda el estado completo en el archivo local del servidor Vite (data/kinesis-data.json). */
export async function saveServerAppData(data: AppData): Promise<boolean> {
  try {
    const res = await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return res.ok
  } catch {
    return false
  }
}

/** Valida e importa un archivo JSON de respaldo. */
export function parseBackupJson(rawText: string): AppData {
  const parsed = JSON.parse(rawText) as Partial<AppData>
  if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.equipment) {
    throw new Error('El archivo no tiene el formato válido de Kinesis MK.')
  }
  return normalizeAppData(parsed)
}
