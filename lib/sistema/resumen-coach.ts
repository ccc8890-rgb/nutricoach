// Resumen semanal para el coach: lo que espera su decisión y lo que ha fallado sin avisar.
// Función pura (sin BD ni correo) para poder probarla; la ruta /api/cron/resumen-coach reúne los datos y lo envía.
import type { ComprobacionSistema, NivelEstado } from './estado'

export interface TareaPendiente {
  tipo: string
  cliente: string | null
  created_at: string
}

export interface DatosResumenCoach {
  sistema: { nivel: NivelEstado; resumen: string; comprobaciones: ComprobacionSistema[] }
  tareas: TareaPendiente[]
  recetasPorRevisar: number
  recetasNuevasSemana: number
  appUrl: string
}

const TIPOS: Record<string, string> = {
  plan_entreno_ia: 'Propuesta de bloque de entreno',
  analisis_rendimiento: 'Análisis de rendimiento',
  alerta_rendimiento: 'Alerta de rendimiento',
  alerta_retencion: 'Alerta de retención',
  alerta_riesgo: 'Alerta de riesgo',
  alerta_riesgo_entreno: 'Alerta de riesgo de entreno',
  alerta_readiness: 'Alerta de recuperación',
  revision_semanal_entreno: 'Revisión semanal de entreno',
  motivacion: 'Mensaje de motivación',
}

/** Las propuestas de bloque van primero: sin aprobarlas, el reloj del atleta deja de recibir sesiones. */
const PRIORIDAD: Record<string, number> = { plan_entreno_ia: 0, alerta_rendimiento: 1, analisis_rendimiento: 2 }

const DIA = 86_400_000

function dias(desde: string, ahora: number): number {
  return Math.max(0, Math.floor((ahora - Date.parse(desde)) / DIA))
}

function escapar(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function lineasTareas(tareas: TareaPendiente[], ahora: number = Date.now()): string[] {
  const grupos = new Map<string, TareaPendiente[]>()
  for (const t of tareas) {
    const k = `${t.tipo}|${t.cliente ?? ''}`
    grupos.set(k, [...(grupos.get(k) ?? []), t])
  }
  return [...grupos.values()]
    .sort((a, b) => (PRIORIDAD[a[0].tipo] ?? 9) - (PRIORIDAD[b[0].tipo] ?? 9) || Date.parse(a[0].created_at) - Date.parse(b[0].created_at))
    .map(g => {
      const masVieja = g.reduce((m, t) => (Date.parse(t.created_at) < Date.parse(m.created_at) ? t : m))
      const d = dias(masVieja.created_at, ahora)
      const nombre = TIPOS[g[0].tipo] ?? g[0].tipo.replace(/_/g, ' ')
      const cuantas = g.length > 1 ? ` (${g.length})` : ''
      const quien = g[0].cliente ? ` · ${g[0].cliente}` : ''
      const espera = d === 0 ? 'de hoy' : `esperando ${d} ${d === 1 ? 'día' : 'días'}`
      return `${nombre}${cuantas}${quien} — ${espera}`
    })
}

export function construirResumenCoach(datos: DatosResumenCoach, ahora: number = Date.now()): { asunto: string; texto: string; html: string } {
  const tareas = lineasTareas(datos.tareas, ahora)
  const problemas = datos.sistema.comprobaciones.filter(c => c.nivel !== 'ok')
  const bloqueSinAprobar = datos.tareas.some(t => t.tipo === 'plan_entreno_ia' && dias(t.created_at, ahora) >= 3)

  const partesAsunto: string[] = []
  if (tareas.length) partesAsunto.push(`${datos.tareas.length} por decidir`)
  if (problemas.length) partesAsunto.push(`${problemas.length} ${problemas.length === 1 ? 'aviso' : 'avisos'} del sistema`)
  const asunto = `NutriCoach · resumen semanal${partesAsunto.length ? `: ${partesAsunto.join(', ')}` : ': todo en marcha'}`

  const secciones: { titulo: string; lineas: string[] }[] = []
  if (bloqueSinAprobar) secciones.push({ titulo: 'Importante', lineas: ['Hay una propuesta de bloque de entreno sin aprobar: mientras tanto el reloj no recibe sesiones nuevas.'] })
  secciones.push({ titulo: 'Espera tu decisión', lineas: tareas.length ? tareas : ['Nada pendiente.'] })
  secciones.push({
    titulo: 'Sistema',
    lineas: problemas.length ? problemas.map(c => `${c.nivel === 'error' ? 'ERROR' : 'Aviso'} · ${c.nombre}: ${c.detalle}`) : ['Todo en marcha: relojes, IA y tareas automáticas.'],
  })
  secciones.push({ titulo: 'Recetario', lineas: [`${datos.recetasNuevasSemana} recetas nuevas esta semana · ${datos.recetasPorRevisar} por revisar.`] })

  const texto = [...secciones.map(s => `${s.titulo.toUpperCase()}\n${s.lineas.map(l => `- ${l}`).join('\n')}`), `Abrir: ${datos.appUrl}`].join('\n\n')
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px 16px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18181b;">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4e4e7;padding:24px;">
<p style="font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.08em;color:#71717a;margin:0 0 16px;">NUTRICOACH · RESUMEN SEMANAL</p>
${secciones.map(s => `<h2 style="font-size:13px;font-family:ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:${s.titulo === 'Importante' ? '#b91c1c' : '#52525b'};margin:20px 0 8px;">${escapar(s.titulo)}</h2>
<ul style="margin:0;padding-left:18px;font-size:15px;line-height:1.55;">${s.lineas.map(l => `<li>${escapar(l)}</li>`).join('')}</ul>`).join('\n')}
<p style="margin:24px 0 0;"><a href="${escapar(datos.appUrl)}" style="color:#18181b;font-size:14px;">Abrir NutriCoach →</a></p>
</div></body></html>`
  return { asunto, texto, html }
}
