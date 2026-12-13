import assert from 'node:assert/strict'
import { estacionesEnNombres, esPliometria, validarHibridoHyrox, hibridoConPrioridadCarrera } from '../lib/entrenos/hyrox-estaciones'

assert.deepEqual([...estacionesEnNombres(['Sled push', 'Remo ergómetro', "Farmer's carry", 'Wall balls hyrox', 'SkiErg intervalos', 'Burpee broad jumps ritmo', 'Sandbag lunges', 'Sled pull pesado'])].sort(), ['burpee_broad_jump', 'farmers_carry', 'remo', 'sandbag_lunges', 'skierg', 'sled_pull', 'sled_push', 'wall_balls'])
assert.equal(esPliometria({ nombre: 'Box jumps' }), true)
assert.equal(esPliometria({ nombre: 'Burpee broad jumps' }), false)
assert.equal(esPliometria({ nombre: 'Sentadilla con barra' }), false)
assert.equal(esPliometria({ nombre: 'Lo que sea', bloque: 'pliometria' }), true)

// Semana de Base sin pliometría y con estaciones que faltan.
let h = validarHibridoHyrox([{ nombre: 'A', ejercicios: [{ nombre: 'SkiErg' }, { nombre: 'Sled push' }] }], 'Base')
assert.deepEqual(h.map(x => x.codigo).sort(), ['estaciones_incompletas', 'sin_pliometria'])

// Semana completa de Base con pliometría: sin avisos.
h = validarHibridoHyrox([
  { nombre: 'Pierna', ejercicios: [{ nombre: 'Box jumps', bloque: 'pliometria' }, { nombre: 'Sled push', encadenado: true, series: 4 }, { nombre: 'Series run 400m', series: 4 }, { nombre: 'Wall balls' }] },
  { nombre: 'A', ejercicios: [{ nombre: 'SkiErg' }, { nombre: 'Sled pull' }] },
  { nombre: 'B', ejercicios: [{ nombre: 'Remo ergómetro' }, { nombre: "Farmer's carry" }] },
], 'Base')
assert.equal(h.length, 0)

// Encadenado mal formado.
h = validarHibridoHyrox([{ nombre: 'X', ejercicios: [{ nombre: 'Box jumps', bloque: 'pliometria' }, { nombre: 'Sled push', encadenado: true, series: 4 }, { nombre: 'Series run 400m', series: 3 }, { nombre: 'SkiErg' }, { nombre: 'Remo ergómetro' }] }], 'Deload')
assert.deepEqual(h.map(x => x.codigo), ['encadenado_series_distintas'])
// Híbrido con una carrera A/B de running por delante: prioridad a la carrera (2 gym + 4 carreras, algo de Hyrox).
const mm = { nombre: 'Media maratón BCN', fecha: '2027-02-14', prioridad: 'A' as const, estado: 'confirmada' as const, disciplina: 'running_hm' }
assert.equal(hibridoConPrioridadCarrera([mm], '2026-12-13'), true)
assert.equal(hibridoConPrioridadCarrera([mm], '2027-02-15'), false) // ya pasó: vuelve el protocolo Hyrox completo
assert.equal(hibridoConPrioridadCarrera([{ ...mm, prioridad: 'C' }], '2026-12-13'), false)
assert.equal(hibridoConPrioridadCarrera([{ ...mm, disciplina: 'hyrox' }], '2026-12-13'), false)
// Una prueba de Hyrox antes que la media manda la Hyrox.
assert.equal(hibridoConPrioridadCarrera([mm, { ...mm, fecha: '2027-01-20', disciplina: 'hyrox' }], '2026-12-13'), false)
assert.equal(hibridoConPrioridadCarrera([], '2026-12-13'), false)

// Con prioridad a la carrera no se exigen las estaciones de la fase, solo alguna.
const gymCarrera = [
  { nombre: 'Pierna', ejercicios: [{ nombre: 'Box jumps', bloque: 'pliometria' }, { nombre: 'Sentadilla trasera' }] },
  { nombre: 'Tren superior + Hyrox', ejercicios: [{ nombre: 'Press banca' }, { nombre: 'SkiErg' }, { nombre: 'Remo ergómetro' }] },
]
assert.deepEqual(validarHibridoHyrox(gymCarrera, 'Resistencia', { prioridadCarrera: true }).map(x => x.codigo), [])
assert.ok(validarHibridoHyrox(gymCarrera, 'Resistencia').some(x => x.codigo === 'estaciones_incompletas'))
assert.deepEqual(validarHibridoHyrox([{ nombre: 'Pierna', ejercicios: [{ nombre: 'Box jumps', bloque: 'pliometria' }] }], 'Resistencia', { prioridadCarrera: true }).map(x => x.codigo), ['sin_estaciones'])
console.log('hyrox-estaciones OK')
