import { after, NextRequest, NextResponse } from 'next/server'
import { createServiceSupabase } from '@/lib/supabase-server'
import { evaluarCheckin } from '@/lib/periodizacion/arbol-decision'
import { calcularAjusteCaloricoSemanal } from '@/lib/periodizacion/motor-macros'
import { generarFeedbackCheckinIA } from '@/lib/feedback-checkin-ia'
import { autorizarEscrituraPlan } from '@/lib/cliente/autorizar-escritura-plan'
import type { AjusteMacros } from '@/lib/periodizacion/motor-macros'
import { revertirAjusteVigente } from '@/lib/periodizacion/revertir-ajuste'
import { proponerAjustePorTendencia } from '@/lib/periodizacion/proponer-tendencia'

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ codigo: string }> }
) {
    try {
        const { codigo } = await params

        const auth = await autorizarEscrituraPlan(request, codigo)
        if (auth instanceof NextResponse) return auth

        const supabase = createServiceSupabase()

        const body = await request.json()
        const { peso, adherencia, energia, sueno, notas, foto_url, cintura_cm, cadera_cm, pecho_cm, brazo_cm, muslo_cm, pasos_manual, calorias_activas_manual, hrv_manual } = body

        // Buscar cliente por código del plan
        const { data: plan } = await supabase
            .from('planes_nutricion')
            .select('cliente_id')
            .eq('codigo_publico', codigo)
            .eq('activo', true)
            .single()

        if (!plan) {
            return NextResponse.json({ error: 'Plan no encontrado' }, { status: 404 })
        }

        if (!plan.cliente_id) {
            return NextResponse.json({ error: 'Este plan no tiene un cliente asignado. Crea un cliente primero.' }, { status: 400 })
        }

        // Crear check-in
        const { data, error } = await supabase
            .from('checkins')
            .insert({
                cliente_id: plan.cliente_id,
                peso: peso || null,
                adherencia: adherencia || null,
                energia: energia || null,
                sueno: sueno || null,
                notas: notas || null,
                foto_url: foto_url || null,
                cintura_cm: cintura_cm || null,
                cadera_cm: cadera_cm || null,
                pecho_cm: pecho_cm || null,
                brazo_cm: brazo_cm || null,
                muslo_cm: muslo_cm || null,
            })
            .select()
            .single()

        if (error) {
            console.error('Error al crear check-in:', error)
            return NextResponse.json({ error: 'Error al guardar' }, { status: 500 })
        }

        // Si hay datos manuales de dispositivo, persistir en actividad_externa_cliente
        if (pasos_manual || calorias_activas_manual || hrv_manual) {
            const hoy = new Date().toISOString().split('T')[0]
            await supabase.from('actividad_externa_cliente').upsert({
                cliente_id: plan.cliente_id,
                proveedor: 'manual',
                fecha: hoy,
                pasos: pasos_manual ?? null,
                calorias_activas: calorias_activas_manual ?? null,
                hrv: hrv_manual ?? null,
                proveedor_activity_id: `manual_${hoy}`,
            }, { onConflict: 'cliente_id,proveedor,fecha,proveedor_activity_id', ignoreDuplicates: false })
        }

        // Si también envió peso, guardarlo en seguimiento_peso
        if (peso) {
            await supabase.from('seguimiento_peso').insert({
                cliente_id: plan.cliente_id,
                peso,
                // Usar fecha en zona horaria local (España UTC+2)
                fecha: new Date().toLocaleDateString('en-CA'),
                notas: 'Check-in semanal',
            })
        }

        // Disparar evaluación de periodización en background (no bloquea la respuesta)
        if (data?.id && plan.cliente_id) {
            dispararEvaluacionPeriodizacion(plan.cliente_id, data.id, {
                // Sin respuesta = valor neutro que no dispara reglas (escalas 1-10 del formulario)
                energia: energia ?? 7,
                sueno: sueno ?? 7,
                adherencia: adherencia ?? 8,
            }).catch(err => console.error('Error en evaluación periodización:', err))
        }

        // Feedback IA tras responder: `after` mantiene viva la función en Vercel (una promesa suelta se congelaba al responder)
        if (data?.id && plan.cliente_id) {
            const checkinId = data.id
            const clienteId = plan.cliente_id
            after(async () => {
                    try {
                        const db = createServiceSupabase()
                        const { data: clienteInfo } = await db
                            .from('clientes')
                            .select('objetivo, profile:profiles!profile_id(nombre)')
                            .eq('id', clienteId)
                            .single()

                        const nombreCliente = (clienteInfo?.profile as { nombre?: string } | null)?.nombre ?? 'cliente'
                        const objetivoCliente = (clienteInfo as { objetivo?: string | null } | null)?.objetivo ?? null

                        const mensaje = await generarFeedbackCheckinIA({
                            nombre: nombreCliente,
                            peso: peso ?? null,
                            adherencia: adherencia ?? null,
                            energia: energia ?? null,
                            sueno: sueno ?? null,
                            objetivo: objetivoCliente,
                        })
                        if (mensaje) {
                            const sdb = createServiceSupabase()
                            await sdb.from('checkins').update({ mensaje_coach_ia: mensaje }).eq('id', checkinId)
                        }
                    } catch {
                        // Silencioso — nunca bloquea la respuesta HTTP
                    }
                })
        }

        return NextResponse.json({ success: true, checkin: data })
    } catch (err) {
        console.error('Error en checkin:', err)
        return NextResponse.json({ error: 'Error interno' }, { status: 500 })
    }
}

