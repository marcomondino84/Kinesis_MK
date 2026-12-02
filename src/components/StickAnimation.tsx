import type { AnimationType } from '../data/exercises'

interface StickAnimationProps {
  type: AnimationType
  size?: 'sm' | 'lg'
  paused?: boolean
  phaseCue?: string
}

/**
 * Demostración visual anatómica en SVG con silueta proporcionada,
 * equipamiento reconocible, zona de trabajo resaltada y flechas de movimiento.
 */
export function StickAnimation({
  type,
  size = 'sm',
  paused = false,
  phaseCue,
}: StickAnimationProps) {
  const dimension = size === 'lg' ? 'h-48 w-48' : 'h-20 w-20'

  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5">
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-100 ${dimension}`}
      >
        <svg
          viewBox="0 0 120 120"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-full w-full p-1.5 ${paused ? 'anim-paused' : ''}`}
          aria-hidden="true"
        >
          {renderFigure(type)}
        </svg>
      </div>
      {size === 'lg' && phaseCue && (
        <span className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-0.5 text-[11px] font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
          {phaseCue}
        </span>
      )}
    </div>
  )
}

const ACCENT = '#f97316'

function Floor({ y = 104 }: { y?: number }) {
  return <line x1="10" y1={y} x2="110" y2={y} strokeWidth="2" opacity="0.22" />
}

function Mat({ y = 101 }: { y?: number }) {
  return (
    <rect
      x="12"
      y={y}
      width="96"
      height="5"
      rx="2.5"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="none"
    />
  )
}

function Chair({ x = 74, flip = false }: { x?: number; flip?: boolean }) {
  const seatStart = flip ? x - 24 : x
  const seatEnd = flip ? x : x + 24
  const backX = flip ? x - 24 : x + 24
  return (
    <g opacity="0.45" strokeWidth="3">
      {/* Respaldo */}
      <line x1={backX} y1="44" x2={backX} y2="104" />
      {/* Asiento */}
      <line x1={seatStart} y1="70" x2={seatEnd} y2="70" strokeWidth="4" />
      {/* Pata delantera */}
      <line x1={flip ? x - 2 : x + 2} y1="70" x2={flip ? x - 2 : x + 2} y2="104" />
    </g>
  )
}

