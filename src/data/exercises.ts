export type ExerciseCategory = 'cardio_flow' | 'core' | 'upper' | 'lower' | 'mobility'

export type AnimationType =
  | 'waist_twist'
  | 'march_knee'
  | 'squat_chair'
  | 'goblet_squat'
  | 'pushup_incline'
  | 'triceps_dip'
  | 'plank_hold'
  | 'mountain_climber'
  | 'mobility_cat'
  | 'bar_knee_raise'
  | 'bar_pullup'
  | 'band_row'
  | 'band_pull_apart'
  | 'dumbbell_flow'

export interface Exercise {
  id: string
  name: string
  category: ExerciseCategory
  equipmentId: string
  equipmentLabel: string
  animation: AnimationType
  targetMuscles: string
  simpleSummary: string
  startPosition: string
  steps: string[]
  commonMistake: string
  phaseCue: string
  breathing: string
  cues: string[]
  defaultSeconds: number
}

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  cardio_flow: 'Flujo quemagrasa',
  core: 'Core y cintura',
  upper: 'Tren superior',
  lower: 'Tren inferior',
  mobility: 'Movilidad',
}

export const EXERCISES_CATALOG: Exercise[] = [
  {
    id: 'asian_waist_pump',
    name: 'Bombeo de cintura asiático',
    category: 'cardio_flow',
    equipmentId: 'none',
    equipmentLabel: 'Sin equipo',
    animation: 'waist_twist',
    targetMuscles: 'Abdomen, cintura y zona media',
    simpleSummary: 'Movimiento rítmico de cadera y abdomen para activar el centro y quemar calorías sin saltar.',
    startPosition: 'Parate con los pies un poco más anchos que los hombros y las rodillas apenas flexionadas (no trabadas). Manos a los costados o en la cintura.',
    steps: [
      'Meté el ombligo hacia adentro apretando la panza y llevando la pelvis apenas hacia adelante.',
      'Soltá suave volviendo al centro y balanceá la cadera de lado a lado con ritmo continuo.',
      'Mantené el pecho quieto y los hombros relajados; el movimiento nace solo de la cintura.',
    ],
    commonMistake: 'Evitá doblar la espalda hacia adelante o mover los hombros: el trabajo se tiene que sentir en el abdomen.',
    phaseCue: 'Meté panza ↔ Balanceá cadera',
    breathing: 'Exhalá corto cada vez que metés el abdomen hacia adentro',
    cues: [
      'Rodillas apenas flexionadas y pies firmes en el piso.',
      'Meté el ombligo hacia adentro con ritmo, sin doblar la espalda baja.',
      'Mantené los hombros relajados y el ritmo constante.',
    ],
    defaultSeconds: 45,
  },
  {
    id: 'rhythmic_knee_drive',
    name: 'Marcha alta con giro suave',
    category: 'cardio_flow',
    equipmentId: 'none',
    equipmentLabel: 'Sin equipo',
    animation: 'march_knee',
    targetMuscles: 'Abdomen bajo, caderas y piernas',
    simpleSummary: 'Caminata en el lugar levantando las rodillas con ritmo para subir pulsaciones sin impacto.',
    startPosition: 'Parate derecho con los pies al ancho de caderas y los brazos doblados a los costados como para caminar rápido.',
    steps: [
      'Levantá una rodilla hasta la altura de tu ombligo mientras llevás el brazo contrario hacia adelante.',
      'Bajá ese pie apoyando primero la punta y luego el talón para no golpear el piso.',
      'Cambiá de pierna de forma continua, manteniendo el tronco erguido.',
    ],
    commonMistake: 'No encorves la espalda para intentar subir más la rodilla; es mejor subir menos pero mantenerte derecho.',
    phaseCue: 'Subí rodilla · Brazo opuesto',
    breathing: 'Inhalá 2 pasos, exhalá 2 pasos',
    cues: [
      'Subí la rodilla hasta la altura de la cadera sin encorvarte.',
      'Acompañá con los brazos opuestos como si caminaras rápido.',
      'Apoyá primero la punta del pie al bajar.',
    ],
    defaultSeconds: 45,
  },
  {
    id: 'chair_tempo_squat',
    name: 'Sentadilla controlada a silla',
    category: 'lower',
    equipmentId: 'chair',
    equipmentLabel: 'Silla',
    animation: 'squat_chair',
    targetMuscles: 'Glúteos y muslos (cuádriceps)',
    simpleSummary: 'Sentadilla guiada usando una silla atrás como referencia segura para no perder el equilibrio.',
    startPosition: 'Parate de espaldas a una silla firme (a un paso corto de distancia), pies al ancho de hombros y puntas apenas hacia afuera.',
    steps: [
      'Estirá los brazos hacia adelante para equilibrarte y sacá la cola hacia atrás como si te fueras a sentar.',
      'Bajá lento en 3 segundos hasta que la cola apenas roce el asiento (sin dejarte caer ni descansar).',
      'Empujá el piso con toda la planta de los pies para volver a pararte firme.',
    ],
    commonMistake: 'Que las rodillas no se junten hacia adentro al subir ni se vayan muy por delante de los pies; el peso va hacia atrás.',
    phaseCue: 'Bajá lento ↘ · Rozá y subí ↗',
    breathing: 'Inhalá al bajar en 3 segundos · Exhalá al subir',
    cues: [
      'Pies al ancho de hombros y pecho abierto mirando al frente.',
      'Llevá la cadera hacia atrás buscando la silla.',
      'Empujá el piso con toda la planta del pie para subir.',
    ],
    defaultSeconds: 40,
  },
  {
    id: 'chair_incline_pushup',
    name: 'Flexión inclinada en silla',
    category: 'upper',
    equipmentId: 'chair',
    equipmentLabel: 'Silla',
    animation: 'pushup_incline',
    targetMuscles: 'Pecho, hombros y brazos',
    simpleSummary: 'Flexiones mucho más accesibles que en el piso, apoyando las manos en una silla firme.',
    startPosition: 'Apoyá la silla contra una pared para que no se mueva. Poné las manos en el borde del asiento y caminá hacia atrás hasta quedar inclinado en línea recta.',
    steps: [
      'Apretá panza y glúteos para que el cuerpo quede recto como una tabla (sin que caiga la cintura).',
      'Doblá los codos apuntando en diagonal hacia atrás y bajá el pecho hacia la silla.',
      'Empujá firme con las palmas hasta estirar los brazos sin encoger los hombros.',
    ],
    commonMistake: 'No abras los codos hacia los costados en forma de T ni dejes que la cadera se hunda hacia la silla.',
    phaseCue: 'Acercá el pecho ↘ · Empujá ↗',
    breathing: 'Inhalá al acercar el pecho · Exhalá al empujar',
    cues: [
      'Apoyá la silla contra una pared para que no se deslice.',
      'Cuerpo en línea recta de cabeza a talones, abdomen firme.',
      'Codos apuntando en diagonal hacia atrás, no abiertos del todo.',
    ],
    defaultSeconds: 40,
  },
  {
    id: 'chair_triceps_dip',
    name: 'Fondos de brazos en silla',
    category: 'upper',
    equipmentId: 'chair',
    equipmentLabel: 'Silla',
    animation: 'triceps_dip',
    targetMuscles: 'Parte trasera del brazo (tríceps) y hombros',
    simpleSummary: 'Ejercicio simple para tonificar la parte posterior del brazo usando el borde de la silla.',
    startPosition: 'Sentate en el borde de una silla firme (apoyada contra la pared), agarrá el borde con las manos al costado de tus caderas y adelantá un paso los pies.',
    steps: [
      'Despegá la cola apenas por delante del borde de la silla, sosteniéndote con los brazos.',
      'Doblá los codos hacia atrás para bajar la cadera recto hacia el piso, con la espalda cerquita de la silla.',
      'Empujá hacia arriba estirando los brazos hasta volver a la posición inicial.',
    ],
    commonMistake: 'Si te alejás mucho de la silla te tiran los hombros; mantené la espalda pegada al borde y flexioná más las rodillas si cuesta mucho.',
    phaseCue: 'Bajá cerquita ↓ · Empujá arriba ↑',
    breathing: 'Inhalá al bajar · Exhalá al extender los brazos',
    cues: [
      'Manos al borde de la silla, dedos mirando hacia adelante.',
      'Espalda bien cerquita del borde de la silla al bajar.',
      'Si querés hacerlo más suave, flexioná un poco las rodillas.',
    ],
    defaultSeconds: 35,
  },
  {
    id: 'mat_core_plank',
    name: 'Plancha fluida en colchoneta',
    category: 'core',
    equipmentId: 'mat',
    equipmentLabel: 'Colchoneta',
    animation: 'plank_hold',
    targetMuscles: 'Abdomen profundo, espalda y glúteos',
    simpleSummary: 'Postura estática para fortalecer toda la faja abdominal sin hacer abdominales clásicos.',
    startPosition: 'Acostate boca abajo en la colchoneta, apoyá los antebrazos con los codos justo debajo de los hombros y apoyá las puntas de los pies.',
    steps: [
      'Despegá el cuerpo del piso formando una línea recta desde la cabeza hasta los talones.',
      'Apretá fuerte la panza y los glúteos mientras mirás un punto fijo entre tus manos.',
      'Mantené la postura respirando tranquilo. Si te cansás, apoyá las rodillas sin perder la línea de la espalda.',
    ],
    commonMistake: 'Si te empieza a doler la espalda baja es porque la cadera se hundió; subila un poquito y apretá más los glúteos.',
    phaseCue: 'Cuerpo recto · Panza y glúteos firmes',
    breathing: 'Respiración lenta y pareja por la nariz y boca',
    cues: [
      'Codos justo debajo de los hombros y mirada hacia el piso.',
      'Apretá glúteos y abdomen como si quisieras juntar costillas y cadera.',
      'Si te cansás, apoyá las rodillas manteniendo la espalda recta.',
    ],
    defaultSeconds: 35,
  },
  {
    id: 'mat_mountain_flow',
    name: 'Escaladores lentos con control',
    category: 'core',
    equipmentId: 'mat',
    equipmentLabel: 'Colchoneta',
    animation: 'mountain_climber',
    targetMuscles: 'Abdomen, hombros y cardio',
    simpleSummary: 'Desde posición de plancha alta, llevá una rodilla al pecho por vez sin apuro ni rebotes.',
    startPosition: 'Apoyá las manos en la colchoneta justo debajo de los hombros y estirá las piernas atrás como para hacer una flexión.',
    steps: [
      'Mantené los brazos firmes y el abdomen apretado.',
      'Despegá un pie y llevá esa rodilla despacio hacia tu pecho sin levantar la cola.',
      'Volvé el pie atrás y repetí con la otra pierna de forma alternada y controlada.',
    ],
    commonMistake: 'No subas la cola en forma de carpa ni rebotes rápido; acá vale más hacerlo lento sintiendo la panza.',
    phaseCue: 'Rodilla al pecho → · Alterná piernas',
    breathing: 'Exhalá cada vez que acercás la rodilla al pecho',
    cues: [
      'Manos firmes debajo de los hombros en la colchoneta.',
      'Mové las piernas controlado sin levantar la cadera.',
      'Mantené el cuello largo y relajado.',
    ],
    defaultSeconds: 40,
  },
  {
    id: 'mat_cat_cow_flow',
    name: 'Flujo espinal gato-vaca',
    category: 'mobility',
    equipmentId: 'mat',
    equipmentLabel: 'Colchoneta',
    animation: 'mobility_cat',
    targetMuscles: 'Columna, espalda baja y hombros',
    simpleSummary: 'Movimiento suave en cuatro patas para aliviar tensiones de espalda y mejorar la movilidad.',
    startPosition: 'Ponete en cuatro apoyos sobre la colchoneta: manos debajo de los hombros y rodillas debajo de las caderas.',
    steps: [
      'Al inhalar, bajá suave la panza hacia el piso, abrí el pecho y mirá apenas hacia adelante (vaca).',
      'Al exhalar, empujá el piso con las manos, meté la panza y redondeá toda la espalda hacia el techo mirando tu ombligo (gato).',
      'Alterná ambas posturas despacio siguiendo el ritmo de tu respiración.',
    ],
    commonMistake: 'No fuerces el cuello mirando muy arriba; el movimiento tiene que sentirse fluido en toda la espalda.',
    phaseCue: 'Abrí pecho (inhalá) ↔ Redondeá (exhalá)',
    breathing: 'Inhalá al abrir el pecho · Exhalá al redondear',
    cues: [
      'En cuatro apoyos, manos bajo hombros y rodillas bajo caderas.',
      'Mové vértebra por vértebra, sin apuro.',
      'Ideal para entrar en calor o bajar pulsaciones al final.',
    ],
    defaultSeconds: 45,
  },
  {
    id: 'bar_active_hang',
    name: 'Colgado activo y elevación de rodillas',
    category: 'upper',
    equipmentId: 'pullup_bar',
    equipmentLabel: 'Barra para colgarse',
    animation: 'bar_knee_raise',
    targetMuscles: 'Agarre, espalda, hombros y abdomen',
    simpleSummary: 'Colgate de la barra para descomprimir la espalda y, si podés, subí suave las rodillas.',
    startPosition: 'Agarrá la barra con las manos al ancho de hombros (palmas mirando hacia adelante) y dejá colgar tu cuerpo.',
    steps: [
      'Alejá los hombros de las orejas haciendo una pequeña fuerza hacia abajo (colgado activo).',
      'Si recién empezás, simplemente sostenete respirando tranquilo 20-30 segundos.',
      'Si querés más intensidad, doblá las rodillas y subilas suave hacia el pecho sin balancearte.',
    ],
    commonMistake: 'Evitá tomar envión con las piernas o columpiarte; bajá las piernas lento para trabajar el abdomen.',
    phaseCue: 'Hombros firmes · Subí rodillas ↑',
    breathing: 'Exhalá al subir las rodillas · Inhalá al bajar',
    cues: [
      'Agarrá la barra firme y alejá los hombros de las orejas.',
      'Podés solo colgarte 20-30 s o subir suave las rodillas al pecho.',
      'Evitá balancearte usando impulso.',
    ],
    defaultSeconds: 30,
  },
  {
    id: 'bar_assisted_pull',
    name: 'Tracción controlada en barra',
    category: 'upper',
    equipmentId: 'pullup_bar',
    equipmentLabel: 'Barra para colgarse',
    animation: 'bar_pullup',
    targetMuscles: 'Espalda alta, dorsales y bíceps',
    simpleSummary: 'Dominada o media tracción en barra (podés ayudarte con una banda elástica o una silla debajo).',
    startPosition: 'Agarrá la barra un poco más ancho que tus hombros. Si necesitás ayuda, enganchá una banda en los pies o apoyá suavemente un pie en una silla.',
    steps: [
      'Juntá suave los omóplatos y tirá llevando los codos hacia abajo y atrás, acercando el pecho a la barra.',
      'Mantené un segundo arriba sin encoger el cuello.',
      'Bajá lento contando 2 o 3 segundos hasta estirar casi del todo los brazos.',
    ],
    commonMistake: 'No te dejes caer de golpe al bajar; bajar lento es lo que más fuerza te hace ganar al principio.',
    phaseCue: 'Subí tirando codos ↑ · Bajá lento ↓',
    breathing: 'Exhalá al subir · Inhalá al bajar lento',
    cues: [
      'Llevá los codos hacia abajo y atrás, sacando pecho.',
      'Si recién empezás, enganchá una banda elástica para asistirte.',
      'Bajá contando 2 o 3 segundos sin soltarte de golpe.',
    ],
    defaultSeconds: 35,
  },
  {
    id: 'band_posture_row',
    name: 'Remo postural con banda elástica',
    category: 'upper',
    equipmentId: 'resistance_bands',
    equipmentLabel: 'Bandas elásticas',
    animation: 'band_row',
    targetMuscles: 'Espalda media, hombros posteriores y bíceps',
    simpleSummary: 'Fortalecé la espalda y corregí la postura tirando de la banda hacia tu abdomen.',
    startPosition: 'Enganchá la banda en un punto firme a la altura de tu ombligo (o sentate en el piso con piernas estiradas y pasala por tus pies). Espalda recta.',
    steps: [
      'Estirá los brazos al frente con una tensión suave de la banda.',
      'Tirá de los codos hacia atrás pegados al cuerpo hasta que tus manos lleguen cerca de las costillas.',
      'Juntá los omóplatos atrás 1 segundo y volvé lento hacia adelante controlando la banda.',
    ],
    commonMistake: 'No subas los hombros hacia las orejas al tirar ni te inclines hacia atrás usando la espalda baja.',
    phaseCue: 'Tirá codos atrás → · Volvé lento ←',
    breathing: 'Exhalá al tirar hacia atrás · Inhalá al volver',
    cues: [
      'Sentado o parado, pisá o enganchá la banda de resistencia cómoda.',
      'Juntá suave los omóplatos atrás sin subir los hombros.',
      'Controlá el regreso de la banda sin que te tire de golpe.',
    ],
    defaultSeconds: 40,
  },
  {
    id: 'band_shoulder_pull',
    name: 'Apertura de pecho con banda',
    category: 'mobility',
    equipmentId: 'resistance_bands',
    equipmentLabel: 'Bandas elásticas',
    animation: 'band_pull_apart',
    targetMuscles: 'Hombros posteriores y parte alta de la espalda',
    simpleSummary: 'Abrí el pecho y soltá la tensión de estar sentado estirando una banda liviana al frente.',
    startPosition: 'Parate derecho, agarrá la banda más liviana con ambas manos al frente a la altura del pecho, con los brazos casi estirados.',
    steps: [
      'Apretá el abdomen para mantener la espalda firme y que no se arquee.',
      'Abrí ambos brazos hacia los costados estirando la banda hasta que roce tu pecho.',
      'Volvé despacio al centro sin que la banda pierda tensión del todo.',
    ],
    commonMistake: 'Si la banda es muy dura vas a doblar los codos o arquear la cintura; usá una más liviana o agarrala más ancha.',
    phaseCue: 'Abrí brazos ↔ · Volvé despacio',
    breathing: 'Inhalá antes de abrir · Exhalá al estirar la banda',
    cues: [
      'Usá la banda más liviana, brazos extendidos a la altura del pecho.',
      'Abrí los brazos hacia los costados hasta que la banda roce el pecho.',
      'Mantené el abdomen firme para no arquear la espalda.',
    ],
    defaultSeconds: 40,
  },
  {
    id: 'dumbbell_flow_press',
    name: 'Empuje y elevación con mancuernas',
    category: 'upper',
    equipmentId: 'dumbbells',
    equipmentLabel: 'Mancuernas',
    animation: 'dumbbell_flow',
    targetMuscles: 'Hombros y brazos',
    simpleSummary: 'Empujá las mancuernas sobre la cabeza con ritmo controlado para ganar fuerza en hombros.',
    startPosition: 'Parate con pies al ancho de hombros, rodillas destrabadas y sostené una mancuerna en cada mano a la altura de tus hombros.',
    steps: [
      'Apretá panza y glúteos para que la espalda baja no se arquee.',
      'Empujá ambas mancuernas hacia arriba hasta estirar los brazos sobre la cabeza (sin chocarlas).',
      'Bajá lento y controlado hasta volver a la altura de los hombros.',
    ],
    commonMistake: 'Si arqueás la espalda baja al subir, elegí mancuernas más livianas o hacelo sentado en una silla con respaldo.',
    phaseCue: 'Empujá arriba ↑ · Bajá controlado ↓',
    breathing: 'Exhalá al empujar arriba · Inhalá al bajar',
    cues: [
      'Elegí un peso que te permita hacer 40 segundos con buena postura.',
      'Subí las mancuernas sin chocar arriba y bajá hasta la altura de los hombros.',
      'Apretá el abdomen para proteger la zona lumbar.',
    ],
    defaultSeconds: 40,
  },
  {
    id: 'dumbbell_goblet_squat',
    name: 'Sentadilla con mancuerna al pecho',
    category: 'lower',
    equipmentId: 'dumbbells',
    equipmentLabel: 'Mancuernas',
    animation: 'goblet_squat',
    targetMuscles: 'Glúteos, muslos y abdomen',
    simpleSummary: 'Sentadilla sosteniendo una mancuerna pegada al pecho, ideal para aprender buena postura.',
    startPosition: 'Parate con pies al ancho de hombros (puntas apenas hacia afuera) y sostené una mancuerna en vertical pegada al pecho con ambas manos.',
    steps: [
      'Llevá la cadera hacia atrás y flexioná las rodillas bajando con la espalda bien derecha.',
      'Bajá hasta donde te resulte cómodo sin despegar los talones del piso.',
      'Empujá el piso con fuerza para volver a pararte apretando los glúteos arriba.',
    ],
    commonMistake: 'No despegues los talones del piso ni dejes caer el pecho hacia adelante; la mancuerna queda siempre pegada al cuerpo.',
    phaseCue: 'Bajá espalda recta ↓ · Subí firme ↑',
    breathing: 'Inhalá al bajar · Exhalá al subir firme',
    cues: [
      'Sostené la mancuerna pegada al pecho con ambas manos.',
      'Rodillas siguiendo la línea de la punta de los pies.',
      'Subí fluido manteniendo la espalda recta.',
    ],
    defaultSeconds: 40,
  },
]
