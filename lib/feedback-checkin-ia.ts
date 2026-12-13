// lib/feedback-checkin-ia.ts
// Feedback post-checkin: mensaje corto. Va por el enrutador (DeepSeek); antes Gemini, que quedó sin cuota y devolvía null sin avisar.

import { llamarIA } from '@/lib/ia/enrutador'

interface DatosCheckin {
    nombre: string
    peso?: number | null
    adherencia?: number | null  // 1-10
    energia?: number | null     // 1-10
    sueno?: number | null       // 1-10
    objetivo?: string | null
}

export async function generarFeedbackCheckinIA(datos: DatosCheckin): Promise<string | null> {
    const partes = []
    if (datos.peso != null) partes.push(`peso: ${datos.peso} kg`)
    if (datos.adherencia != null) partes.push(`adherencia al plan: ${datos.adherencia}/10`)
    if (datos.energia != null) partes.push(`energía: ${datos.energia}/10`)
    if (datos.sueno != null) partes.push(`sueño: ${datos.sueno}/10`)
    if (datos.objetivo != null) partes.push(`objetivo: ${datos.objetivo}`)

    const prompt = `Eres el coach nutricional personal de ${datos.nombre}. Responde en español, tono cálido y motivador. Máximo 3 frases cortas. Sin emojis en exceso (máximo 1). Sin saludos como "¡Hola!" — ir directo al feedback.

Datos del check-in: ${partes.join(', ')}.

Escribe el feedback breve y personalizado.`

    try {
        const r = await llamarIA('texto_barato', { sistema: 'Eres un coach nutricional. Responde solo con el texto del feedback.', usuario: prompt, presupuestoMs: 25_000, maxTokens: 300 })
        return r.texto.trim() || null
    } catch {
        return null
    }
}
