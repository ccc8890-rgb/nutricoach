// lib/entrenos/macro-desde-cliente.ts
// Traduce los datos reales de un cliente (ficha, perfil de atleta, competición, onboarding y entrenos del reloj) a la entrada del
// planificador de macrociclo. Función pura: no inventa nada; lo que falta se devuelve en `faltan` para que el coach lo vea.
import { esCarrera } from '../rendimiento/carga'
import { disciplinaConocida } from '../nutricion/competicion'
import type { EntradaMacro } from './macrociclo'
import { capacidadSemanal } from './capacidad'

export interface DatosClienteMacro {
  hoy: string
  cliente: { nivel: string | null; edad: number | null; sexo: string | null }
  perfil: {
    nivel: string | null
    vdot: number | string | null
    dias_disponibles: number | string | null
    patron_lesiones: unknown
    restricciones_temporales: string | null
    capacidad_recuperacion: string | null
    /** Km de carrera por semana fijados por el coach (inicio y semana de más carga). */
    km_semana_inicio?: number | string | null
    km_semana_pico?: number | string | null
  } | null
  /** Competición activa más próxima registrada en `competiciones`. */
  competicion: { fecha_competicion: string; disciplina: string | null; tiempo_objetivo_min: number | null; objetivo: string | null } | null
  /** Datos del onboarding (condiciones de salud y, si no hay competición registrada, la que declaró). */
  onboarding: { condiciones_salud: string | null; fecha_competicion: string | null; tipo_competicion: string | null } | null
  entrenos: { fecha: string; tipo: string | null; duracion_s: number | null }[]
  sesionesFuerzaFijas: number
  /** Sesiones de calidad por semana que ya hace según el reloj (opcional). */
  calidadHabitual?: number | null
}

export interface ResultadoEntradaMacro {
  entrada: EntradaMacro
  /** Datos que no estaban y que el coach debería completar para que el plan sea más preciso. */
  faltan: string[]
  /** Decisiones tomadas por falta de dato o por inconsistencia entre fuentes. */
  supuestos: string[]
}

const DIA = 86_400_000
const dias = (a: string, b: string) => Math.round((new Date(b + 'T00:00:00Z').getTime() - new Date(a + 'T00:00:00Z').getTime()) / DIA)
const lunesDe = (f: string) => { const d = new Date(f + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10) }

/**
 * Convierte el texto libre del onboarding («Maratón Valencia», «media maratón», «trail 50 km») en la disciplina que entiende el motor.
 * Devuelve '' si no se reconoce: es preferible avisar que adivinar la distancia.
 */
