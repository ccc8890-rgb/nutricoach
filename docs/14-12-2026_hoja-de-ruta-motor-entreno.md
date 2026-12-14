# Hoja de ruta del motor de entreno (14-12-2026)

Para que el motor progrese sin romper lo que funciona. Se lee al empezar cualquier sesión que toque `lib/entrenos/`, `lib/rendimiento/` o los crons de planes.

## 1. Cómo se trabaja (no negociable)

1. **Toda regla nueva lleva origen** (`fundamentos`: estudio de la base `knowledge_base` con DOI verificado, libro o «criterio de entrenador» dicho así). Nada de cifras sin fuente.
2. **Un fallo = test que lo reproduce → arreglo → fila en `docs/10-10-2026_errores-conocidos-motor.md`.** La fila dice qué pasó y qué lo impide ahora.
3. **`npm run verificar:motor` debe pasar entero.** Desde el 14-12 lo exige el hook `pre-push` cuando el push toca el motor (`scripts/hooks/pre-push`; instalar con `cp scripts/hooks/pre-push .git/hooks/pre-push && chmod +x .git/hooks/pre-push`). Saltarlo (`--no-verify`) solo en emergencias y anotarlo.
4. **Una sola fuente para lo que ve el atleta en una fecha** (`sesion-semana.ts`). La coherencia (`coherencia-plan.ts`) cruza lista, reloj, km, rondas y macrociclo cada semana del bloque; corre en la verificación, al aplicar un plan y en el cron diario de Garmin.
5. **Tras aprobar o cambiar un plan real:** `auditar-coherencia-plan.ts`, `auditar-vinculos-ejercicios.ts`, `_lanzar-cron-garmin.ts` y `auditar-garmin-calendario.ts <cliente>`. Copia de lo anterior en `salidas/` antes de tocar datos.
6. **Fallos silenciosos:** todo cron registra en `cron_ejecuciones` el motivo real del error (no «falló»). Si una librería devuelve `{ error }` en vez de lanzar (Resend, Supabase), hay que mirarlo.

## 2. Estado a 14-12-2026

- Macrociclo determinista por fases (base → construcción → específica → afinado → carrera), descargas cada 3-4 semanas que no cambian de fase, volumen fijado por el coach, progresión por día.
- Tipos de sesión con pasos reales para el reloj (`pasos-de-macro.ts`): rodaje, tirada, rectas, fartlek, tempo (bloques de umbral si pasa de 20'), series 3'/3' con tope de tiempo a ritmo I, ritmo de carrera ±4 s/km.
- Híbrido con prioridad a la carrera (4 carreras + 2 gym) mientras haya un objetivo A/B de running.
- 181 estudios de entrenamiento en la base (running, fuerza, híbrido, Hyrox).

## 3. Próximas mejoras, por orden

| # | Mejora | Por qué | Cómo se verifica |
|---|--------|---------|------------------|
| 1 | **Bloque específico para la media de Barcelona (14-02-2027).** El bloque actual acaba el 10-01; el siguiente debe ser construcción → específica: tempo progresivo, trabajo a ritmo de media que crece semana a semana (p. ej. 2 × 10' → 3 × 10' → 2 × 15' → 2 × 20' a 4:41/km) y tiradas con los últimos km a ritmo de carrera, más afinado de 10-14 días (Mujika y Padilla 2003; Bosquet 2007). Comprobar que el cron `proponer-bloques` lo propone hacia el 03-01 y revisarlo antes de aprobar | Es el objetivo A de Carlos y la prueba real del motor | Test con la competición de Carlos: minutos a ritmo de carrera crecientes en la específica, afinado con volumen −40-60 % e intensidad mantenida |
| 2 | **¿Es realista el objetivo?** Comparar el tiempo que predice su VDOT con el objetivo (1:39) y avisar si la diferencia pasa del 3 %; recalcular el VDOT con carreras y tempos reales de Garmin | Un ritmo objetivo irreal estropea todas las sesiones de ritmo de carrera | Test con VDOT 45 vs 1:39; aviso en la propuesta |
| 3 | **Plan frente a realizado, semana a semana.** Si los rodajes salen más rápidos que la zona E o el pulso sube a igual ritmo (deriva), avisar y bajar la carga; si las sesiones de calidad salen sobradas, subir | Hoy el plan no aprende de lo que Carlos hace de verdad salvo con botón | Tests con entrenos de ejemplo; aviso en «Entrenador IA» |
| 4 | **Interferencia carrera ↔ fuerza (entrenamiento concurrente).** Reglas de orden y separación: pierna pesada lejos de la sesión de calidad y nunca el día antes de la tirada; si van el mismo día, carrera de calidad primero y ≥ 6 h entre medias. **Falta cargar y verificar estudios** en la base (meta-análisis de entrenamiento concurrente; buscar con la skill `research` y verificar DOI antes de citar) | La base tiene fuerza→economía de carrera pero no el riesgo de interferencia | `validarRepartoSemana` con los casos; regla con `fundamentos` |
| 5 | **Nutrición según la carga de la semana** (misión anotada): hidratos según minutos y tipo de sesión del día, no solo «día de entreno» | Con 34-42 km/semana la dieta debe seguir al volumen | Test del objetivo del día con una semana de carga y una de descarga |
| 6 | **Aviso de saldo bajo de IA** en «Estado del sistema» (Anthropic/OpenAI) | En noviembre nadie avisó y todo cayó a DeepSeek | Cron con el saldo o con el primer 400 «credit balance» |
| 7 | **Hyrox tras la media** (desde 15-02): volver al protocolo 3+3, estaciones por fase, carrera comprometida; **buscar y cargar estudios de fisiología de Hyrox** (hoy solo hay 6 fichas) | Siguiente objetivo de Carlos | Validador híbrido existente + nuevos casos |
| 8 | **Clientes sin Garmin:** mostrar/exportar los pasos para otros relojes | Hoy los pasos solo salen por Garmin | — |

## 4. Rutina de mejora continua

- **Cada bloque (4 semanas):** al proponer el siguiente, mirar el cierre de bloque del atleta (floja/justa/pesada), las marcas nuevas y el plan frente a realizado; si una regla falló, test + fila de errores.
- **Cada mes:** pasada de evidencia (skill `research`) sobre un tema de la tabla anterior; los estudios nuevos entran en `knowledge_base` con DOI verificado (`scripts/verificar-doi-reglas.ts`) antes de usarse en una regla.
- **Cada sesión de Claude que toque el motor:** leer este documento, la regla del principio de `CLAUDE.md` y las últimas filas de errores conocidos.
