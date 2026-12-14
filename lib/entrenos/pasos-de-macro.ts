// lib/entrenos/pasos-de-macro.ts
// Pasos del reloj de una sesión de carrera a partir SOLO del macrociclo (tipo + minutos de la sesión + minutos de la semana), sin IA.
// Lo usan la aplicación de un plan y la progresión semana a semana cuando una sesión cambia de tipo dentro del bloque.
// Zonas de Daniels (E, M, T, I, R); el ritmo de carrera solo si hay marca objetivo (nunca se inventa).
import { validarPasos, type Paso, type PasoSimple } from './pasos'
import { minutosDeTrabajo, TOPE_INTERVALOS } from './macro-a-sesiones'

export interface ContextoPasos {
  nivel?: string | null
  /** Ritmo objetivo de la prueba (s/km). */
  ritmoCarreraSegKm?: number | null
  /** Disciplina de la prueba (para el ritmo de maratón). */
  disciplina?: string | null
}

const seg = (n: number) => ({ unidad: 'segundos' as const, valor: Math.max(1, Math.round(n)) })
const z = (zona: 'E' | 'M' | 'T' | 'I' | 'R') => ({ tipo: 'zona' as const, zona })
const facil = (tipo: PasoSimple['tipo'], s: number, nota?: string): PasoSimple => ({ tipo, duracion: seg(s), objetivo: z('E'), ...(nota ? { nota } : {}) })

/** Reparte lo que no es trabajo: 60 % calentamiento, el resto vuelta a la calma (mínimo 5 min cada uno si cabe). */
function marco(totalSeg: number, trabajoSeg: number) {
  const resto = Math.max(0, totalSeg - trabajoSeg)
  const cal = Math.max(Math.min(600, resto), Math.ceil(resto * 0.6))
  return { cal: Math.min(cal, resto), vuelta: Math.max(0, resto - Math.min(cal, resto)) }
}

export function pasosDeMacro(sesion: { tipo: string; minutos: number }, minutosSemana: number, ctx: ContextoPasos = {}): Paso[] | null {
  const total = sesion.minutos * 60
  if (!(total > 0)) return null
  let pasos: Paso[] | null = null
  const trabajoMin = minutosDeTrabajo(sesion.minutos, minutosSemana)

  switch (sesion.tipo) {
    case 'rodaje':
    case 'tirada':
      pasos = [{ tipo: 'trabajo', duracion: seg(total), objetivo: z('E') }]
      break
    case 'strides': {
      // Rodaje suave y, al final, rectas de 20 s rápidas y relajadas con trote completo (Daniels: ritmo R, recuperación completa).
      const rectas = sesion.minutos >= 30 ? 6 : 4
      const bloque = rectas * (20 + 70)
      const vuelta = 180
      const principal = total - bloque - vuelta
      if (principal < 600) { pasos = [{ tipo: 'trabajo', duracion: seg(total), objetivo: z('E') }]; break }
      pasos = [
        { tipo: 'trabajo', duracion: seg(principal), objetivo: z('E') },
        { tipo: 'repetir', veces: rectas, pasos: [
          { tipo: 'trabajo', duracion: seg(20), objetivo: z('R'), nota: 'Recta: acelera hasta rápido y relajado, sin esprintar.' },
          facil('recuperacion', 70, 'Trote muy suave hasta recuperar del todo.'),
        ] },
        facil('enfriamiento', vuelta),
      ]
      break
    }
    case 'fartlek': {
      // Cambios de ritmo 1' fuerte / 1' suave (intervalos cortos 1:1; Buchheit y Laursen 2013).
      const veces = Math.max(5, Math.min(10, Math.round(trabajoMin / 2)))
      const { cal, vuelta } = marco(total, veces * 120)
      pasos = [
        facil('calentamiento', cal),
        { tipo: 'repetir', veces, pasos: [
          { tipo: 'trabajo', duracion: seg(60), objetivo: z('I'), nota: 'Fuerte pero controlado (ritmo de 5-10 km).' },
          facil('recuperacion', 60, 'Suave, sin parar.'),
        ] },
        facil('enfriamiento', vuelta),
      ]
      break
    }
    case 'tempo': {
      // Hasta 20' continuos; más, en bloques de umbral con 90 s de trote (cruise intervals de Daniels: misma adaptación, menos desgaste).
      if (trabajoMin <= 20) {
        const { cal, vuelta } = marco(total, trabajoMin * 60)
        pasos = [facil('calentamiento', cal), { tipo: 'trabajo', duracion: seg(trabajoMin * 60), objetivo: z('T') }, facil('enfriamiento', vuelta)]
      } else {
        const veces = Math.ceil(trabajoMin / 10)
        const bloque = Math.round((trabajoMin * 60) / veces / 30) * 30
        const { cal, vuelta } = marco(total, veces * (bloque + 90))
        pasos = [
          facil('calentamiento', cal),
          { tipo: 'repetir', veces, pasos: [{ tipo: 'trabajo', duracion: seg(bloque), objetivo: z('T'), nota: 'Umbral: cómodamente duro.' }, facil('recuperacion', 90, 'Trote suave.')] },
          facil('enfriamiento', vuelta),
        ]
      }
      break
    }
    case 'series': {
      // Intervalos de 3' a ritmo I con 3' de trote (Daniels: 3-5' a I; tiempo a I ≤ 8 % de la semana, 12 % en avanzados).
      const tope = TOPE_INTERVALOS[ctx.nivel ?? ''] ?? 0.08
      const veces = Math.max(3, Math.min(Math.floor(trabajoMin / 3), Math.floor((minutosSemana * tope) / 3)))
      const { cal, vuelta } = marco(total, veces * 360)
      pasos = [
        facil('calentamiento', cal),
        { tipo: 'repetir', veces, pasos: [{ tipo: 'trabajo', duracion: seg(180), objetivo: z('I') }, facil('recuperacion', 180, 'Trote suave, sin parar.')] },
        facil('enfriamiento', vuelta),
      ]
      break
    }
    case 'ritmo_carrera': {
      const r = ctx.ritmoCarreraSegKm
      const maraton = /maraton/.test(ctx.disciplina ?? '') && !/hm|media/.test(ctx.disciplina ?? '')
      if (!r && !maraton) return null
      const objetivo = r ? { tipo: 'ritmo' as const, min_seg_km: r - 4, max_seg_km: r + 4 } : z('M')
      // Bloques de ~10' (5' si el trabajo es corto) a ritmo de carrera con 2' suaves.
      const largo = trabajoMin <= 15 ? 5 : 10
      const veces = Math.max(2, Math.round(trabajoMin / largo))
      const { cal, vuelta } = marco(total, veces * (largo * 60 + 120))
      pasos = [
        facil('calentamiento', cal),
        { tipo: 'repetir', veces, pasos: [{ tipo: 'trabajo', duracion: seg(largo * 60), objetivo, nota: 'Ritmo objetivo de la carrera.' }, facil('recuperacion', 120)] },
        facil('enfriamiento', vuelta),
      ]
      break
    }
    default:
      return null
  }
  const v = validarPasos(pasos)
  return v.ok ? v.pasos : null
}

/** Nombre de la sesión para cada tipo del macrociclo (sin cifras: los minutos cambian cada semana). */
export const NOMBRE_SESION_MACRO: Record<string, string> = {
  rodaje: 'Rodaje fácil', tirada: 'Tirada larga', strides: 'Rodaje con rectas', fartlek: 'Fartlek',
  tempo: 'Tempo', series: 'Series', ritmo_carrera: 'Ritmo de carrera',
}
