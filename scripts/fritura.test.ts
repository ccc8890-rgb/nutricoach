import assert from 'node:assert/strict'
import { ajusteAceiteFritura } from '../lib/recetas/fritura'

// Patatas rebozadas: 1 kg de aceite para 4 raciones → lo absorbido (10 % de 1.611 g sin agua ni aceite)
const patatas = [
  { id: 'p', nombre: 'Patata', gramos: 800 }, { id: 'b', nombre: 'Suero de leche', gramos: 500 }, { id: 'w', nombre: 'Agua', gramos: 250 },
  { id: 'h', nombre: 'Harina de arroz', gramos: 240 }, { id: 't', nombre: 'Almidón de tapioca', gramos: 60 }, { id: 'x', nombre: 'Goma xantana', gramos: 3 },
  { id: 'a', nombre: 'Aceite neutro', gramos: 1000 }, { id: 's', nombre: 'Sal', gramos: 5 }, { id: 'k', nombre: 'Condimento de kombu', gramos: 3 },
]
assert.deepEqual(ajusteAceiteFritura(patatas, '6. Freír en aceite neutro a 180 °C hasta que estén crujientes.', 4), [{ id: 'a', de: 1000, a: 161 }])

// Aceite aromático (el aceite ES el producto): 250 g para 20 raciones, no se toca
assert.deepEqual(ajusteAceiteFritura([{ id: 'a', nombre: 'Aceite vegetal', gramos: 250 }, { id: 'c', nombre: 'Chile en copos', gramos: 40 }], 'Calentar el aceite y verter sobre el chile; dejar que fría las especias.', 20), [])

// Sin fritura en los pasos ni en el nombre: no se toca aunque haya mucho aceite (confitado, emulsión)
assert.deepEqual(ajusteAceiteFritura([{ id: 'a', nombre: 'Aceite de oliva', gramos: 400 }, { id: 'b', nombre: 'Bacalao', gramos: 600 }], 'Confitar el bacalao a 60 °C.', 4), [])

// «Aceite para freír» en el nombre basta, aunque los pasos no lo digan; mínimo 10 g por ración
assert.deepEqual(ajusteAceiteFritura([{ id: 'a', nombre: 'Aceite para freír', gramos: 500 }, { id: 'b', nombre: 'Croquetas', gramos: 100 }], null, 2), [{ id: 'a', de: 500, a: 20 }])

// Freidora de aire no es fritura en aceite
assert.deepEqual(ajusteAceiteFritura([{ id: 'a', nombre: 'Aceite', gramos: 300 }, { id: 'b', nombre: 'Pollo', gramos: 600 }], 'Cocinar en la freidora de aire 15 min.', 2), [])
// «Freír» en los pasos pero en freidora sin aceite (13-12-2026, revisión de Codex): no se toca
assert.deepEqual(ajusteAceiteFritura([{ id: 'a', nombre: 'Aceite de oliva', gramos: 300 }, { id: 'b', nombre: 'Pollo', gramos: 600 }], 'Marinar con el aceite. Freír en la freidora sin aceite 15 min.', 2), [])

// Cada aceite se liga a su paso: el de marinada queda intacto y solo se ajusta el girasol nombrado al freír
assert.deepEqual(ajusteAceiteFritura([
  { id: 'm', nombre: 'Aceite de oliva', gramos: 100 },
  { id: 'f', nombre: 'Aceite de girasol', gramos: 500 },
  { id: 'p', nombre: 'Pollo', gramos: 400 },
], '1. Marinar el pollo con aceite de oliva.\n2. Freír en aceite de girasol hasta dorar.', 2), [{ id: 'f', de: 500, a: 40 }])

// Si el paso no concreta el tipo de aceite, solo se ajusta la fila de mayor cantidad
assert.deepEqual(ajusteAceiteFritura([
  { id: 'a', nombre: 'Aceite de oliva', gramos: 300 },
  { id: 'b', nombre: 'Aceite vegetal', gramos: 500 },
  { id: 'p', nombre: 'Patata', gramos: 400 },
], '## Fase 1\n1. Cortar las patatas.\n## Fase 2\n2. Freír en aceite hasta dorar.', 2), [{ id: 'b', de: 500, a: 40 }])
// «aceite» en otra frase del mismo paso: sigue siendo fritura
assert.deepEqual(ajusteAceiteFritura([
  { id: 'a', nombre: 'Aceite de girasol', gramos: 800 },
  { id: 'p', nombre: 'Patata', gramos: 600 },
], 'Calienta el aceite. Fríe las patatas hasta dorar.', 2), [{ id: 'a', de: 800, a: 60 }])
console.log('fritura OK')
