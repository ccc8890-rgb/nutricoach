import { NextRequest, NextResponse } from 'next/server'
import { createServiceSupabase } from '@/lib/supabase-server'
import { registrarCron } from '@/lib/sistema/registrar-cron'
import { evaluarSistema, type CronRegistro, type EjecucionAgente, type IntegracionSync } from '@/lib/sistema/estado'
import { construirResumenCoach, type TareaPendiente } from '@/lib/sistema/resumen-coach'

/**
 * Lunes por la mañana: correo al coach con lo que espera su decisión (propuestas, alertas, análisis) y lo que ha fallado
 * sin avisar (relojes, IA, tareas automáticas). Se envía siempre, aunque todo esté bien: un lunes sin correo ya es un aviso.
 */
export async function GET(req: NextRequest) {
  const secreto = process.env.CRON_SECRET
  if (!secreto || req.headers.get('authorization') !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = createServiceSupabase()
  const haceSemana = new Date(Date.now() - 7 * 86_400_000).toISOString()
  const [ejec, integ, crons, tareas, porRevisar, nuevas, coaches] = await Promise.all([
    db.from('agente_ejecuciones').select('modo, origen, dry_run, estado, errores, iniciado_at').order('iniciado_at', { ascending: false }).limit(40),
    db.from('integraciones_cliente').select('cliente_id, proveedor, ultima_sync, error_ultimo').eq('activa', true),
    db.from('cron_ejecuciones').select('cron, estado, detalle, ejecutado_at').order('ejecutado_at', { ascending: false }).limit(100),
    db.from('agente_tareas').select('tipo, cliente_id, created_at').eq('estado', 'pendiente').order('created_at').limit(200),
    db.from('recetas').select('id', { count: 'exact', head: true }).eq('estado', 'en_revision'),
    db.from('recetas').select('id', { count: 'exact', head: true }).gte('created_at', haceSemana),
    db.from('profiles').select('email').eq('role', 'coach'),
  ])
  const fallo = ejec.error ?? integ.error ?? crons.error ?? tareas.error ?? porRevisar.error ?? nuevas.error ?? coaches.error
  if (fallo) {
    console.error('[resumen-coach]', fallo.message)
    await registrarCron(db, 'resumen-coach', 1, 'no se pudieron leer los datos')
    return NextResponse.json({ error: 'No se pudo preparar el resumen' }, { status: 500 })
  }

  const ids = [...new Set([...(tareas.data ?? []), ...(integ.data ?? [])].map(t => t.cliente_id).filter(Boolean))] as string[]
  const nombres = new Map<string, string>()
  if (ids.length) {
    const { data: cls } = await db.from('clientes').select('id, profile:profiles!profile_id(nombre)').in('id', ids)
    for (const c of (cls ?? []) as unknown as { id: string; profile: { nombre?: string } | null }[]) {
      if (c.profile?.nombre) nombres.set(c.id, c.profile.nombre)
    }
  }

  const sistema = evaluarSistema({
    ejecuciones: (ejec.data ?? []) as EjecucionAgente[],
    integraciones: (integ.data ?? []).map(({ cliente_id, ...i }) => ({ ...i, cliente: nombres.get(cliente_id) ?? null })) as IntegracionSync[],
    crons: (crons.data ?? []) as CronRegistro[],
  })
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://nutricoach-delta.vercel.app'
  const resumen = construirResumenCoach({
    sistema,
    tareas: (tareas.data ?? []).map(t => ({ tipo: t.tipo, cliente: nombres.get(t.cliente_id) ?? null, created_at: t.created_at })) as TareaPendiente[],
    recetasPorRevisar: porRevisar.count ?? 0,
    recetasNuevasSemana: nuevas.count ?? 0,
    appUrl,
  })

  const destinos = (coaches.data ?? []).map(c => c.email).filter((e): e is string => !!e && !e.endsWith('@nutricoach-test.dev'))
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || destinos.length === 0) {
    await registrarCron(db, 'resumen-coach', 1, !apiKey ? 'RESEND_API_KEY no configurada' : 'sin coach con email')
    // Sin configuración no hay correo: error visible en Vercel (no un 200 que parece correcto).
    return NextResponse.json({ enviado: false, error: 'Resumen sin enviar: falta configuración' }, { status: 503 })
  }
  const { Resend } = await import('resend')
  const resend = new Resend(apiKey)
  const from = `${process.env.RESEND_FROM_NAME ?? 'NutriCoach'} <${process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'}>`
  const { error } = await resend.emails.send({ from, to: destinos, subject: resumen.asunto, html: resumen.html, text: resumen.texto })
  // El motivo de Resend (p. ej. dominio sin verificar, límite) queda en «Estado del sistema»: sin él, un fallo no se puede diagnosticar.
  const motivo = error ? `Resend rechazó el envío: ${(error.name ?? '').slice(0, 40)} ${(error.message ?? '').replace(/re_[A-Za-z0-9_]+/g, '***').slice(0, 160)}`.trim() : resumen.asunto
  await registrarCron(db, 'resumen-coach', error ? 1 : 0, motivo)
  if (error) {
    console.error('[resumen-coach] Resend', error.message)
    return NextResponse.json({ enviado: false }, { status: 502 })
  }
  return NextResponse.json({ enviado: true, asunto: resumen.asunto })
}
