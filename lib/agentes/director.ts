// ================================================================
// AGENTE DIRECTOR
// Orquesta la ejecución de todos los agentes para todos los clientes.
// Es el entry point del cron job.
// ================================================================

import { createServiceSupabase } from '@/lib/supabase-server'
import { actualizarPerfilAprendizaje } from './executor'
import { ejecutarRevisorSemanal } from './revisor-semanal'
import { ejecutarAgenteRiesgo } from './riesgo'
import { ejecutarAgenteMotivacion } from './motivacion'
import { ejecutarAgenteRiesgoEntreno } from './riesgo-entreno'
import { ejecutarRevisorSemanalEntreno } from './revisor-semanal-entreno'
import { ejecutarTrainingBrain } from './training-brain'
import { ejecutarAgenteReadiness } from './readiness'
import { ejecutarDirectorSupercoachCliente } from './supercoach'
import { actualizarPerfilGusto } from './perfil-gusto'
import { ejecutarAprendizajeColectivo } from './aprendizaje-colectivo'
import { ejecutarAgenteRetencion } from './agente-retencion'
import { crearPlanDirectorCliente, resolverEstadoEjecucion, resolverPasosDirector, type ModoDirector, type PasoDirector, type PlanDirectorCliente } from './orquestador'

type OrigenDirector = 'cron' | 'manual' | 'sistema'

export interface ResultadoDirector {
  clientes_procesados: number
  tareas_generadas: number
  errores: string[]
  duracion_ms: number
  planes_director?: PlanDirectorCliente[]
  aprendizaje_colectivo?: { patrones_extraidos: number; resumen: string }
  dry_run?: boolean
  ejecucion_id?: string
}

// ── Entry point del cron job ──────────────────────────────────
export async function ejecutarDirector(
  modo: ModoDirector = 'diario',
  options: { dryRun?: boolean; origen?: OrigenDirector } = {}
): Promise<ResultadoDirector> {
  const inicio = Date.now()
  const db = createServiceSupabase()
  const errores: string[] = []
  let tareasGeneradas = 0
  const ejecucionId = await iniciarAuditoriaDirector(db, modo, options)

  // Obtener clientes activos
  const { data: todos, error } = await db
    .from('clientes')
    .select('id, profile:profiles!profile_id(email)')
    .eq('activo', true)
  // Los clientes de prueba (@nutricoach-test.dev) no hacen check-in ni entrenan: solo generaban alertas falsas
  // de riesgo y retención (y gasto de IA) que llenaban la bandeja del coach. Se siguen usando para probar dietas y planes.
  const clientes = (todos as unknown as { id: string; profile: { email?: string | null } | null }[] | null)
    ?.filter(c => !c.profile?.email?.endsWith('@nutricoach-test.dev'))
    .map(({ id }) => ({ id })) ?? null

  if (error || !clientes) {
    const resultado = { clientes_procesados: 0, tareas_generadas: 0, errores: ['No se pudieron cargar clientes'], duracion_ms: Date.now() - inicio, dry_run: options.dryRun === true, ejecucion_id: ejecucionId }
    await finalizarAuditoriaDirector(db, ejecucionId, resultado)
    return resultado
  }

  const tareasPrevias = await contarTareasPendientes(db)
  const planesDirector: PlanDirectorCliente[] = []

  // Procesar clientes en lotes paralelos para escalar a cientos de clientes.
  // Concurrencia=5: equilibrio entre velocidad y límites de rate de la API de IA.
  const CONCURRENCIA = 5
  for (let i = 0; i < clientes.length; i += CONCURRENCIA) {
    const lote = clientes.slice(i, i + CONCURRENCIA)
    const resultados = await Promise.allSettled(
      lote.map(async ({ id }) => {
        const plan = crearPlanDirectorCliente(await cargarSenalesDirectorCliente(id), modo)
        planesDirector.push(plan)

        for (const paso of resolverPasosDirector(plan, options.dryRun === true)) {
          await ejecutarPasoDirector(paso, id)
        }
      })
    )
    for (let j = 0; j < resultados.length; j++) {
      const r = resultados[j]
      if (r.status === 'rejected') {
        const msg = r.reason instanceof Error ? r.reason.message : String(r.reason)
        errores.push(`cliente ${lote[j].id}: ${msg}`)
      }
    }
  }

  const tareasAhora = await contarTareasPendientes(db)
  tareasGeneradas = Math.max(0, tareasAhora - tareasPrevias)

  // Aprendizaje colectivo: solo el 1er día del mes (en ejecución semanal)
  let aprendizajeColectivo: ResultadoDirector['aprendizaje_colectivo']
  if (!options.dryRun && modo === 'semanal' && new Date().getDate() <= 7) {
    try {
      const res = await ejecutarAprendizajeColectivo()
      aprendizajeColectivo = { patrones_extraidos: res.patrones_extraidos, resumen: res.resumen }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      errores.push(`aprendizaje_colectivo: ${msg}`)
    }
  }

  const resultado: ResultadoDirector = {
    clientes_procesados: clientes.length,
    tareas_generadas: tareasGeneradas,
    errores,
    duracion_ms: Date.now() - inicio,
    planes_director: planesDirector,
    aprendizaje_colectivo: aprendizajeColectivo,
    dry_run: options.dryRun === true,
    ejecucion_id: ejecucionId,
  }
  await finalizarAuditoriaDirector(db, ejecucionId, resultado)
  return resultado
}

