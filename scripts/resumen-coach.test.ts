import assert from 'node:assert/strict'
import { construirResumenCoach, lineasTareas } from '../lib/sistema/resumen-coach'

const ahora = Date.parse('2026-12-14T08:00:00Z')
const tareas = [
  { tipo: 'analisis_rendimiento', cliente: 'Carlos', created_at: '2026-12-07T07:40:00Z' },
  { tipo: 'plan_entreno_ia', cliente: 'Carlos', created_at: '2026-11-02T07:44:00Z' },
  { tipo: 'alerta_rendimiento', cliente: 'Carlos', created_at: '2026-11-11T07:44:00Z' },
  { tipo: 'alerta_rendimiento', cliente: 'Carlos', created_at: '2026-12-01T07:44:00Z' },
]
const l = lineasTareas(tareas, ahora)
// La propuesta de bloque va primero y se agrupan las del mismo tipo y cliente, contando desde la más vieja
assert.equal(l[0], 'Propuesta de bloque de entreno · Carlos — esperando 42 días')
assert.equal(l[1], 'Alerta de rendimiento (2) · Carlos — esperando 33 días')
assert.equal(l.length, 3)

const sistemaOk = { nivel: 'ok' as const, resumen: 'Todo en marcha.', comprobaciones: [{ id: 'relojes', nombre: 'Relojes', nivel: 'ok' as const, detalle: 'ok' }] }
const r = construirResumenCoach({ sistema: sistemaOk, tareas, recetasPorRevisar: 400, recetasNuevasSemana: 3, appUrl: 'https://x.app' }, ahora)
assert.match(r.asunto, /4 por decidir/)
assert.match(r.texto, /IMPORTANTE\n- Hay una propuesta de bloque/)
assert.match(r.texto, /Todo en marcha: relojes/)

// Sin nada pendiente ni fallos: asunto tranquilo y sin «Importante»
const vacio = construirResumenCoach({ sistema: sistemaOk, tareas: [], recetasPorRevisar: 0, recetasNuevasSemana: 0, appUrl: 'https://x.app' }, ahora)
assert.equal(vacio.asunto, 'NutriCoach · resumen semanal: todo en marcha')
assert.doesNotMatch(vacio.texto, /IMPORTANTE/)

// Un fallo del sistema sale con su detalle y el HTML escapa el texto
const conFallo = construirResumenCoach({
  sistema: { nivel: 'error', resumen: '', comprobaciones: [{ id: 'relojes', nombre: 'Sincronización', nivel: 'error', detalle: 'Strava <403>' }] },
  tareas: [], recetasPorRevisar: 0, recetasNuevasSemana: 0, appUrl: 'https://x.app',
}, ahora)
assert.match(conFallo.asunto, /1 aviso del sistema/)
assert.match(conFallo.texto, /ERROR · Sincronización: Strava <403>/)
assert.match(conFallo.html, /Strava &lt;403&gt;/)
console.log('resumen-coach OK')
