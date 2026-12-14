// lib/entrenos/sesion-semana.ts
// Lo que de verdad toca en una FECHA: la semana tipo del plan con la progresión de esa semana del bloque aplicada.
import { ejercicioDeCarreraDeLaSemana, ejercicioDeLaSemana, nombreSinCifras, tipoCarreraDeNombre, pasosDeLaSemana, semanaDelBloque, type ProgresionPlan } from './progresion-semanal'

export interface PlanConProgresion { created_at: string; duracion_semanas: number | null; progresion?: unknown }

const esProg = (x: unknown): x is ProgresionPlan => !!x && typeof x === 'object' && (x as ProgresionPlan).version === 1 && Array.isArray((x as ProgresionPlan).semanas)

export interface EjercicioCrudo {
  series: number | null; repeticiones: string | null; peso_sugerido: string | null; bloque?: string | null; encadenado?: boolean | null
  ejercicio?: { nombre?: string | null; tipo?: string | null } | null
}

/** Día de la semana tipo (0 = lunes) que identifica la sesión en el macrociclo: el de la plantilla; si no viene, el de la fecha. */
export function diaDeSesion(diaSemana: string | null | undefined, fecha: string): number {
  const t = (diaSemana ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const i = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'].indexOf(t)
  if (i >= 0) return i
  const d = new Date(`${fecha}T12:00:00Z`).getUTCDay()
  return (d + 6) % 7
}

export function semanaDeFecha(plan: PlanConProgresion, fecha: string) {
  const n = semanaDelBloque(plan, fecha)
  const prog = esProg(plan.progresion) ? plan.progresion : null
  const descarga = !!(prog && n && prog.semanas.find(s => s.n === n)?.descarga)
  return { n, prog, descarga }
}

/** Pasos de una sesión de carrera en la semana de esa fecha (la base si el plan no tiene progresión). */
export function pasosParaFecha(plan: PlanConProgresion, sesion: { nombre: string; pasos: unknown; dia_semana?: string | null }, fecha: string): unknown {
  const { n, prog } = semanaDeFecha(plan, fecha)
  return (prog && n ? pasosDeLaSemana(sesion.pasos, sesion.nombre, prog, n, diaDeSesion(sesion.dia_semana, fecha)) : null) ?? sesion.pasos
}

/** Ejercicios de una sesión en la semana de esa fecha; mantiene el resto de campos y añade `objetivo_open` y `cambio_semana`. */
export function ejerciciosParaFecha<E extends EjercicioCrudo>(plan: PlanConProgresion, ejercicios: E[], fecha: string, nombreSesion = '', diaSemana?: string | null): (E & { objetivo_open: string | null; cambio_semana: boolean })[] {
  const { n, prog, descarga } = semanaDeFecha(plan, fecha)
  const salida = ejercicios.map(e => {
    const carrera = ejercicioDeCarreraDeLaSemana({ nombre: e.ejercicio?.nombre ?? '', bloque: e.bloque, series: e.series, repeticiones: e.repeticiones }, nombreSesion, prog, n, diaDeSesion(diaSemana, fecha))
    // En una sesión de carrera manda SIEMPRE el reparto de los pasos (macrociclo): la regla general de fuerza no debe tocar sus series ni sus minutos, salvo la pliometría.
    if (tipoCarreraDeNombre(nombreSesion) && e.bloque !== 'pliometria') return { ...e, series: carrera.series, repeticiones: carrera.repeticiones, objetivo_open: null, cambio_semana: carrera.series !== e.series || carrera.repeticiones !== e.repeticiones }
    if (carrera.series !== e.series || carrera.repeticiones !== e.repeticiones) return { ...e, series: carrera.series, repeticiones: carrera.repeticiones, objetivo_open: null, cambio_semana: true }
    const r = ejercicioDeLaSemana({ nombre: e.ejercicio?.nombre ?? '', bloque: e.bloque, tipo: e.ejercicio?.tipo, series: e.series, repeticiones: e.repeticiones, peso_sugerido: e.peso_sugerido }, prog && n ? n : 1, prog ? descarga : false)
    return { ...e, series: r.series, repeticiones: r.repeticiones, peso_sugerido: r.peso_sugerido, objetivo_open: r.objetivo_open, cambio_semana: r.cambio }
  })
  // Los ejercicios encadenados («sin parar») son rondas: comparten series. Si uno progresa, el resto de la cadena lo sigue.
  for (let i = 0; i < salida.length; i++) {
    if (!ejercicios[i].encadenado) continue
    let fin = i
    while (fin + 1 < salida.length && ejercicios[fin].encadenado) fin++
    const series = Math.max(...salida.slice(i, fin + 1).map(x => x.series ?? 0))
    for (let j = i; j <= fin; j++) if (salida[j].series !== series) salida[j] = { ...salida[j], series, cambio_semana: true }
    i = fin
  }
  return salida
}

export { nombreSinCifras }
