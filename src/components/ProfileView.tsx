import { useRef, useState } from 'react'
import {
  Check,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Smartphone,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type {
  AppData,
  AppSettings,
  EquipmentItem,
  FitnessGoal,
  FitnessLevel,
  UserProfile,
} from '../types'
import { parseBackupJson } from '../storage'

interface ProfileViewProps {
  data: AppData
  onChange: (next: AppData) => void
}

const GOAL_OPTIONS: { value: FitnessGoal; label: string }[] = [
  { value: 'quemar_grasa', label: 'Quemar grasa' },
  { value: 'tonificar', label: 'Tonificar' },
  { value: 'movilidad', label: 'Movilidad y postura' },
  { value: 'fuerza', label: 'Fuerza y control' },
]

const LEVEL_OPTIONS: { value: FitnessLevel; label: string }[] = [
  { value: 'principiante', label: 'Principiante' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'avanzado', label: 'Avanzado' },
]

interface NumericProfileInputProps {
  label: string
  value: number
  min: number
  max: number
  step?: string
  inputMode: 'decimal' | 'numeric'
  placeholder: string
  onCommit: (next: number) => void
}

/** Campo numérico que permite borrar por completo el valor mientras se edita sin anteponer ceros. */
function NumericProfileInput({
  label,
  value,
  min,
  max,
  step,
  inputMode,
  placeholder,
  onCommit,
}: NumericProfileInputProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const displayValue = draft !== null ? draft : value > 0 ? String(value) : ''

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
        {label}
      </label>
      <input
        type="number"
        inputMode={inputMode}
        step={step}
        min={min}
        max={max}
        placeholder={placeholder}
        value={displayValue}
        onFocus={() => setDraft(value > 0 ? String(value) : '')}
        onChange={(e) => {
          const raw = e.target.value
          setDraft(raw)
          if (raw.trim() === '') return
          const parsed = Number(raw)
          if (Number.isFinite(parsed) && parsed > 0) {
            onCommit(parsed)
          }
        }}
        onBlur={() => setDraft(null)}
        className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-200"
      />
    </div>
  )
}

