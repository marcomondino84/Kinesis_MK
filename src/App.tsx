import { useEffect, useRef, useState } from 'react'
import { Activity, BookOpen, Dumbbell, Moon, Sun, User } from 'lucide-react'
import { CatalogView } from './components/CatalogView'
import { ProfileView } from './components/ProfileView'
import { ProgressView } from './components/ProgressView'
import { TrainView } from './components/TrainView'
import { WorkoutPlayer } from './components/WorkoutPlayer'
import {
  fetchServerAppData,
  hasLocalStorageData,
  loadAppData,
  saveAppData,
  saveServerAppData,
} from './storage'
import type { AppData, GeneratedRoutine, WorkoutSession } from './types'

type TabId = 'train' | 'catalog' | 'progress' | 'profile'
type Theme = 'dark' | 'light'

const THEME_STORAGE_KEY = 'kinesis_mk_theme'

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('train')
  const [appData, setAppData] = useState<AppData>(() => loadAppData())
  const [activeRoutine, setActiveRoutine] = useState<GeneratedRoutine | null>(null)
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'light' ? 'light' : 'dark'
  })
  const hasLocalEditsRef = useRef(false)
  const saveTimerRef = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchServerAppData().then((serverData) => {
      if (cancelled || hasLocalEditsRef.current) return
      if (serverData) {
        setAppData(serverData)
        saveAppData(serverData)
      } else if (hasLocalStorageData()) {
        // Si ya había datos en este navegador pero aún no existía el archivo en disco, lo creamos.
        void saveServerAppData(loadAppData())
      }
    })
    return () => {
      cancelled = true
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  const handleDataChange = (next: AppData) => {
    hasLocalEditsRef.current = true
    setAppData(next)
    saveAppData(next)

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current)
    }
    saveTimerRef.current = window.setTimeout(() => {
      void saveServerAppData(next)
    }, 300)
  }

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const handleCompleteWorkout = (session: WorkoutSession) => {
    handleDataChange({
      ...appData,
      history: [session, ...appData.history],
    })
    setActiveRoutine(null)
    setActiveTab('progress')
  }

  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-950 transition-colors duration-200 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col border-x border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
        {/* Encabezado principal */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-200 bg-white/90 px-5 py-4 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/90">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-900 bg-neutral-950 text-xs font-bold tracking-widest text-white dark:border-neutral-200 dark:bg-neutral-50 dark:text-neutral-950">
              MK
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">Kinesis MK</h1>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Calistenia asiática en casa
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-100 text-neutral-700 transition hover:bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 px-5 py-6 pb-24">
          {activeTab === 'train' && (
            <TrainView
              appData={appData}
              onGoToProfile={() => setActiveTab('profile')}
              onStartRoutine={(routine) => setActiveRoutine(routine)}
            />
          )}

          {activeTab === 'catalog' && <CatalogView equipment={appData.equipment} />}

          {activeTab === 'progress' && (
            <ProgressView
              appData={appData}
              onAddWeight={(weightKg) =>
                handleDataChange({
                  ...appData,
                  profile: { ...appData.profile, weightKg },
                  weightLog: [
                    ...appData.weightLog,
                    { dateIso: new Date().toISOString(), weightKg },
                  ],
                })
              }
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView data={appData} onChange={handleDataChange} />
          )}
        </main>

        {/* Barra de navegación inferior */}
        <nav
          aria-label="Navegación principal"
          className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 items-center justify-around border-t border-neutral-200 bg-white/95 px-2 py-2 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/95"
        >
          <NavButton
            active={activeTab === 'train'}
            icon={<Dumbbell className="h-5 w-5" />}
            label="Entrenar"
            onClick={() => setActiveTab('train')}
          />
          <NavButton
            active={activeTab === 'catalog'}
            icon={<BookOpen className="h-5 w-5" />}
            label="Catálogo"
            onClick={() => setActiveTab('catalog')}
          />
          <NavButton
            active={activeTab === 'progress'}
            icon={<Activity className="h-5 w-5" />}
            label="Progreso"
            onClick={() => setActiveTab('progress')}
          />
          <NavButton
            active={activeTab === 'profile'}
            icon={<User className="h-5 w-5" />}
            label="Perfil"
            onClick={() => setActiveTab('profile')}
          />
        </nav>
      </div>

      {activeRoutine && (
        <WorkoutPlayer
          routine={activeRoutine}
          equipment={appData.equipment}
          soundEnabled={appData.settings.soundEnabled}
          wakeLockEnabled={appData.settings.wakeLockEnabled}
          onToggleSound={() =>
            handleDataChange({
              ...appData,
              settings: {
                ...appData.settings,
                soundEnabled: !appData.settings.soundEnabled,
              },
            })
          }
          onComplete={handleCompleteWorkout}
          onClose={() => setActiveRoutine(null)}
        />
      )}
    </div>
  )
}

interface NavButtonProps {
  active: boolean
  icon: React.ReactNode
  label: string
  onClick: () => void
}

function NavButton({ active, icon, label, onClick }: NavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-medium transition ${
        active
          ? 'text-neutral-950 dark:text-white'
          : 'text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

export default App