async function dispararEvaluacionPeriodizacion(
    cliente_id: string,
    checkin_id: string,
    checkinData: { energia: number; sueno: number; adherencia: number }
) {
    const serviceSupabase = createServiceSupabase()

    // El ajuste anterior era «de esta semana»: devolver el plan a su base antes de evaluar (si no, los ajustes se acumulan)
    await revertirAjusteVigente(serviceSupabase, cliente_id)

    // Tendencia de peso frente a la meta: propone (no aplica) ±5 % de kcal. Va aquí, con el plan ya en su base, para que aprobarla
    // no convierta en permanente el ajuste temporal de esta semana.
    await proponerAjustePorTendencia(serviceSupabase, cliente_id, checkin_id).catch(err => console.error('Error en tendencia de peso:', err))

    // TLS semanal
    const { data: tlsData } = await serviceSupabase
        .rpc('get_tls_dashboard', { p_cliente_id: cliente_id })
    const tls_semanal = (tlsData as { tls_semana_actual?: number } | null)?.tls_semana_actual ?? 0

    // Umbral del cliente
    const { data: cliente } = await serviceSupabase
        .from('clientes')
        .select('tls_umbral_carga_alta')
        .eq('id', cliente_id)
        .single()
    const umbral_carga_alta = cliente?.tls_umbral_carga_alta ?? 80

    // Semanas con check-in en los últimos 90 días
    const { data: checkins90 } = await serviceSupabase
        .from('checkins')
        .select('fecha')
        .eq('cliente_id', cliente_id)
        .gte('fecha', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])

    const semanas = new Set(
        (checkins90 ?? []).map((c: { fecha: string }) => {
            const d = new Date(c.fecha)
            const startOfYear = new Date(d.getFullYear(), 0, 1)
            const week = Math.ceil(((d.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7)
            return `${d.getFullYear()}-W${week}`
        })
    )
    const semanas_en_deficit = semanas.size

    const input = {
        energia: checkinData.energia,
        calidad_sueno: checkinData.sueno,
        adherencia: checkinData.adherencia,
        tls_semanal,
        semanas_en_deficit,
        umbral_carga_alta,
    }
    const resultado = evaluarCheckin(input)

    let ajuste_macros = null
    let plan_activo_id: string | null = null

    if (resultado.accion === 'ajuste_calorico_10pct') {
        const { data: planActivo } = await serviceSupabase
            .from('planes_nutricion')
            .select('id, kcal_objetivo, proteinas_objetivo, carbohidratos_objetivo, grasas_objetivo')
            .eq('cliente_id', cliente_id)
            .eq('activo', true)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (planActivo) {
            plan_activo_id = planActivo.id
            ajuste_macros = calcularAjusteCaloricoSemanal({
                kcal: planActivo.kcal_objetivo ?? 2000,
                proteinas: planActivo.proteinas_objetivo ?? 150,
                carbohidratos: planActivo.carbohidratos_objetivo ?? 200,
                grasas: planActivo.grasas_objetivo ?? 70,
            })
        }
    }

    const { data: accionGuardada } = await serviceSupabase.from('periodizacion_acciones').insert({
        cliente_id,
        checkin_id,
        accion: resultado.accion,
        input_snapshot: input,
        ajuste_macros,
        requiere_aprobacion: resultado.requiere_aprobacion_coach,
        aprobado_por_coach: resultado.requiere_aprobacion_coach ? null : true,
        aplicado: false, // siempre false hasta aplicar efectivamente
    }).select('id').single()

    // Auto-aplicar al plan si no requiere aprobación y hay ajuste calculado
    if (
        !resultado.requiere_aprobacion_coach &&
        ajuste_macros &&
        plan_activo_id &&
        accionGuardada?.id
    ) {
        await aplicarAjusteAlPlan(serviceSupabase, plan_activo_id, ajuste_macros, accionGuardada.id)
    }

    // Webhook Make.com si requiere aprobación
    if (resultado.requiere_aprobacion_coach && process.env.MAKE_WEBHOOK_PERIODIZACION) {
        fetch(process.env.MAKE_WEBHOOK_PERIODIZACION, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                accion: resultado.accion,
                label: resultado.label,
                cliente_id,
                descripcion: resultado.descripcion,
            }),
        }).catch(() => null)
    }
}

// ─── Función compartida: aplica ajuste de macros al plan activo ──────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function aplicarAjusteAlPlan(supabase: any, planId: string, ajuste_macros: AjusteMacros, accionId: string) {
    await supabase
        .from('planes_nutricion')
        .update({
            kcal_objetivo: ajuste_macros.kcal_ajustado,
            proteinas_objetivo: ajuste_macros.proteinas_ajustadas,
            carbohidratos_objetivo: ajuste_macros.carbohidratos_ajustados,
            grasas_objetivo: ajuste_macros.grasas_ajustadas,
            updated_at: new Date().toISOString(),
        })
        .eq('id', planId)

    await supabase
        .from('periodizacion_acciones')
        .update({ aplicado: true })
        .eq('id', accionId)
}