async function iniciarAuditoriaDirector(
  db: ReturnType<typeof createServiceSupabase>,
  modo: ModoDirector,
  options: { dryRun?: boolean; origen?: OrigenDirector }
): Promise<string | undefined> {
  const { data, error } = await db
    .from('agente_ejecuciones')
    .insert({ modo, origen: options.origen ?? 'sistema', dry_run: options.dryRun === true })
    .select('id')
    .single()
  if (error) {
    console.error('[director] No se pudo iniciar la auditoría:', error.message)
    return undefined
  }
  return data.id as string
}

async function finalizarAuditoriaDirector(
  db: ReturnType<typeof createServiceSupabase>,
  ejecucionId: string | undefined,
  resultado: ResultadoDirector
): Promise<void> {
  if (!ejecucionId) return
  const { error } = await db
    .from('agente_ejecuciones')
    .update({
      estado: resolverEstadoEjecucion(resultado.errores),
      clientes_procesados: resultado.clientes_procesados,
      tareas_generadas: resultado.tareas_generadas,
      errores: resultado.errores,
      duracion_ms: resultado.duracion_ms,
      finalizado_at: new Date().toISOString(),
    })
    .eq('id', ejecucionId)
  if (error) console.error('[director] No se pudo finalizar la auditoría:', error.message)
}

async function ejecutarPasoDirector(paso: PasoDirector, clienteId: string): Promise<void> {
  switch (paso) {
    case 'perfil_aprendizaje': await actualizarPerfilAprendizaje(clienteId); return
    case 'perfil_gusto': await actualizarPerfilGusto(clienteId); return
    case 'riesgo_nutricion': await ejecutarAgenteRiesgo(clienteId); return
    case 'retencion': await ejecutarAgenteRetencion(clienteId); return
    case 'riesgo_entreno': await ejecutarAgenteRiesgoEntreno(clienteId); return
    case 'readiness': await ejecutarAgenteReadiness(clienteId); return
    case 'supercoach': await ejecutarDirectorSupercoachCliente(clienteId); return
    case 'revisor_semanal': await ejecutarRevisorSemanal(clienteId); return
    case 'motivacion': await ejecutarAgenteMotivacion(clienteId); return
    case 'revisor_semanal_entreno': await ejecutarRevisorSemanalEntreno(clienteId); return
    case 'training_brain': await ejecutarTrainingBrain(clienteId); return
  }
}

// ── Resumen para el dashboard del coach ──────────────────────
export async function obtenerResumenAgentes(): Promise<{
  pendientes: number
  aprobados_hoy: number
  rechazados_hoy: number
  clientes_en_riesgo: number
}> {
  const db = createServiceSupabase()
  const hoy = new Date().toISOString().split('T')[0]

  const [pendientes, aprobadosHoy, rechazadosHoy, enRiesgo] = await Promise.all([
    db.from('agente_tareas').select('*', { count: 'exact', head: true }).eq('estado', 'pendiente'),
    db.from('agente_tareas').select('*', { count: 'exact', head: true }).eq('estado', 'aprobado').gte('revisado_at', hoy),
    db.from('agente_tareas').select('*', { count: 'exact', head: true }).eq('estado', 'rechazado').gte('revisado_at', hoy),
    db.from('cliente_perfil_aprendizaje').select('*', { count: 'exact', head: true }).gte('riesgo_abandono', 0.35),
  ])

  return {
    pendientes: pendientes.count ?? 0,
    aprobados_hoy: aprobadosHoy.count ?? 0,
    rechazados_hoy: rechazadosHoy.count ?? 0,
    clientes_en_riesgo: enRiesgo.count ?? 0,
  }
}

async function contarTareasPendientes(db: ReturnType<typeof createServiceSupabase>): Promise<number> {
  const { count } = await db
    .from('agente_tareas')
    .select('*', { count: 'exact', head: true })
    .eq('estado', 'pendiente')
  return count ?? 0
}

function diasDesde(fecha?: string | null): number | null {
  if (!fecha) return null
  return Math.floor((Date.now() - new Date(fecha).getTime()) / 86_400_000)
}

function desdeDias(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString().split('T')[0]
}

async function cargarSenalesDirectorCliente(clienteId: string) {
  const db = createServiceSupabase()
  const desde7 = desdeDias(7)

  const [
    planNutricion,
    planEntreno,
    ultimoCheckin,
    ultimaSesion,
    sesiones7d,
    pendientes,
  ] = await Promise.all([
    db
      .from('planes_nutricion')
      .select('id')
      .eq('cliente_id', clienteId)
      .eq('activo', true)
      .limit(1)
      .maybeSingle(),
    db
      .from('planes_entrenamiento')
      .select('id')
      .eq('cliente_id', clienteId)
      .eq('activo', true)
      .limit(1)
      .maybeSingle(),
    db
      .from('checkins')
      .select('fecha')
      .eq('cliente_id', clienteId)
      .order('fecha', { ascending: false })
      .limit(1)
      .maybeSingle(),
    db
      .from('registros_sets')
      .select('fecha')
      .eq('cliente_id', clienteId)
      .order('fecha', { ascending: false })
      .limit(1)
      .maybeSingle(),
    db
      .from('registros_sets')
      .select('fecha', { count: 'exact', head: true })
      .eq('cliente_id', clienteId)
      .gte('fecha', desde7),
    db
      .from('agente_tareas')
      .select('tipo, agente')
      .eq('cliente_id', clienteId)
      .eq('estado', 'pendiente'),
  ])

  return {
    clienteId,
    tienePlanNutricion: Boolean(planNutricion.data),
    tienePlanEntreno: Boolean(planEntreno.data),
    diasSinCheckin: diasDesde(ultimoCheckin.data?.fecha),
    diasSinSesion: diasDesde(ultimaSesion.data?.fecha),
    sesiones7d: sesiones7d.count ?? 0,
    pendientes: (pendientes.data ?? []) as Array<{ tipo: string; agente: string }>,
  }
}
