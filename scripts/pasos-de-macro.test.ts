import assert from 'node:assert/strict'
import { pasosDeMacro } from '../lib/entrenos/pasos-de-macro'
import type { Paso } from '../lib/entrenos/pasos'

const seg = (ps: Paso[]): number => ps.reduce((a, p) => a + (p.tipo === 'repetir' ? p.veces * seg(p.pasos) : p.duracion.unidad === 'segundos' ? p.duracion.valor : NaN), 0)
const repetir = (ps: Paso[]) => ps.find(p => p.tipo === 'repetir') as Extract<Paso, { tipo: 'repetir' }> | undefined
const zonas = (ps: Paso[]): string[] => ps.flatMap(p => (p.tipo === 'repetir' ? zonas(p.pasos) : p.objetivo?.tipo === 'zona' ? [p.objetivo.zona] : p.objetivo?.tipo === 'ritmo' ? ['ritmo'] : []))

// Cada tipo, en un rango realista de minutos, da pasos válidos que duran exactamente lo que pide el macrociclo (±1 min por redondeos)
for (const tipo of ['rodaje', 'tirada', 'strides', 'fartlek', 'tempo', 'series']) {
  for (const min of [25, 30, 35, 40, 45, 50, 55, 60, 70, 90]) {
    const ps = pasosDeMacro({ tipo, minutos: min }, 200, { nivel: 'intermedio' })
    assert.ok(ps, `${tipo} ${min}`)
    assert.ok(Math.abs(seg(ps) - min * 60) <= 60, `${tipo} ${min}: dura ${seg(ps) / 60} min`)
    assert.ok(JSON.stringify(ps).match(/"valor":-?\d+/g)!.every(v => Number(v.split(':')[1]) > 0), `${tipo} ${min}: duración no positiva`)
  }
}

// Rodaje con rectas: 6 rectas de 20 s a ritmo R (4 si es corto) y el resto suave; si es muy corto, rodaje sin rectas
const st = pasosDeMacro({ tipo: 'strides', minutos: 40 }, 200)!
assert.equal(repetir(st)!.veces, 6)
assert.ok(zonas(st).includes('R') && zonas(st).filter(z => z !== 'E' && z !== 'R').length === 0)
assert.equal(repetir(pasosDeMacro({ tipo: 'strides', minutos: 25 }, 200)!)!.veces, 4)
assert.equal(repetir(pasosDeMacro({ tipo: 'strides', minutos: 15 }, 200)!), undefined)

// Fartlek: 1' fuerte / 1' suave, entre 5 y 10 cambios
const fk = repetir(pasosDeMacro({ tipo: 'fartlek', minutos: 45 }, 200)!)!
assert.ok(fk.veces >= 5 && fk.veces <= 10)
assert.equal(fk.pasos[0].duracion.valor, 60)

// Tempo largo: en bloques de umbral con trote (cruise intervals), no 30' seguidos
const tp = pasosDeMacro({ tipo: 'tempo', minutos: 60 }, 300)!
assert.ok(repetir(tp) && zonas(tp).includes('T'))

// Series: el tiempo a ritmo I no pasa del 8 % de la semana (12 % en avanzados)
const se = repetir(pasosDeMacro({ tipo: 'series', minutos: 60 }, 200, { nivel: 'intermedio' })!)!
assert.ok(se.veces * 3 <= 200 * 0.08 + 3, `series: ${se.veces} × 3'`)
const seAv = repetir(pasosDeMacro({ tipo: 'series', minutos: 60 }, 200, { nivel: 'avanzado' })!)!
assert.ok(seAv.veces >= se.veces)

// Ritmo de carrera: sin ritmo objetivo no se inventa (salvo maratón, que usa la zona M de Daniels)
assert.equal(pasosDeMacro({ tipo: 'ritmo_carrera', minutos: 45 }, 200), null)
const hm = pasosDeMacro({ tipo: 'ritmo_carrera', minutos: 45 }, 200, { ritmoCarreraSegKm: 281, disciplina: 'running_hm' })!
const objHm = repetir(hm)!.pasos[0].objetivo as { tipo: string; min_seg_km: number; max_seg_km: number }
assert.deepEqual([objHm.tipo, objHm.min_seg_km, objHm.max_seg_km], ['ritmo', 277, 285])
assert.ok(zonas(pasosDeMacro({ tipo: 'ritmo_carrera', minutos: 45 }, 200, { disciplina: 'running_maraton' })!).includes('M'))

// Un tipo desconocido no produce pasos
assert.equal(pasosDeMacro({ tipo: 'natacion', minutos: 45 }, 200), null)
console.log('pasos-de-macro OK')