function renderFigure(type: AnimationType) {
  switch (type) {
    case 'waist_twist':
      return (
        <>
          <Floor />
          {/* Flechas laterales de balanceo */}
          <path d="M26 62 L15 62 M19 58 L14 62 L19 66" stroke={ACCENT} strokeWidth="2.2" />
          <path d="M94 62 L105 62 M101 58 L106 62 L101 66" stroke={ACCENT} strokeWidth="2.2" />
          {/* Piernas firmes con leve flexión */}
          <path d="M53 66 L44 85 L42 103 M67 66 L76 85 L78 103" strokeWidth="6" />
          <path d="M38 103 L45 103 M75 103 L82 103" strokeWidth="4" />
          {/* Torso y cadera en movimiento */}
          <g className="anim-waist">
            <circle cx="60" cy="24" r="7.5" fill="currentColor" stroke="none" />
            <path d="M51 35 C51 33 69 33 69 35 L67 65 C64 68 56 68 53 65 Z" fill="currentColor" stroke="none" />
            {/* Zona abdominal resaltada */}
            <ellipse cx="60" cy="56" rx="7" ry="4.5" fill={ACCENT} fillOpacity="0.8" stroke="none" />
            {/* Brazos relajados al costado */}
            <path d="M51 37 L41 52 L45 64" strokeWidth="4.8" />
            <path d="M69 37 L79 52 L75 64" strokeWidth="4.8" />
          </g>
        </>
      )

    case 'march_knee':
      return (
        <>
          <Floor />
          {/* Flecha de subida de rodilla */}
          <path d="M84 74 L84 56 M80 60 L84 55 L88 60" stroke={ACCENT} strokeWidth="2.2" />
          {/* Cabeza y torso erguidos */}
          <circle cx="58" cy="23" r="7.5" fill="currentColor" stroke="none" />
          <path d="M51 34 L65 34 L64 64 L52 64 Z" fill="currentColor" stroke="none" />
          {/* Brazos alternando */}
          <path d="M52 37 L41 49 L45 59" strokeWidth="4.8" className="anim-arms-march" />
          <path d="M64 37 L75 47 L79 55" strokeWidth="4.8" className="anim-arms-march" />
          {/* Pierna izquierda */}
          <path d="M54 64 L48 84 L48 103" strokeWidth="5.8" className="anim-leg-left" />
          {/* Pierna derecha subiendo rodilla */}
          <path d="M62 64 L74 62 L71 84" stroke={ACCENT} strokeWidth="5.8" className="anim-leg-right" />
        </>
      )

    case 'squat_chair':
      return (
        <>
          <Floor />
          <Chair x={76} />
          {/* Flecha vertical de bajada/subida */}
          <path d="M22 44 L22 66 M18 62 L22 67 L26 62" stroke={ACCENT} strokeWidth="2.2" />
          <g className="anim-squat">
            {/* Cabeza y torso recto inclinado leve */}
            <circle cx="46" cy="26" r="7.2" fill="currentColor" stroke="none" />
            <path d="M41 35 L52 36 L57 64 L45 64 Z" fill="currentColor" stroke="none" />
            {/* Brazos al frente para equilibrio */}
            <path d="M46 39 L26 42 L20 42" strokeWidth="4.6" />
            {/* Glúteos/muslo resaltado */}
            <circle cx="52" cy="64" r="4.5" fill={ACCENT} stroke="none" />
            {/* Pierna flexionada hacia silla */}
            <path d="M50 64 L36 81 L42 103" strokeWidth="6" />
            <path d="M39 103 L47 103" strokeWidth="4" />
          </g>
        </>
      )

    case 'goblet_squat':
      return (
        <>
          <Floor />
          <path d="M22 44 L22 68 M18 64 L22 69 L26 64" stroke={ACCENT} strokeWidth="2.2" />
          <g className="anim-squat">
            <circle cx="60" cy="25" r="7.2" fill="currentColor" stroke="none" />
            <path d="M51 34 L69 34 L67 64 L53 64 Z" fill="currentColor" stroke="none" />
            {/* Brazos sosteniendo mancuerna al pecho */}
            <path d="M51 38 L44 48 L55 48" strokeWidth="4.6" />
            <path d="M69 38 L76 48 L65 48" strokeWidth="4.6" />
            {/* Mancuerna vertical */}
            <rect x="57" y="40" width="6" height="14" rx="2" fill={ACCENT} stroke="none" />
            {/* Piernas */}
            <path d="M54 64 L43 82 L47 103" strokeWidth="5.8" />
            <path d="M66 64 L77 82 L73 103" strokeWidth="5.8" />
          </g>
        </>
      )

    case 'pushup_incline':
      return (
        <>
          <Floor />
          <Chair x={72} />
          {/* Flecha de empuje */}
          <path d="M48 34 L58 44 M54 44 L59 45 L58 40" stroke={ACCENT} strokeWidth="2.2" />
          <g className="anim-pushup">
            {/* Cabeza y cuerpo recto inclinado */}
            <circle cx="63" cy="34" r="6.8" fill="currentColor" stroke="none" />
            <path d="M57 41 L24 92" strokeWidth="10" />
            {/* Pies en el suelo */}
            <path d="M24 92 L20 103 L26 103" strokeWidth="5" />
            {/* Brazo empujando el borde de la silla */}
            <path d="M54 46 L64 58 L73 68" stroke={ACCENT} strokeWidth="5" />
          </g>
        </>
      )

    case 'triceps_dip':
      return (
        <>
          <Floor />
          <Chair x={38} flip />
          {/* Flecha vertical */}
          <path d="M74 44 L74 64 M70 60 L74 65 L78 60" stroke={ACCENT} strokeWidth="2.2" />
          <g className="anim-dip">
            <circle cx="56" cy="34" r="6.8" fill="currentColor" stroke="none" />
            <path d="M51 42 L61 42 L60 68 L50 68 Z" fill="currentColor" stroke="none" />
            {/* Brazos atrás apoyados en silla (tríceps resaltado) */}
            <path d="M52 45 L40 56 L38 69" stroke={ACCENT} strokeWidth="5" />
            {/* Piernas hacia adelante */}
            <path d="M56 68 L78 78 L92 103" strokeWidth="5.8" />
            <path d="M90 103 L97 103" strokeWidth="4" />
          </g>
        </>
      )

    case 'plank_hold':
      return (
        <>
          <Mat y={96} />
          {/* Indicador de abdomen firme */}
          <path d="M56 88 L56 78 M52 82 L56 77 L60 82" stroke={ACCENT} strokeWidth="2.2" />
          <g className="anim-plank">
            <circle cx="88" cy="64" r="6.8" fill="currentColor" stroke="none" />
            {/* Cuerpo recto */}
            <path d="M81 69 L20 79" strokeWidth="10" />
            {/* Abdomen resaltado */}
            <ellipse cx="56" cy="75" rx="9" ry="3.5" fill={ACCENT} stroke="none" />
            {/* Antebrazos apoyados */}
            <path d="M76 72 L76 94 L87 94" strokeWidth="5" />
            {/* Puntas de pies */}
            <path d="M20 79 L18 95" strokeWidth="5" />
          </g>
        </>
      )

    case 'mountain_climber':
      return (
        <>
          <Mat y={96} />
          {/* Flecha de rodilla hacia el pecho */}
          <path d="M40 84 L58 84 M54 80 L59 84 L54 88" stroke={ACCENT} strokeWidth="2.2" />
          <circle cx="88" cy="52" r="6.8" fill="currentColor" stroke="none" />
          {/* Torso recto en plancha alta */}
          <path d="M82 57 L24 76" strokeWidth="10" />
          {/* Brazos extendidos */}
          <path d="M78 60 L78 95" strokeWidth="5" />
          {/* Pierna de apoyo */}
          <path d="M24 76 L16 95" strokeWidth="5.5" />
          {/* Rodilla al pecho */}
          <path d="M26 76 L54 73 L50 91" stroke={ACCENT} strokeWidth="5.5" className="anim-climber" />
        </>
      )

    case 'mobility_cat':
      return (
        <>
          <Mat y={96} />
          <path d="M56 36 L56 48 M52 44 L56 49 L60 44" stroke={ACCENT} strokeWidth="2.2" />
          <circle cx="86" cy="64" r="6.8" fill="currentColor" stroke="none" />
          {/* Columna curvándose */}
          <path d="M79 65 Q56 42 32 66" stroke={ACCENT} strokeWidth="9" className="anim-spine" />
          {/* Brazos y muslos en 4 apoyos */}
          <path d="M76 67 L76 95" strokeWidth="5" />
          <path d="M33 67 L33 95 L22 95" strokeWidth="5.5" />
        </>
      )

    case 'bar_knee_raise':
      return (
        <>
          {/* Barra superior */}
          <line x1="18" y1="14" x2="102" y2="14" strokeWidth="5" opacity="0.55" />
          <path d="M84 84 L84 62 M80 66 L84 61 L88 66" stroke={ACCENT} strokeWidth="2.2" />
          {/* Brazos colgados */}
          <path d="M44 15 L50 38 M76 15 L70 38" strokeWidth="4.8" />
          <circle cx="60" cy="34" r="7" fill="currentColor" stroke="none" />
          <path d="M53 42 L67 42 L66 68 L54 68 Z" fill="currentColor" stroke="none" />
          {/* Piernas subiendo rodillas */}
          <path d="M55 68 L50 86 L50 103" stroke={ACCENT} strokeWidth="5.5" className="anim-knee-up" />
          <path d="M65 68 L60 86 L60 103" stroke={ACCENT} strokeWidth="5.5" className="anim-knee-up" />
        </>
      )

    case 'bar_pullup':
      return (
        <>
          <line x1="18" y1="14" x2="102" y2="14" strokeWidth="5" opacity="0.55" />
          <path d="M92 50 L92 30 M88 34 L92 29 L96 34" stroke={ACCENT} strokeWidth="2.2" />
          <g className="anim-pull">
            <circle cx="60" cy="36" r="7" fill="currentColor" stroke="none" />
            <path d="M42 15 L48 40 L54 44 M78 15 L72 40 L66 44" stroke={ACCENT} strokeWidth="4.8" />
            <path d="M53 44 L67 44 L65 72 L55 72 Z" fill="currentColor" stroke="none" />
            <path d="M56 72 L52 100 M64 72 L68 100" strokeWidth="5.5" />
          </g>
        </>
      )

    case 'band_row':
      return (
        <>
          <Floor />
          {/* Punto de anclaje */}
          <circle cx="16" cy="54" r="4" opacity="0.5" fill="currentColor" stroke="none" />
          <path d="M42 42 L58 42 M54 38 L59 42 L54 46" stroke={ACCENT} strokeWidth="2.2" />
          {/* Persona tirando */}
          <circle cx="76" cy="25" r="7.2" fill="currentColor" stroke="none" />
          <path d="M70 34 L82 34 L81 66 L71 66 Z" fill="currentColor" stroke="none" />
          <path d="M72 66 L64 103 M79 66 L87 103" strokeWidth="5.8" />
          {/* Banda elástica + brazo remando */}
          <g className="anim-row-arm">
            <line x1="18" y1="54" x2="52" y2="54" stroke={ACCENT} strokeWidth="3.2" strokeDasharray="4 3" />
            <path d="M73 41 L58 54 L52 54" strokeWidth="5" />
          </g>
        </>
      )

    case 'band_pull_apart':
      return (
        <>
          <Floor />
          <path d="M24 38 L14 38 M18 34 L13 38 L18 42" stroke={ACCENT} strokeWidth="2.2" />
          <path d="M96 38 L106 38 M102 34 L107 38 L102 42" stroke={ACCENT} strokeWidth="2.2" />
          <circle cx="60" cy="25" r="7.2" fill="currentColor" stroke="none" />
          <path d="M52 34 L68 34 L66 66 L54 66 Z" fill="currentColor" stroke="none" />
          <path d="M55 66 L47 103 M65 66 L73 103" strokeWidth="5.8" />
          <g className="anim-pull-apart">
            <line x1="28" y1="49" x2="92" y2="49" stroke={ACCENT} strokeWidth="3.5" />
            <path d="M52 39 L28 49 M68 39 L92 49" strokeWidth="4.8" />
          </g>
        </>
      )

    case 'dumbbell_flow':
      return (
        <>
          <Floor />
          <path d="M22 46 L22 24 M18 28 L22 23 L26 28" stroke={ACCENT} strokeWidth="2.2" />
          <circle cx="60" cy="26" r="7.2" fill="currentColor" stroke="none" />
          <path d="M52 35 L68 35 L66 67 L54 67 Z" fill="currentColor" stroke="none" />
          <path d="M55 67 L47 103 M65 67 L73 103" strokeWidth="5.8" />
          {/* Brazos empujando mancuernas */}
          <g className="anim-press">
            <path d="M52 40 L37 40 L37 32" strokeWidth="4.8" />
            <path d="M68 40 L83 40 L83 32" strokeWidth="4.8" />
            <rect x="30" y="27" width="14" height="5" rx="2" fill={ACCENT} stroke="none" />
            <rect x="76" y="27" width="14" height="5" rx="2" fill={ACCENT} stroke="none" />
          </g>
        </>
      )
  }
}