export function ProfileView({ data, onChange }: ProfileViewProps) {
  const [showKey, setShowKey] = useState(false)
  const [newEquipName, setNewEquipName] = useState('')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const notify = (msg: string) => {
    setStatusMsg(msg)
    window.setTimeout(() => setStatusMsg(null), 2600)
  }

  const updateProfile = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    onChange({
      ...data,
      profile: { ...data.profile, [key]: value },
    })
  }

  const updateSettings = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onChange({
      ...data,
      settings: { ...data.settings, [key]: value },
    })
  }

  const toggleEquipment = (id: string) => {
    onChange({
      ...data,
      equipment: data.equipment.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      ),
    })
  }

  const addEquipment = () => {
    const trimmed = newEquipName.trim()
    if (!trimmed) return
    const nextItem: EquipmentItem = {
      id: `custom_${Date.now()}`,
      name: trimmed,
      detail: 'Agregado manualmente',
      enabled: true,
    }
    onChange({
      ...data,
      equipment: [...data.equipment, nextItem],
    })
    setNewEquipName('')
    notify('Elemento agregado')
  }

  const removeCustomEquipment = (id: string) => {
    onChange({
      ...data,
      equipment: data.equipment.filter((item) => item.id !== id),
    })
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `kinesis-mk-respaldo-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    notify('Respaldo descargado')
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const imported = parseBackupJson(text)
      onChange(imported)
      notify('Respaldo restaurado')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'No se pudo leer el archivo')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="rounded-xl border border-neutral-300 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white dark:border-neutral-700 dark:bg-neutral-100 dark:text-neutral-950">
          {statusMsg}
        </div>
      )}

      {/* 1. Datos físicos */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Tus datos físicos</h2>
          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Guardado automático
          </span>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Nombre o apodo (opcional)
            </label>
            <input
              type="text"
              value={data.profile.name}
              onChange={(e) => updateProfile('name', e.target.value)}
              placeholder="Ej. Marco"
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-200"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <NumericProfileInput
              label="Peso (kg)"
              value={data.profile.weightKg}
              min={30}
              max={250}
              step="0.1"
              inputMode="decimal"
              placeholder="75"
              onCommit={(next) => updateProfile('weightKg', next)}
            />
            <NumericProfileInput
              label="Altura (cm)"
              value={data.profile.heightCm}
              min={120}
              max={230}
              inputMode="numeric"
              placeholder="175"
              onCommit={(next) => updateProfile('heightCm', Math.round(next))}
            />
            <NumericProfileInput
              label="Edad"
              value={data.profile.age}
              min={14}
              max={99}
              inputMode="numeric"
              placeholder="35"
              onCommit={(next) => updateProfile('age', Math.round(next))}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Nivel actual
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LEVEL_OPTIONS.map((opt) => {
                const selected = data.profile.level === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateProfile('level', opt.value)}
                    className={`rounded-xl border py-2 text-xs font-medium transition ${
                      selected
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

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Objetivo principal
            </label>
            <div className="grid grid-cols-2 gap-2">
              {GOAL_OPTIONS.map((opt) => {
                const selected = data.profile.goal === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateProfile('goal', opt.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selected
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

          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Molestias o zonas a cuidar (opcional)
            </label>
            <input
              type="text"
              value={data.profile.discomforts}
              onChange={(e) => updateProfile('discomforts', e.target.value)}
              placeholder="Ej. cuidar rodilla izquierda o lumbar"
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-200"
            />
          </div>
        </div>
      </section>

      {/* 2. Inventario en casa */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <h2 className="text-base font-semibold">Tu equipo en casa</h2>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          La IA solo armará rutinas con los elementos que tengas activados.
        </p>

        <div className="mt-3 space-y-2">
          {data.equipment.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-950"
            >
              <button
                type="button"
                onClick={() => toggleEquipment(item.id)}
                className="flex flex-1 items-center gap-3 text-left"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    item.enabled
                      ? 'border-neutral-950 bg-neutral-950 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950'
                      : 'border-neutral-300 dark:border-neutral-700'
                  }`}
                >
                  {item.enabled && <Check className="h-3.5 w-3.5" />}
                </span>
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.detail}</p>
                </div>
              </button>

              {item.id.startsWith('custom_') && (
                <button
                  type="button"
                  onClick={() => removeCustomEquipment(item.id)}
                  aria-label={`Eliminar ${item.name}`}
                  className="ml-2 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newEquipName}
            onChange={(e) => setNewEquipName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addEquipment()}
            placeholder="Sumar otro elemento (ej. soga)"
            className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-200"
          />
          <button
            type="button"
            onClick={addEquipment}
            className="flex items-center gap-1 rounded-xl bg-neutral-950 px-3.5 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-950"
          >
            <Plus className="h-4 w-4" />
            Sumar
          </button>
        </div>
      </section>

      {/* 3. Ajustes, API y respaldo */}
      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
        <h2 className="text-base font-semibold">Ajustes de IA y entrenamiento</h2>

        <div className="mt-3 space-y-3">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400">
              <KeyRound className="h-3.5 w-3.5" />
              Clave API de Gemini (se guarda en tu PC)
            </label>
            {typeof import.meta.env.VITE_GEMINI_API_KEY === 'string' &&
              import.meta.env.VITE_GEMINI_API_KEY.trim().length > 0 &&
              !data.settings.geminiApiKey.trim() && (
                <p className="mb-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                  IA conectada automáticamente desde tu archivo <code className="font-mono">.env.local</code>. No hace falta pegarla acá salvo que quieras usar otra clave.
                </p>
              )}
            <div className="flex gap-2">
              <input
                type={showKey ? 'text' : 'password'}
                value={data.settings.geminiApiKey}
                onChange={(e) => updateSettings('geminiApiKey', e.target.value)}
                placeholder="Pegá tu API Key de Google Gemini"
                className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-200"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Ocultar clave' : 'Mostrar clave'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateSettings('soundEnabled', !data.settings.soundEnabled)}
            className="flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left dark:border-neutral-800 dark:bg-neutral-950"
          >
            <div className="flex items-center gap-2.5">
              {data.settings.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 text-neutral-400" />
              )}
              <div>
                <p className="text-sm font-medium">Avisos por sonido</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Pitido suave al cambiar de serie o descanso
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold">
              {data.settings.soundEnabled ? 'Activo' : 'Silenciado'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateSettings('wakeLockEnabled', !data.settings.wakeLockEnabled)}
            className="flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left dark:border-neutral-800 dark:bg-neutral-950"
          >
            <div className="flex items-center gap-2.5">
              <Smartphone className="h-4 w-4" />
              <div>
                <p className="text-sm font-medium">Pantalla siempre encendida</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Evita que el celular se bloquee al entrenar
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold">
              {data.settings.wakeLockEnabled ? 'Activo' : 'Apagado'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2.5 text-xs font-medium dark:border-neutral-800 dark:bg-neutral-950"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar respaldo
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2.5 text-xs font-medium dark:border-neutral-800 dark:bg-neutral-950"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar respaldo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
