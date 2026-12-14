import { kmDeSesion, ritmosDeVdot } from '@/lib/entrenos/km-sesion'
import { pasosParaFecha } from '@/lib/entrenos/sesion-semana'
import { ocurrenciasDelDia, type Ajuste } from '@/lib/entrenos/calendario-ajustes'
import { NextRequest, NextResponse } from 'next/server'
import { createApiSupabase, createServiceSupabase } from '@/lib/supabase-server'
import { clasificarTipoSesion, fechaFinBloque } from '@/lib/entrenos/bloques'
import { cargarSemanasMacro, sesionesPrevision, type CarreraPlantilla, type SesionPlantilla } from '@/lib/entrenos/prevision'

function toISODate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const DIAS_SEMANA_POR_INDICE = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export async function GET(request: NextRequest) {
  const supabase = createApiSupabase(request)
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const year = parseInt(searchParams.get('year') ?? '', 10)
  const month = parseInt(searchParams.get('month') ?? '', 10) // 1-12
  if (!year || !month || month < 1 || month > 12) {
    return NextResponse.json({ error: 'year y month (1-12) son obligatorios' }, { status: 400 })
  }

  const admin = createServiceSupabase()

  const { data: clienteData } = await admin
    .from('clientes')
    .select('id')
    .eq('profile_id', user.id)
    .single()

  if (!clienteData) return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 })

  const { data: planEntreno } = await admin
    .from('planes_entrenamiento')
    .select('id, nombre, created_at, duracion_semanas, progresion')
    .eq('cliente_id', clienteData.id)
    .eq('activo', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const diasEnMes = new Date(year, month, 0).getDate()
  const diasDelMes = Array.from({ length: diasEnMes }, (_, i) => new Date(year, month - 1, i + 1))

  if (!planEntreno) {
    return NextResponse.json({
      plan_nombre: '',
      dias: diasDelMes.map(d => ({
        fecha: toISODate(d),
        dia_semana: DIAS_SEMANA_POR_INDICE[d.getDay()],
        sesion: null,
        fase_bloque: null,
        bloque_pendiente: false,
      })),
    })
  }

  const { data: sesData } = await admin
    .from('sesiones_entrenamiento')
    .select('id, nombre, dia_semana, fase_bloque, pasos')
    .eq('plan_id', planEntreno.id)
    .order('orden')
    .order('id')

  const sesiones = sesData ?? []
  // Lo que el coach movió, copió o quitó en una fecha concreta también lo ve el atleta (el plan nace en el coach).
  const { data: ajustesBD } = await admin.from('calendario_entreno_ajustes').select('id, sesion_id, tipo, fecha_origen, fecha').eq('plan_id', planEntreno.id)
  const ajustes = (ajustesBD ?? []) as Ajuste[]
  const { data: perfilVdot } = await admin.from('perfil_entreno_cliente').select('vdot').eq('cliente_id', clienteData.id).maybeSingle()
  const ritmosAtleta = ritmosDeVdot(perfilVdot?.vdot)
  const sesIds = sesiones.map(s => s.id)

  let ejData: { id: string; sesion_id: string; ejercicio: { tipo: string | null } | null }[] = []
  if (sesIds.length > 0) {
    const { data } = await admin
      .from('sesion_ejercicios')
      .select('id, sesion_id, ejercicio:ejercicios(tipo)')
      .in('sesion_id', sesIds)
    ejData = (data ?? []) as unknown as typeof ejData
  }

  const ejCountBySesion: Record<string, number> = {}
  const tiposPorSesion: Record<string, string[]> = {}
  for (const ej of ejData) {
    ejCountBySesion[ej.sesion_id] = (ejCountBySesion[ej.sesion_id] ?? 0) + 1
    const tipo = ej.ejercicio?.tipo
    if (tipo) {
      if (!tiposPorSesion[ej.sesion_id]) tiposPorSesion[ej.sesion_id] = []
      tiposPorSesion[ej.sesion_id].push(tipo)
    }
  }

  const sesionesPorDia = new Map<string, typeof sesiones>()
  for (const s of sesiones) {
    const lista = sesionesPorDia.get(s.dia_semana ?? '') ?? []
    lista.push(s)
    sesionesPorDia.set(s.dia_semana ?? '', lista)
  }

  const allEjIds = ejData.map(e => e.id)
  const primerDiaMes = toISODate(diasDelMes[0])
  const ultimoDiaMes = toISODate(diasDelMes[diasDelMes.length - 1])

  const { data: registros } = allEjIds.length > 0
    ? await admin
        .from('registros_sets')
        .select('sesion_ejercicio_id, fecha')
        .eq('cliente_id', clienteData.id)
        .gte('fecha', primerDiaMes)
        .lte('fecha', ultimoDiaMes)
        .in('sesion_ejercicio_id', allEjIds)
    : { data: [] }

  const ejToSesion = new Map(ejData.map(e => [e.id, e.sesion_id]))
  const sesionesCompletadasPorFecha = new Map<string, Set<string>>()
  for (const r of registros ?? []) {
    const sesId = ejToSesion.get(r.sesion_ejercicio_id)
    if (!sesId) continue
    if (!sesionesCompletadasPorFecha.has(r.fecha)) sesionesCompletadasPorFecha.set(r.fecha, new Set())
    sesionesCompletadasPorFecha.get(r.fecha)!.add(sesId)
  }

  const fechaInicioPlan = planEntreno.created_at
  const duracionSemanas = planEntreno.duracion_semanas as number | null

  // Previsión tras el bloque en curso: carrera del macrociclo + fuerza/híbridas de la semana tipo.
  const semanasMacro = await cargarSemanasMacro(admin, { cliente_id: clienteData.id, created_at: planEntreno.created_at })
  const noCarreraPorDia = new Map<string, SesionPlantilla[]>()
  const carreraPlantilla: CarreraPlantilla[] = []
  for (const x of sesiones) {
    const tipo_sesion = clasificarTipoSesion(tiposPorSesion[x.id] ?? [])
    if (!x.dia_semana) continue
    if (tipo_sesion === 'carrera') { carreraPlantilla.push({ dia_semana: x.dia_semana, nombre: x.nombre }); continue }
    noCarreraPorDia.set(x.dia_semana, [...(noCarreraPorDia.get(x.dia_semana) ?? []), { nombre: x.nombre, tipo_sesion }])
  }

  const dias = diasDelMes.map(d => {
    const fecha = toISODate(d)
    const diaSemana = DIAS_SEMANA_POR_INDICE[d.getDay()]
    // Antes del inicio del plan actual no hay plantilla; después de su bloque (aún sin generar el siguiente) tampoco: solo valen los ajustes del coach.
    const antesDeInicio = fecha < toISODate(new Date(fechaInicioPlan))
    const bloquePendiente = duracionSemanas
      ? d.getTime() >= fechaFinBloque(fechaInicioPlan, duracionSemanas).getTime()
      : false
    const delDia = ocurrenciasDelDia(fecha, sesiones, ajustes, !antesDeInicio && !bloquePendiente).map(o => o.sesion)
    const sesion = delDia[0]

    if (bloquePendiente && !sesion && semanasMacro.length > 0) {
      const prev = sesionesPrevision(fecha, diaSemana, semanasMacro, noCarreraPorDia, ritmosAtleta?.E ?? null, carreraPlantilla)
      if (prev) {
        return { fecha, dia_semana: diaSemana, sesion: prev.sesiones[0] ?? null, sesiones: prev.sesiones, fase_bloque: prev.fase, bloque_pendiente: false, prevision: true }
      }
    }

    if (!sesion) {
      return {
        fecha,
        dia_semana: diaSemana,
        sesion: null,
        sesiones: [],
        fase_bloque: null,
        bloque_pendiente: bloquePendiente,
      }
    }

    const resumen = (x: (typeof sesiones)[number]) => ({
      id: x.id,
      nombre: x.nombre,
      tipo_sesion: clasificarTipoSesion(tiposPorSesion[x.id] ?? []),
      ejercicios_count: ejCountBySesion[x.id] ?? 0,
      km: kmDeSesion(pasosParaFecha(planEntreno, { nombre: x.nombre, pasos: (x as { pasos?: unknown }).pasos, dia_semana: (x as { dia_semana?: string | null }).dia_semana }, fecha), ritmosAtleta),
      completada: sesionesCompletadasPorFecha.get(fecha)?.has(x.id) ?? false,
    })

    return {
      fecha,
      dia_semana: diaSemana,
      sesion: resumen(sesion),
      sesiones: delDia.map(resumen),
      fase_bloque: sesion.fase_bloque,
      bloque_pendiente: false,
    }
  })

  return NextResponse.json({ plan_nombre: planEntreno.nombre, dias })
}
