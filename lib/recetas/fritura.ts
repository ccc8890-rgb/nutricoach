// Aceite de freír: la receta pide el bote (1 L para freír) pero se come solo lo que absorbe la fritura.
// Contar el bote entero da fichas imposibles (unas patatas rebozadas a 2.675 kcal/ración).

const ACEITE = /\baceite\b/i
const PIDE_FRITURA = /\bpara fre[ií]r\b|\bde fritura\b|\bfreidora\b(?! de aire| sin aceite)/i
const PASOS_FRITURA = /\bfre[ií]r\b|\bfr[ií]e(?:n)?\b|\bfritura\b|\bfreidora\b(?! de aire| sin aceite)|\ben aceite (?:caliente|abundante)\b|\bsumerg/i
/** Freidora de aire / sin aceite: no hay baño de fritura aunque los pasos digan «freír». */
const AIRE = /\bfreidora (?:de aire|sin aceite)\b|\bair ?fryer\b/i
const AGUA = /^\s*agua\b/i

/** Más de esto por ración no es aceite que se coma: es el baño de fritura. */
export const ACEITE_MAX_RACION_G = 60
/** Lo que absorbe un frito (rebozado, patata): ~10 % del peso del alimento; con un mínimo de 10 g por ración. */
export const ABSORCION = 0.1
export const ACEITE_MIN_RACION_G = 10

export interface IngredienteFritura { id: string; nombre: string; gramos: number }

/** Filas de aceite que hay que bajar a lo absorbido. Vacío si la receta no fríe o el aceite ya es razonable (aceites aromáticos, salsas). */
export function ajusteAceiteFritura(ingredientes: IngredienteFritura[], instrucciones: string | null, porciones: number | null): { id: string; de: number; a: number }[] {
  const raciones = Math.max(1, Number(porciones) || 1)
  const pasosFrien = PASOS_FRITURA.test(instrucciones ?? '') && !AIRE.test(instrucciones ?? '')
  const aceites = ingredientes.filter(i => ACEITE.test(i.nombre) && i.gramos / raciones > ACEITE_MAX_RACION_G && (PIDE_FRITURA.test(i.nombre) || pasosFrien))
  if (!aceites.length) return []
  const resto = ingredientes.filter(i => !ACEITE.test(i.nombre) && !AGUA.test(i.nombre)).reduce((s, i) => s + Math.max(0, i.gramos), 0)
  const absorbido = Math.max(ACEITE_MIN_RACION_G * raciones, Math.round(resto * ABSORCION))
  // Si hay varios aceites de fritura, lo absorbido se reparte en proporción
  const total = aceites.reduce((s, i) => s + i.gramos, 0)
  return aceites
    .map(i => ({ id: i.id, de: i.gramos, a: Math.min(i.gramos, Math.round(absorbido * i.gramos / total)) }))
    .filter(e => e.a < e.de)
}