export function disciplinaCanonica(texto: string | null | undefined): string {
  const t = (texto ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
  if (!t) return ''
  if (/^[a-z0-9_]+$/.test(t) && disciplinaConocida(t)) return t
  if (/media\s*maraton|half|\bhm\b|\b21\s*k|21[.,]1/.test(t)) return 'running_hm'
  if (/maraton|marathon|\b42\s*k/.test(t)) return 'running_maraton'
  if (/\b10\s*k|10[.,]?000|\b10\s*km/.test(t)) return 'running_10k'
  if (/\b5\s*k\b|5[.,]?000|\b5\s*km/.test(t)) return 'running_5k'
  if (/hyrox/.test(t)) return 'hyrox'
  if (/crossfit/.test(t)) return 'crossfit'
  if (/ironman|70\.?3|medio\s*iron/.test(t)) return /70\.?3|medio/.test(t) ? 'triatlon_70_3' : 'ironman'
  if (/ultra/.test(t)) return 'ultra'
  if (/trail/.test(t)) {
    const km = t.match(/(\d{2,3})\s*(k|km)\b/)
    if (!km) return ''
    return Number(km[1]) >= 40 ? 'trail_largo' : 'trail_corto'
  }
  return ''
}

function lesionesDe(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v
    .map(x => (typeof x === 'string' ? x : typeof x === 'object' && x ? String((x as Record<string, unknown>).zona ?? (x as Record<string, unknown>).descripcion ?? (x as Record<string, unknown>).nombre ?? '') : ''))
    .map(t => t.trim())
    .filter(Boolean)
}

/** Minutos de carrera de las últimas `n` semanas completas (lunes a domingo, sin la semana en curso). [0] = la más reciente. */
export function minutosPorSemana(entrenos: DatosClienteMacro['entrenos'], hoy: string, n = 12): number[] {
  const lunesActual = lunesDe(hoy)
  const semanas = Array<number>(n).fill(0)
  for (const e of entrenos) {
    if (!esCarrera(e.tipo) || !e.duracion_s || e.fecha >= lunesActual) continue
    const k = Math.floor((dias(e.fecha, lunesActual) - 1) / 7)
    if (k >= 0 && k < n) semanas[k] += e.duracion_s / 60
  }
  return semanas.map(x => Math.round(x))
}

/** Las 4 últimas semanas cuentan como bajada si quedan por debajo de esta fracción de las 4 anteriores. */
const UMBRAL_BAJADA = 0.5
/** Tras una bajada, el plan parte de esta fracción del volumen previo (Daniels: 50-75 %). */
const FRACCION_RETORNO_BAJADA = 0.6

export interface AnalisisVolumen {
  /** Volumen habitual del que parte el plan: media de las semanas con carrera, ignorando una semana suelta en cero (enfermedad, viaje). null si no hay datos. */
  minutos: number | null
  semanasConDatos: number
  /** Semanas de parón de las que vuelve (0 si no hay parón reciente). Incluye las primeras semanas ya de vuelta: el retorno aún no ha acabado. */
  semanasParon: number
  nota: string | null
  /** Tras una bajada de volumen sin parón: lo que corría de media en las 4 semanas anteriores (el plan puede volver a ello deprisa). */
  volumenPrevio?: number | null
}

/**
 * Interpreta el historial semanal (semanas[0] = la más reciente):
 *  - Una semana suelta en cero no cambia el volumen habitual (enfermedad o viaje).
 *  - Dos o más semanas seguidas en cero con carrera antes son un parón (Daniels: el retorno se reconstruye); el volumen de partida es el de antes del parón.
 *  - Si lleva 2 semanas o menos de vuelta tras un parón, el retorno sigue vigente.
 */
export function analizarVolumen(semanas: number[], diasDesdeUltimaCarrera: number | null): AnalisisVolumen {
  const hayAlgo = semanas.some(x => x > 0)
  if (!hayAlgo) return { minutos: null, semanasConDatos: 0, semanasParon: diasDesdeUltimaCarrera !== null && diasDesdeUltimaCarrera >= 14 ? Math.floor(diasDesdeUltimaCarrera / 7) : 0, nota: null }
  // Bloque de ≥ 2 semanas en cero reciente (dentro de las últimas 8) con carrera antes.
  let inicio = 0
  while (inicio < semanas.length && semanas[inicio] === 0) inicio++
  // `inicio` = semanas en cero al final (parón en curso). Si no hay, buscamos un bloque ya terminado.
  const bloqueEnCurso = inicio >= 2
  let bloque = 0, vueltaHace = 0
  if (!bloqueEnCurso) {
    for (let k = 0; k < Math.min(8, semanas.length); k++) {
      if (semanas[k] === 0) {
        let l = 0
        while (k + l < semanas.length && semanas[k + l] === 0) l++
        if (l >= 2 && semanas.slice(k + l).some(x => x > 0)) { bloque = l; vueltaHace = k; break }
        k += l - 1
      }
    }
  }
  const previas = (desde: number) => semanas.slice(desde, desde + 4).filter(x => x > 0)
  const media = (v: number[]) => (v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null)
  if (bloqueEnCurso) {
    const previo = media(previas(inicio))
    const semanasParon = Math.max(inicio, diasDesdeUltimaCarrera !== null ? Math.floor(diasDesdeUltimaCarrera / 7) : 0)
    return { minutos: previo, semanasConDatos: previas(inicio).length, semanasParon, nota: `Lleva ${semanasParon} semanas sin correr${previo ? `; antes corría ~${previo} min/semana` : ''}.` }
  }
  if (bloque > 0 && vueltaHace <= 2) {
    const previo = media(previas(vueltaHace + bloque))
    return { minutos: previo, semanasConDatos: previas(vueltaHace + bloque).length, semanasParon: bloque, nota: `Volvió hace ${vueltaHace} semanas tras ${bloque} sin correr${previo ? ` (antes ~${previo} min/semana)` : ''}: el retorno sigue vigente.` }
  }
  const ult4 = semanas.slice(0, 4)
  const con = ult4.filter(x => x > 0)
  const ceros = ult4.length - con.length
  // Una semana suelta en cero no cuenta; con más ceros se promedian todas (el atleta corre de forma irregular).
  const m = ceros <= 1 ? media(con) : media(ult4)
  // Bajada temporal sin parar del todo (trabajo, viaje, cansancio): si las 4 últimas semanas quedan por debajo de la mitad de las 4 anteriores,
  // la forma no se ha perdido entera. Se parte del 60 % de lo que corría antes (criterio de retorno de Daniels: tras 1-5 semanas de carga
  // reducida se vuelve al 50-75 % del volumen previo y se recupera en pocas semanas), no de la semana floja.
  const antes = previas(4)
  const mAntes = antes.length >= 3 ? media(antes) : null
  if (m !== null && mAntes !== null && m < mAntes * UMBRAL_BAJADA) {
    const desde = Math.round(mAntes * FRACCION_RETORNO_BAJADA)
    if (desde > m) return { minutos: desde, volumenPrevio: mAntes, semanasConDatos: con.length, semanasParon: 0, nota: `Bajó de ~${mAntes} a ~${m} min/semana en el último mes sin dejar de correr: se parte del ${Math.round(FRACCION_RETORNO_BAJADA * 100)} % de lo que corría antes (${desde} min), no de la semana floja (Daniels, retorno tras carga reducida).` }
  }
  return { minutos: m, semanasConDatos: con.length, semanasParon: 0, nota: ceros === 1 ? 'Una semana sin correr en las últimas 4 (enfermedad o viaje): no se rebaja el volumen habitual por ella.' : null }
}

/** Duración de la sesión de carrera más larga de los últimos 30 días (null si no corrió). */
export function sesionMasLarga30d(entrenos: DatosClienteMacro['entrenos'], hoy: string): number | null {
  const largas = entrenos.filter(e => esCarrera(e.tipo) && e.duracion_s && dias(e.fecha, hoy) >= 0 && dias(e.fecha, hoy) <= 30).map(e => Math.round(e.duracion_s! / 60))
  return largas.length ? Math.max(...largas) : null
}

export function construirEntradaMacro(d: DatosClienteMacro): ResultadoEntradaMacro {
  const faltan: string[] = []
  const supuestos: string[] = []

  // Nivel: el del perfil de atleta manda; si no hay, el de la ficha del cliente.
  let nivel = d.perfil?.nivel ?? null
  if (!nivel && d.cliente.nivel) { nivel = d.cliente.nivel; supuestos.push(`Nivel «${nivel}» tomado de la ficha del cliente (el perfil de atleta no lo tiene).`) }
  if (!nivel) faltan.push('Nivel del atleta (principiante / intermedio / avanzado)')
  if (!d.perfil) faltan.push('Perfil de atleta (días disponibles, lesiones, recuperación, VDOT)')
  if (d.cliente.edad == null) faltan.push('Edad')

  const vdot = d.perfil?.vdot != null && d.perfil.vdot !== '' ? Number(d.perfil.vdot) : null
  if (!vdot) faltan.push('VDOT o tiempo reciente de 5K/10K (los ritmos del plan salen de aquí)')

  const diasDisponibles = d.perfil?.dias_disponibles != null && d.perfil.dias_disponibles !== '' ? Number(d.perfil.dias_disponibles) : null
  if (diasDisponibles == null && d.perfil) faltan.push('Días disponibles por semana')

  // Competición: la registrada manda; si solo la declaró en el onboarding, se usa y se avisa de que hay que registrarla.
  let competicion: EntradaMacro['competicion'] = null
  if (d.competicion) {
    competicion = { fecha: d.competicion.fecha_competicion, disciplina: disciplinaCanonica(d.competicion.disciplina) || (d.competicion.disciplina ?? ''), tiempoObjetivoMin: d.competicion.tiempo_objetivo_min, objetivo: d.competicion.objetivo }
  } else if (d.onboarding?.fecha_competicion && d.onboarding.fecha_competicion >= d.hoy) {
    const canonica = disciplinaCanonica(d.onboarding.tipo_competicion)
    competicion = { fecha: d.onboarding.fecha_competicion, disciplina: canonica || (d.onboarding.tipo_competicion ?? ''), tiempoObjetivoMin: null, objetivo: null }
    if (!canonica) faltan.push(`Tipo de prueba exacto: «${d.onboarding.tipo_competicion ?? 'sin tipo'}» no se reconoce (5K, 10K, media maratón, maratón, trail con km…)`)
    supuestos.push(`La prueba (${d.onboarding.tipo_competicion ?? 'sin tipo'}, ${d.onboarding.fecha_competicion}) viene del onboarding: no está registrada en Competiciones.`)
  } else {
    faltan.push('Competición objetivo (fecha y distancia): sin ella el plan es de mejora general de 8 semanas')
  }

  const ultima = d.entrenos.filter(e => esCarrera(e.tipo)).map(e => e.fecha).sort().pop()
  const analisis = analizarVolumen(minutosPorSemana(d.entrenos, d.hoy), ultima ? dias(ultima, d.hoy) : null)
  const { semanasConDatos, semanasParon } = analisis
  let minutos = analisis.minutos
  // Semanas bajas (viajes, vacaciones) no deben fijar el nivel: el plan parte de lo que ya ha demostrado soportar. Con parón, lesión o nivel principiante se mantiene la prudencia.
  const principiante = /princip|novel|inicia|beginner/i.test(nivel ?? '')
  const conLesion = lesionesDe(d.perfil?.patron_lesiones).length > 0 || !!d.perfil?.restricciones_temporales?.trim()
  if (minutos !== null && semanasParon === 0 && !principiante && !conLesion) {
    const cap = capacidadSemanal(minutosPorSemana(d.entrenos, d.hoy))
    if (cap?.hayDiferencia && cap.capacidad > minutos) {
      supuestos.push(`El volumen de partida sube de ${minutos} a ${cap.capacidad} min/semana: es el 80 % de su mejor semana reciente (${cap.mejor4} min). La media de 4 semanas (${cap.media4} min) incluye semanas bajas y dejaría el plan por debajo de lo que ya tolera.`)
      minutos = cap.capacidad
    }
  }
  if (minutos === null) faltan.push('Datos de carrera del reloj (últimas semanas): el volumen de partida es una suposición por nivel')
  else if (semanasConDatos < 3 && semanasParon === 0) supuestos.push(`Volumen actual calculado con solo ${semanasConDatos} de las 4 últimas semanas con carrera.`)
  if (analisis.nota) supuestos.push(analisis.nota)

  const kmInicio = Number(d.perfil?.km_semana_inicio ?? 0) || 0
  const kmPico = Number(d.perfil?.km_semana_pico ?? 0) || 0
  if (kmInicio > 0) supuestos.push(`Volumen fijado por el coach: ${kmInicio}${kmPico > kmInicio ? `-${kmPico}` : ''} km/semana (manda sobre lo calculado con el reloj).`)

  return {
    entrada: {
      hoy: d.hoy,
      nivel,
      edad: d.cliente.edad,
      sexo: d.cliente.sexo,
      diasDisponibles,
      diasCorrer: null,
      vdot,
      minutosSemanaActuales: minutos,
      competicion,
      lesiones: lesionesDe(d.perfil?.patron_lesiones),
      restricciones: d.perfil?.restricciones_temporales ?? null,
      recuperacion: d.perfil?.capacidad_recuperacion ?? null,
      condicionesSalud: d.onboarding?.condiciones_salud ?? null,
      semanasParon,
      sesionesFuerzaFijas: d.sesionesFuerzaFijas,
      volumenPrevio: analisis.volumenPrevio ?? null,
      tiradaMasLargaMin: sesionMasLarga30d(d.entrenos, d.hoy),
      calidadHabitual: d.calidadHabitual ?? null,
      volumenFijadoKm: kmInicio > 0 ? { inicio: kmInicio, pico: kmPico > 0 ? kmPico : kmInicio } : null,
    },
    faltan,
    supuestos,
  }
}
