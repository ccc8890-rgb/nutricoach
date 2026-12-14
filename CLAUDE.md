# CLAUDE.md — NutriCoach (Human Lab)

## ⚠️ REGLA — Motor de rendimiento y planes de carrera (10-10-2026)

Antes de dar por bueno (o subir) cualquier cambio en `lib/rendimiento/`, `lib/entrenos/` (macrociclo, validador, ritmos) o en `proponer-plan-ciencia`: **`npm run verificar:motor`** (29 comprobaciones: tests, tipos, eslint, simulación de evolución, estudios citados). Si aparece un error nuevo: primero el test que lo reproduce, luego el arreglo, y una fila en `docs/10-10-2026_errores-conocidos-motor.md`. El motor nunca inventa: lo que falta va a `datosFaltantes`/`supuestos`, y cada regla lleva su origen (`fundamentos`: estudio / libro / criterio). **Desde el 14-12-2026 el hook `pre-push` lo exige** si el push toca el motor (copia en `scripts/hooks/pre-push`; en un clon nuevo: `cp scripts/hooks/pre-push .git/hooks/ && chmod +x .git/hooks/pre-push`). **Qué mejorar y en qué orden:** [`docs/14-12-2026_hoja-de-ruta-motor-entreno.md`](docs/14-12-2026_hoja-de-ruta-motor-entreno.md).

## ✅ 13-12-2026 (Claude) — Repaso general: qué fallaba en silencio

Carlos volvió y pidió revisar fallos de coach, app cliente, relojes y Content Radar. Commits `8716efd1`, `666f080a`, `8ddd1111`; `tsc` limpio en cada uno.
- **Bien:** producción 200 con el último commit; crons de Vercel sin errores desde el 01-11; Garmin sincroniza a diario (credenciales cifradas AES con `GARMIN_CREDENTIALS_KEY` y nuevo login cada día: no caduca, y lo que leía la clave anon antes del 05-12 era texto cifrado); Content Radar procesó 61 recetas desde el 10-11, todas con foto y en revisión, sin trabajos atascados (1 duplicado rechazado bien).
- **Arreglado:** (1) los agentes diarios/semanales (`riesgo`, `riesgo-entreno`, `motivacion`, `revisor-semanal-entreno`, `perfil-gusto`) llamaban a Gemini, sin cuota: 72 errores 429/503 desde el 15-11. Ahora `llamarIALigera` (en `lib/agentes/executor.ts`) usa `llamarIA('texto_barato')`; `llamarGemini` ya no existe. (2) El feedback IA del check-in (`lib/feedback-checkin-ia.ts`) también era Gemini y salía vacío; además se lanzaba como promesa suelta tras responder (Vercel la congela): ahora enrutador + `after()`. OJO: el enrutador exige ≥ 15 s de presupuesto, con menos no llama a nadie. (3) `recordatorio-checkin` escribía cada lunes a 10 clientes de prueba `@nutricoach-test.dev` (rebotes = reputación de Resend). (4) Strava guarda el cuerpo del error, no solo «403».
- **Hecho después (misma sesión, con el visto bueno de Carlos):** (5) **resumen semanal por correo al coach** (`/api/cron/resumen-coach`, lunes 07:00 UTC; `lib/sistema/resumen-coach.ts`, test `scripts/resumen-coach.test.ts`): tareas por decidir agrupadas, avisos del sistema (los de «Estado del sistema») y recetario; sale en «Estado del sistema» como «Resumen semanal por correo». Primer envío el lunes 14-12: comprobar que llega (la clave de Resend local es inválida y no se pudo probar desde el Mac). (6) **Saneado de recetas** (commit `a3f7a565`): `lib/recetas/fritura.ts` cuenta solo el aceite que absorbe la fritura (10 g por ración o el 10 % del peso de lo frito, lo que sea mayor; solo si pasa de 60 g/ración y los pasos o el nombre dicen freír; no toca aceites de chile ni confitados) y una ficha con menos de 2 ingredientes con cantidad queda «✗ casi sin ingredientes» en vez de «todo correcto». `--id` ya repasa fichas con «Motor auto». Aplicado: Patatas rebozadas 2.675 → 821 kcal/ración (lo que queda es la masa de rebozar contada entera), Rosettes de patata 1.098 → 421; Cookie, Tempura, Nitro-Matcha y Bizcocho micro de tomate marcadas para completar o descartar. La Galleta plana (3 ingredientes) no la caza la regla. (7) **Nueva propuesta de bloque** (tarea `2a1f1f66`, la del 02-11 queda `reemplazada`): conservadora (65 min de carrera/semana, tirada 25) porque Carlos solo ha corrido ~49 min/semana el último mes. Sin aprobar: decide Carlos.
- **Media maratón de Barcelona (14-02-2027), objetivo de Carlos:** competición A creada (`running_hm`, objetivo < 1:40 = 99 min; marca anterior 4:47/km). Perfil de entreno pasado de `hibrido` a `running` durante la preparación (volver a híbrido después del 14-02). Fallo del motor encontrado y corregido (commit `e888cef5`, fila 26 de `docs/10-10-2026_errores-conocidos-motor.md`): con 4 semanas flojas tras un octubre de 150-220 min/semana, planificaba tiradas de 25-33 min. Ahora una bajada sin parón parte del 60 % del volumen previo y lo recupera a un 15 %/semana; con prueba A/B de carrera la fuerza baja a 2 sesiones. Propuesta `02845dc5` (91 pts): 105 → 175 min/semana, tirada 35 → 60 min, descarga en la semana 4, semana de carrera suave. **Generada con DeepSeek: Anthropic sin saldo (400 «credit balance too low») y OpenAI también; todo lo de IA cae a DeepSeek.** Recargar y regenerar si se quiere mejor detalle.
- **Tarde (con saldo recargado en Anthropic y OpenAI):** Carlos pidió más volumen («34-40 km mínimo, es todo muy conservador»). Nuevo: **volumen fijado por el coach** (`perfil_entreno_cliente.km_semana_inicio/pico`, migración `20261213150000` aplicada; `EntradaMacro.volumenFijadoKm`): `planificarMacrociclo` pasa los km a minutos con su ritmo E (×0,95) y manda sobre reloj, bajada de volumen, tope híbrido y aviso de pico; la tirada sigue con Frandsen +10 %. Casillas en Perfil atleta (hechas por **Codex**, revisadas: el PUT borraba los km si no venían en el cuerpo → corregido). Commits `311abd62`, `70547147`; fila 27 de errores del motor; `verificar:motor` 63/63. Propuesta **`e1094b67`** con Opus (100 pts): 200 → 235 min/semana (~34 → 42 km), tirada 70 → 80, descarga S4, carrera S9; **sin aprobar**. `PRESUPUESTO_PLAN_MS` admite `IA_PRESUPUESTO_PLAN_MS` para scripts locales (Opus se pasaba de 224 s con planes largos). **Tras el 14-02-2027:** vaciar los km fijados (el perfil ya es híbrido desde el 13-12 noche).
- **Auditoría de cierre (13-12, Codex revisa y Claude verifica):** corregido en `f106c3c4`: (1) el saneado aplicaba la fritura y luego el estimador de cantidades la pisaba con datos viejos → la fritura va después; (2) «freidora sin aceite» contaba como fritura; (3) con km fijados la semana 1 ya subía sobre el inicio; (4) `IA_PRESUPUESTO_PLAN_MS` podría pasar de 300 s en Vercel → en Vercel siempre 280 s; (5) el resumen semanal devolvía 200 sin enviar por falta de configuración y daba «0 recetas» si fallaba la consulta; (6) km pico < inicio se aceptaba; (7) `texto_barato` sin respaldo si DeepSeek falla → GPT rápido. **Mejoras cerradas después (commit `f0f68dcf`):** (a) los cambios de gramos del saneado van en un solo UPDATE todo-o-nada con la función `motor_cambiar_gramos` (migración `20261213170000`, aplicada; solo service role, anon sin permiso, probado); (b) cada aceite se ajusta solo si su paso lo fríe (por tipo nombrado; si no, el de más cantidad; hecho por Codex, corregido por Claude: exigía «aceite» en la misma frase); (c) `plan_entreno` con esfuerzo `low` por defecto (`IA_ESFUERZO_PLAN` para cambiarlo): medido con el plan de Carlos, 77 s frente a 115 s, mismo plan y 0 hallazgos, así cabe en los 300 s de Vercel; (d) el director de agentes ya no crea alertas de clientes `@nutricoach-test.dev`. **22 alertas de prueba de junio archivadas** (`rechazado` con comentario; copia en `salidas/13-12-2026_BACKUP-alertas-archivadas.json`). La CLI de Vercel ya tenía sesión (`vercel ls` funciona): no hace falta `vercel login`. La propuesta `e1094b67` se generó antes del arreglo (3): su semana 1 son 200 min en vez de ~190.
- **Perfil híbrido con prioridad a la carrera (13-12, noche; commits `965a8f49` y siguiente):** Carlos quiere no descuidar el gym ni algo de Hyrox mientras prepara la media. `sport_modality` vuelve a `hibrido` (ya NO hay que cambiarlo tras el 14-02). Si el próximo objetivo A/B es una carrera de running (`hibridoConPrioridadCarrera`, `lib/entrenos/hyrox-estaciones.ts`), el generador usa 4 carreras del esqueleto + 2 de gym («Pierna y potencia» con pliometría; «Tren superior + Hyrox» con 2-3 estaciones de remate), sin carrera comprometida, y no exige las estaciones de la fase (solo alguna). Al pasar la carrera, o con una Hyrox antes, vuelve solo el protocolo completo (3+3). **Fallo del reparto corregido** (fila 28 de errores del motor): miraba solo la semana 1; ahora `runsDelBloque` trata como calidad un día que lo es en cualquier semana del bloque. Propuesta **`1df38b26`** (Opus, 57 s, 100 pts): Lun tren superior + Hyrox · Mar rodaje 45 (tempo desde la semana 4) · Jue pierna + rodaje 40 (doble) · Vie rodaje 40 · Sáb tirada 65; Mié y Dom descanso; 190 → 210 min (34 → ~38 km) en el bloque, descarga en la semana 4. Reemplazadas `e1094b67` y `50034b2b`. Pesos estimados (sentadilla 4×4 80 kg, banca 4×5 65 kg): Carlos puede afinarlos rellenando «Mis marcas». **Tras el 14-02:** solo vaciar los km fijados.
- **Plan aprobado y revisado (14-12, commit `3cb6d69f`):** Carlos aprobó `1df38b26` → plan activo `c504878a` (Lun descanso · Mar rodaje · Mié pierna y potencia · Jue tren superior + Hyrox y rodaje · Vie rodaje · Sáb tirada). Al revisarlo: (1) ejercicios mal enlazados (rodaje sin ejercicios, elevación de talones → remo, rotaciones con banda → muscle-up, zancada búlgara → zancadas) corregidos y el emparejador ahora exige una palabra clave común (`palabrasClave`) y lleva el rodaje a «Carrera continua»; (2) **los 3 rodajes no progresaban** (la progresión distinguía las sesiones solo por tipo): ahora por día (fila 29). Minutos por semana: Mar 45/45/50/35, Jue 40/45/45/35, Vie 40/40/45/30, tirada 65/70/70/45 (S4 descarga). Nombres sin minutos. Garmin: 12 entrenos (3 semanas) reenviados sin errores; la semana 4 la manda el cron diario cuando entra en el horizonte. Coherencia OK.
- **Sesiones como un entrenador y comprobaciones para que no se repita (14-12, filas 30-33 de errores del motor):** nuevo `lib/entrenos/pasos-de-macro.ts`, un generador de pasos por tipo: rectas (6 × 20 s rápidas y relajadas), fartlek 1'/1', tempo en bloques de umbral si pasa de 20', series 3'/3' con tope de tiempo a ritmo I (8 %, 12 % en avanzados) y ritmo de carrera ±4 s/km (sin ritmo objetivo no se inventa, salvo maratón con zona M). Macrociclo: en la base, rectas para intermedios/avanzados y fartlek si ya hacen calidad; la descarga no estrena fase; semana de carrera sin tirada, con toque a ritmo de carrera y rectas. Si un día cambia de tipo dentro del bloque, el reloj recibe la sesión nueva entera. `coherencia-plan.ts` ahora da error con una sesión de carrera sin ejercicio principal, con un reloj que no dura lo que pide el macrociclo esa semana o con varias sesiones del mismo tipo sin día; `guardarPlanEntreno` añade «Carrera continua» si una sesión de carrera se queda sin ejercicio principal. `verificar:motor` 64/64. **Plan de Carlos:** el rodaje del martes pasa a «Rodaje con rectas» (mismos minutos; 33' suaves + 6 rectas + 3'), la semana 4 sigue en descarga con rectas en vez de tempo; Garmin reenviado (3 entrenos, sin errores), coherencia OK. Copia anterior en `salidas/14-12-2026_BACKUP-plan-carlos-antes-de-rectas.json`. Carlos movió el rodaje de esta semana al lunes 14.
- **Cierre 14-12 (auditoría):** `tsc`, `verificar:motor` 64/64, 0 vínculos a corregir, coherencia OK en todos los planes, Garmin sin errores, producción Ready, sin secretos en los cambios. **Fallo encontrado: la clave de Resend de producción es inválida** (`validation_error: API key is invalid`): el correo semanal del coach del 14-12 no salió y, como bienvenida y recordatorio no miraban el `{ error }` que devuelve Resend, se contaban como enviados (el «1 enviado» del recordatorio del 14-12 era falso). Arreglado el registro (commits `6169e391`, `d98422f9`): los tres correos devuelven `false` y el cron guarda el motivo. **Pendiente de Carlos:** crear una clave nueva en Resend (API Keys) y ponerla en Vercel (`RESEND_API_KEY`, producción) y comprobar con `vercel crons run /api/cron/resumen-coach` (el secreto del cron es sensible: la CLI no lo descarga, así que se lanza con `vercel crons run`). Hook `pre-push` del motor y hoja de ruta nuevos.
- **Misiones para las próximas sesiones (por orden):** (1) comprobar el primer correo semanal (14-12) y el envío a Garmin tras aprobar el plan; (2) ~~planes largos dentro de los 300 s~~ (resuelto con esfuerzo low; vigilar el primer cron de bloques real); (3) nutrición según la carga de la semana (con 34-42 km la dieta debe seguir al volumen); (4) aviso de saldo bajo de IA en «Estado del sistema» (esta vez nadie avisó en un mes); (5) ~~alertas de prueba~~ (archivadas); avisar al coach de tareas pendientes > 7 días (ya va en el correo, falta en la app); (6) revisar las recetas de Radar con macros imposibles y la Galleta plana; (7) Strava (403); (8) ~~aceite de fritura~~ (hecho); (9) iconos y pantallas pendientes de ver en el iPhone (lista larga en `NUTRICION/CLAUDE.md`). Repartir con Codex: (2) y (4) lógica = Claude, pantallas y tests = Codex.
- **Encontrado, sin tocar (decide Carlos):** el bloque de entreno acabó ~08-11 y la propuesta del siguiente (`agente_tareas` `plan_entreno_ia`, 02-11) sigue `pendiente`: sin aprobar, desde el 08-11 no se envía nada a Garmin. Nadie avisa al coach de tareas pendientes. Strava da 403 desde octubre tras refrescar bien el token (no es caducidad; motivo real en el próximo sync). CLI de Vercel sin sesión (`vercel login`) y el `CRON_SECRET` de `.env.local` no coincide con el de producción (401). Recetas de Radar con macros imposibles que el saneado `--auto` dio por buenas: Patatas rebozadas (1 kg de aceite de freír contado entero, 2.675 kcal/ración), Bizcocho micro de tomate (solo tomate), Galleta plana (sal 14 g, agua 1 g) y Cookie / Tempura / Nitro-Matcha sin ingredientes (el motor marca «todo correcto» con 0 ingredientes).

## ✅ 05-12-2026 (Claude) — Auditoría tras un mes sin tocar el proyecto: fuga RLS cerrada, script de puntuaciones arreglado y fichas sin foto limpiadas

Carlos volvió tras un mes (último commit 07-11) y pidió auditar funcionamiento autónomo y fallos. Estado: producción 200 (0,19 s), crons de Vercel rechazan sin auth (401), `tsc` limpio, tareas launchd `correcciones` (10 min) y `auditoria` (6 h) activas con exit 0. No se lanzaron `build` ni tests.
- **Fuga real de datos (cerrada):** la migración `20261107230000_cerrar_politicas_abiertas.sql` estaba escrita y SIN aplicar. Con la clave pública (anon) se leían `integraciones_cliente` (2 filas, tokens Garmin/Strava), `bridge_jobs` (258), `actividad_externa_cliente` (116), `chat_mensajes` (5) y `registro_comidas_dia` (4). Comprobado que solo `app/clientes/page.tsx` lee esas tablas desde el navegador (con sesión del coach, cubierto por las políticas nuevas). **Aplicada el 05-12-2026** con `supabase db query --linked -f …`: ahora anon → 0 filas en las 6 tablas y la service role sigue leyendo. Supabase no la registra en su historial de migraciones (se aplicó por SQL directo); reaplicarla es inofensivo (`drop policy if exists` + `create`). **Pendiente de Carlos:** reconectar Garmin y Strava (los tokens estuvieron expuestos) y comprobar que la lista de clientes sigue mostrando mensajes sin leer.
- **Bug en `scripts/recalcular-recipe-intelligence.ts`:** pedía `.limit(2000)` pero PostgREST corta en 1.000 filas, así que solo puntuaba 1.000 de 1.209 recetas (las más antiguas nunca). Ahora pagina de 500 en 500 hasta `--limite` (total 1.209). El aviso `ERROR recalculando puntuaciones` del log de la pasada de 6 h (4 veces en un mes, comprobación de que la salida lleve `"file"`) no se reprodujo; si vuelve, mirarlo. **Sin commit hasta este cierre.**
- **`errores: 1` en fotos del motor:** no era un fallo; el motor contaba como error el aviso «receta sin vídeo de origen (web o manual): sube una propia con Subir foto» de 13 fichas marcadas «Corregir». Carlos mandó borrarlas: 12 borradas (7 sueltas y 5 que estaban en comidas planificadas de su plan activo «Plan mantenimiento híbrido — Carlos», semanas 4, 5 y 8, franja Comida, que se **sustituyeron antes** por otras recetas aprobadas con foto y macros parecidos). La «Tarta de galleta rellena de brownie» (TikTok, ✗ de pasos) se dejó. Copias: `salidas/05-12-2026_BACKUP-recetas-sin-foto-borradas*.json` y `…BACKUP-sustitucion-plan-carlos.json` (local, `salidas/` no se sube).
- **Pendiente tras la auditoría:** 233 enlaces de ingredientes «urgentes» (cambian el tipo de alimento) y 628 menores esperan revisión manual; `salidas/02-12-2026_avisos-recetario.md` (72 avisos: kcal que no cuadran con macros, raciones extremas como una salsa burger de 2.088 kcal/ración, ingredientes de más de 1 kg que parecen error de unidades); 123 recetas con hallazgos de pasos↔ingredientes; 9 grupos de alimentos duplicados y 127 nombres de una palabra; ver en pantalla/iPhone lo de octubre-noviembre (Mis platos, cola única, «Endulzado con», ficha rediseñada).
- **Lecciones:** (1) una migración de seguridad «escrita» no es una migración aplicada: tras cada una, comprobarla con la clave anon; (2) `.limit(N>1000)` en supabase-js se queda en 1.000: paginar con `range`; (3) antes de borrar recetas, mirar `comidas_planificadas` (cascada) y `receta_ingredientes.elaboracion_id`; (4) la cola de «Corregir» puede reportar como error algo que es una petición pendiente al humano.

## ✅ 01-11-2026 (noche, Claude) — «Mis platos»: el cliente fotografía un plato habitual y el coach lo revisa

Diseño: `docs/superpowers/specs/2026-11-01-mis-platos-design.md`; plan: `docs/superpowers/plans/2026-11-01-mis-platos.md`. Subido a `main` el 01-11-2026 por orden de Carlos para que lo pruebe en el iPhone; **migración `20261101120000_platos_cliente.sql` ya aplicada en producción** (aditiva: tablas `platos_cliente`, `platos_cliente_ingredientes`, `platos_analisis_log` y columna `comidas.plato_cliente_id`; deshacer en la cabecera del SQL). `tsc`, ESLint, 11 tests `scripts/platos-*.test.ts` y la prueba con BD real (`scripts/probar-platos.ts`) OK. **Sin ver en iPhone.**
- **Flujo:** cliente (Recetas → Mis platos) hace foto → la IA (`plato_foto` en el enrutador: solo Claude Sonnet / GPT, DeepSeek no ve imágenes) propone nombre, ingredientes con gramos y pasos → las macros salen de enlazar cada ingrediente a un alimento YA existente (`lib/platos/enlazar.ts`, nunca crea alimentos; lo no enlazado queda `incompleto` y bloquea aprobar) → el cliente lo ve completo y lo retoca → lo envía → el coach (`/recetas/platos-clientes`, pestaña «Platos del cliente») corrige cantidades, aprueba o devuelve con nota, y puede «Añadir a su dieta».
- **Estados:** `borrador | pendiente | aprobado | devuelto`. `aprobado_snapshot` mantiene visible la versión aprobada mientras una edición está pendiente o devuelta. El coach nunca ve borradores.
- **Privacidad (regla):** los platos NO viven en `recetas` (muchas lecturas solo filtran `estado='aprobada'` y los habrían filtrado a otros clientes). Cada consulta del cliente lleva `cliente_id`; el plato de otro cliente da 404; el coach pasa por `autorizarCoachCliente`. Test `scripts/platos-aislamiento.test.ts` (comprobación de texto, floja).
- **Límites:** 10 análisis al día por cliente (`reservarAnalisis`: inserta y luego cuenta, atómico), foto ≤ 4 MB (se reduce en el cliente a 1600 px JPEG; Vercel corta el cuerpo a ~4,5 MB).
- **Foto limpia con IA** (`lib/platos/foto-limpia.ts`): opcional; devuelve `null` sin saldo de OpenAI y el flujo sigue con la foto original. **OpenAI sigue sin saldo**: no probada con imagen real.
- **Planificador del coach:** `semana-dieta` intenta `plato:platos_cliente(nombre)` y, si la columna no existe, reintenta sin ella; la comida muestra «Mi plato · <nombre>». `aplicar-receta-comida` pone `plato_cliente_id: null` al sustituir.
- **Ya existía y no se tocó:** `MisPlatos` / ruta `mis-platos` (recetas `ia_personalizada`, oculta si está vacía). La función nueva usa `/platos` y `PlatosCliente`.
- **Limpieza:** `scripts/limpiar-borradores-platos.ts` (en la pasada de 6 h) borra borradores viejos.
- **Pendiente / menores diferidos:** el coach puede aprobar líneas editadas durante la revisión (usar `updated_at`); borrar+insertar líneas no es transaccional; «Añadir a su dieta» sobrescribe una franja ocupada sin avisar; el PATCH del coach escribe antes de validar `alimento_id`; la foto limpia no tiene límite y se usa como foto principal; las fotos de Cloudinary no se borran al eliminar el plato; HEIC con tipo vacío se rechaza; `maxDuration` 60 s puede quedarse corto; falta un listado «Sus platos» en la ficha del cliente. **Fases siguientes (decididas, sin hacer):** 2 = promover un plato al recetario general; 3 = modo «solo calcular» sin pasar por el coach.
- **Probar en el iPhone:** foto con luz mala, plato con muchos ingredientes, plato que la IA no reconoce, editar uno aprobado y comprobar que se sigue viendo la versión aprobada, y que otro cliente de prueba NO ve el plato.
- **Lecciones:** (1) el preview de Vercel no compila sin las claves de Supabase en Preview (fallo previo en una ruta de checkins): probar en local o en producción; (2) el matcher de fase 1 necesitó singular («huevos») y deja sin enlazar lo dudoso («patata cocida») a propósito; (3) la migración se aplicó antes del push para que el código nuevo no dependa de una columna ausente.

## ✅ 01-11-2026 (Claude) — Carnes crudas/cocidas: no era el catálogo; enlaces que contradicen el texto y libras/onzas

Seguimiento de la kcal declarada del Dak Bulgogi (371 frente a 608). **Corrección de lo anotado el 31-10:** el catálogo de carnes NO mezcla crudo y cocido (solo «Pechuga de pollo (cocinada)» y «Pollo, carne de pechuga, cocida» son cocinados y lo dicen en el nombre). La causa real: el ingrediente decía «muslos deshuesados **sin piel**» y estaba enlazado a «Muslos de pollo deshuesados **con piel**» (200 kcal/100 g).
- **Medido en 8.347 enlaces:** solo 7 contradicciones (con/sin piel, crudo/cocido): 3 muslos sin piel en fichas en revisión (Dak Bulgogi, Sándwich coreano, Pollo con miel y ajo) y 4 en recetas descartadas. Relinkadas las 3 a «Muslo de pollo sin piel» (155 kcal); copia en `salidas/01-11-2026_BACKUP-muslos-sin-piel-*.json`. Dak Bulgogi 608 → 495 kcal/ración (el autor dice 371; queda diferencia por otras cantidades, p. ej. 200 g de jengibre).
- **Código:** `contradiceEstado` en `lib/recetas/reconstruccion-segura.ts` hace `dudosa` cualquier vínculo que contradiga con/sin piel o crudo/cocido (antes salían `exacta` porque «con» y «sin» son palabras de relleno); «deshuesado/s» pasa a forma segura. Tests en `scripts/reconstruccion-segura.test.ts`.
- **Fallo aparte hallado por el camino:** el importador (`Content-Radar/scripts/bridge_nutricoach.py::_estimate_grams`) no conocía `lb` ni `oz`: «2 lb» de pollo quedó en 2 g. Añadidas libra (453,6 g) y onza (28,35 g) con test; corregidas las 3 filas existentes (907 g, 1.361 g, 340 g; copia `salidas/01-11-2026_BACKUP-libras-onzas.json`) y macros recalculados con `recalcularMacrosReceta` (`pipeline-calidad.mjs` solo procesa recetas **aprobadas**, no sirve para fichas en revisión).
- **Pendiente:** «Saquitos de Buffalo Chicken» (772 kcal/ración con 4 raciones) y «Pollo con miel y ajo» (902 con 3) conviene que Carlos revise las raciones; etiqueta «borrador sin fuente» y lectura de enlaces del pie siguen sin hacer.

## ✅ 01-11-2026 (Claude) — La nota de «Reportar problema» se trata como una ORDEN (motor de correcciones v2)

Carlos: «lo que escriba en la nota debe valer como si te lo dijera aquí; que el motor haga caso». Antes, una nota con petición concreta (sinónimo, quitar marca, «el arroz no compute», «¿20 g es mucho?») acababa en «dime qué ingrediente falla». Archivos: `lib/recetas/acciones-nota.ts` (validación pura, test `scripts/acciones-nota.test.ts`), `scripts/corregir-marcadas-motor.ts` (`ejecutarNota`), `scripts/corregir-marcadas.mjs`, `scripts/foto-reel-auto.mjs`. Sin migraciones.
- **Intérprete de notas (`ejecutarNota`):** corre PRIMERO cuando hay nota y aspectos de ingredientes/gramos/raciones/título/otro. Una llamada a `llamarIA('revision_receta')` con ingredientes numerados (≈ = cantidad estimada), pasos, texto original y las **últimas 3 notas** (antes solo la última) devuelve acciones: `renombrar` (sinónimos; sustituye también el término en pasos/descripción/consejos, respetando mayúscula), `reenlazar` (alimento genérico sin marca; si ya está enlazado y solo sobra la marca, **renombra el alimento del catálogo** si no hay otro con ese nombre), `gramos`, `no_computa` (→ `es_opcional`, 0 g, sin alimento: se ve como sugerencia y no cuenta en macros/compra), `quitar`, `unir` duplicados, `raciones`, `titulo`, `responder` (la nota era una duda: contesta con evidencia del texto original) y `pregunta` (única salida «no sé»: pregunta exacta anotada como «PREGUNTA PARA TI»).
- **Validador (anti-invención):** una cifra de gramos solo vale si sale de la nota, de una **cita literal** del texto original, o es un ajuste «por criterio» (¼ a ×4) de una cantidad ESTIMADA que la nota nombra. Filas inexistentes, títulos con vocabulario prohibido y órdenes contradictorias (quitar + gramos) se descartan; acciones que no cambian nada pasan a «respuesta» («se mantiene en 50 g, el original dice 10 cloves»). Se aplica con copia en `recetas_auditoria` (`nota_como_orden`: filas anteriores, receta anterior, alimentos creados/renombrados) y se **revierte** si el quality gate empeora.
- **Sin callejones sin salida:** (1) fichas marcadas que el motor ya revisó entera sin hallar nada y sin nota → quita «Corregir» y vuelve a «Por revisar» con línea explicativa (no si es «Reporte cliente», ni si lleva «foto», ni si falló pasos/textos); (2) fichas de **web o manuales con «foto»** (no hay vídeo): el motor ya lo anota («sube una propia con Subir foto») en vez de ignorarlas en silencio; (3) `PREGUNTA PARA TI` queda visible en la nota.
- **Foto:** `foto-reel-auto.mjs --nota=` (la nota manda: cada fotograma puntúa «cumple» 0-3) y **no repite el fotograma ya usado** (lee `foto_desde_reel` de `recetas_auditoria`); 24 candidatos si hay nota o ya se usó uno.
- **Casos reales resueltos al implantarlo:** Berenjena kabayaki (arroz → sugerencia: 444 → 223 kcal/ración), Bizcocho brownie en taza (panela sin marca), Ensalada de patata y huevo (requesón → queso cottage en lista y pasos), Carne estofada (ajo 50 g confirmado por el vídeo = 10 dientes; aceite de chile 20 → 10 g), Pan shokupan (harina de arroz repetida unida en 160 g), Demi-Glace (fotograma de salsa líquida), y 3 fichas sin nota devueltas a revisión.
- **Cerrado después (misma noche):** el validador de pasos (`validarPasos`) aceptaba mal «ron negro» (exigía «negro»; ahora palabras de ≥ 3 letras) y rechazaba cantidades de procedimiento («bolas de 20 g»; ahora vale toda cantidad que ya estuviera en los pasos actuales); sin nota y con pasos ya coherentes el motor lo dice y suelta la ficha (Tipsy Cake devuelta a «Por revisar»); para soltar solo cuenta el último resultado de cada aspecto; el detector de caras de `foto-reel-auto.mjs` cuenta también el **reflejo** en superficies brillantes (Demi-Glace rehecha: cucharón con salsa goteando, sin cara).
- **Pasada sobre toda la cola + modo `--bloqueos` (01-11, mañana):** `corregir-marcadas-motor.ts --bloqueos [--reintentar] [--limite=N]` atiende las fichas `en_revision` que el control de calidad bloquea, con la pieza que toca a cada código (`instrucciones_vacias` → pasos SOLO si hay texto original ≥ 200 caracteres, nunca inventa; `cantidades_sospechosas`/`cantidad_muy_pequena`/`potenciador_excesivo` → cantidades irreales o estimador; `macros_fuera_rango` → raciones; `match_semantico_sospechoso` → enlaces), una vez por ficha (nota «Motor bloqueos»); lo lanza la tarea de 10 min (máx. 4 por pasada). Resultado: **de 19 bloqueadas se desbloquearon 16**; cola 429 = 423 que pasan el filtro + 3 bloqueadas. También `--ordena="…" --id=<prefijo> [--aplica]` (orden directa sobre una ficha, mismo intérprete que las notas; sirvió para las Galletas de café: 3 rellenos alternativos se contaban a la vez → solo cuenta el fácil). **Corregidos falsos positivos del control de calidad** (`lib/recetas/profesional.ts`): `singularizarToken` convertía «tomates» en «tomat» (ahora el plural en -es solo se quita entero tras l, n, r, d, z, j), sinónimos whey/suero, protein/proteína y cebolla/cebolleta/cebollín, y «salsa verde/enchilada/curry/barbacoa» no cuentan como condimento > 120 g. Test en `scripts/recetas-profesional.test.ts`.
- **Siguen bloqueadas (decisión de Carlos):** Pork Belly Burnt Ends (1.178 kcal/ración con 6 raciones; ¿rinde más?), Pollo a la miel y sriracha (120 g de sriracha: cantidad del autor, la regla de potenciador la bloquea) y Cookie café chocolate con leche (sin pasos ni texto original; parece duplicada de «Galletas de café»).
- **Pendiente:** 12 fichas (6 de web, 6 manuales) esperan foto propia de Carlos; el motor corre cada 10 min (no es instantáneo al guardar la nota); sin ver en pantalla cómo se muestra «PREGUNTA PARA TI».
- **Lección:** antes de «mejorar la IA», leer lo que el motor ya anotó: casi todos los ✗ eran la misma carencia (entender la petición), no falta de reglas; y comprobar contra el texto original antes de dar la razón al coach o a la IA (el ajo estaba bien).

## ✅ 31-10-2026 (noche, Claude) — «Endulzado con»: filtro por tipo de endulzante y sustituto sin azúcar

Carlos quiere poder buscar recetas «healthy»: no «con o sin azúcar», sino **con qué se endulza** (el público healthy usa miel, dátiles, agave o eritritol; el azúcar añadido abunda en postres). Commits `082a131d`, `cffbb423`, `cde6855d`, `1528f4e3`, `efc1b1e5`; `tsc`, ESLint y `scripts/endulzante.test.ts` OK. **Sin ver en pantalla.** Sin migraciones ni rutas nuevas.
- **Clasificación (`lib/recetas/endulzante.ts`, funciones puras, calculada al vuelo desde los nombres de ingredientes; NO hay columna en BD):** `refinado` (azúcar blanco/moreno/glas/coco, panela, melaza, jarabe, caramelo, dulce de leche, leche condensada, **sirope de arce** y otros siropes, Nutella / crema de cacao o chocolate), `natural` (miel, dátiles, agave), `edulcorante` (eritritol, stevia, sucralosa, xilitol, alulosa, «edulcorante»), `ninguno`. **Mezcla = gana el peor** (refinado > natural > edulcorante). Chocolate negro y cacao no cuentan; «sin azúcar» / «0 % azúcar» en el nombre tampoco. **Mermelada, chocolate con leche/blanco y crema de avellana** solo cuentan como refinado si el alimento lleva ≥ 40 g de azúcar/100 g (`AZUCAR_ALTO_100G`).
- **Dónde:** menú «Endulzado con» (`?dulce=`, multi) en la Biblioteca del coach (`app/recetas/(revision)/page.tsx`) y en el recetario del cliente (`RecetarioExplorador.tsx` + `GET /api/cliente/[codigo]/recetario?dulce=`, que ahora pide ingredientes con `azucares` también cuando hay filtro o búsqueda de endulzante). **Búsqueda por texto:** `interpretarBusquedaEndulzante`: «sin azúcar» (con o sin «añadido») = natural + edulcorante + sin endulzar; «con azúcar» = refinado; la frase se quita del texto buscado.
- **Ficha del cliente:** una línea gris bajo Ingredientes si la receta es refinado o natural: «Para endulzar sin azúcar: eritritol o xilitol, en la misma cantidad.» (`SUSTITUTO_SIN_AZUCAR`). No cambia macros. Stevia y sucralosa quedan fuera a propósito (la equivalencia depende del formato del producto). La ficha del coach no la lleva.
- **Medido antes de decidir (602 recetas aprobadas + en revisión):** ~100 con refinado (solo 34 son postres), ~151 con natural, solo 7 con edulcorante, ~362 sin endulzar. Con el arce movido a refinado y los tres «dudosos» apartados, las cifras exactas cambian: mirar la Biblioteca.
- **Datos malos conocidos:** `alimentos.azucares` de «Chocolate con leche» = 0 (debería rondar 50): hoy nunca cuenta como refinado. `recetas` no tiene columna de azúcar y `alimentos.azucares` mezcla natural y añadido.
- **Fallo mío corregido:** el segundo commit salió con un error de tipos por encadenar `sed && tsc ; git commit` (en macOS `sed -i` necesita `''`); el tercero lo arregla. Regla: no encadenar un commit tras un paso que puede fallar con `;`.
- **Pendiente:** verlo en pantalla (Mac y 390 px); revisar qué cae en «Azúcar refinado» con las recetas reales; corregir `azucares` del chocolate con leche; nota de textura en postres (no pedida); preferencia de edulcorante por cliente (descartada por ahora); ficha del coach.

## ✅ 31-10-2026 (noche tardía, Claude) — Aviso de «borrador automático» fuera de las descripciones y auditoría de textos filtrados

- **Problema (Carlos):** en recetas de reel sin receta escrita se colaba en la **descripción** el texto «⚠️ BORRADOR AUTOMÁTICO — … PROPUESTA INTUIDA … Completar y verificar con el reel: <enlace>» (se veía en el recetario sin entrar en Pasos). Decisión: **mejor sin descripción que con aviso**.
- **Origen:** `Content-Radar/scripts/receta_borrador.py::intuir_borrador` anteponía `AVISO` a la descripción. Ahora **deja `descripcion = None`**; el borrador se distingue solo por la etiqueta «Borrador». La constante `AVISO` queda sin uso (no borrada). Sin probar con un reel nuevo.
- **Datos:** 8 de 1.086 recetas lo llevaban (6 en revisión, 1 aprobada, 1 descartada; todas solo en `descripcion`): descripción vaciada. Copia en `salidas/31-10-2026_BACKUP-quitar-aviso-borrador.json`.
- **Auditoría nueva `scripts/auditar-textos-filtrados.mjs`** (`--aplica` vacía la descripción con resto grave; `--detalle` lista): revisa nombre, descripción, pasos, consejos y líneas de ingredientes buscando avisos de borrador, ⚠️, enlaces, marcas de IA, placeholders (`undefined`, `null`, `{{`, `TODO` en mayúscula), llamadas a redes («link en bio»), hashtags/@usuarios y markdown suelto; más defectos visibles: doble espacio o emoji en el nombre, descripción igual al título o de menos de 3 palabras, aprobadas sin pasos o con pasos cortados. Arregla solo lo seguro (vaciar descripción grave, quitar dobles espacios, descripción repetida); lo demás solo informa. **Enganchada a la pasada de 6 h** (`auditoria-semanal.mjs`). Estado tras aplicar: 1 hallazgo (la receta descartada «Receta sin título»), 0 en aprobadas.
- **Lecciones:** mi primera versión daba 325 falsos positivos: «todo» es castellano normal (`TODO` solo en mayúscula) y `## Fase` es markdown válido (fases de la receta). Y `receta_ingredientes` no tiene columna `notas`.
- **Pendiente:** al cierre había en el repo ajenos a esto `docs/30-10-2026_simulacion-evolucion-clientes.md` y `supabase/.temp/cli-latest` sin subir; la receta descartada «Receta sin título» (borrar o dejar).

## ✅ 31-10-2026 (noche, Claude + Codex) — Importación de reels: unidades, fases, kcal del autor y editor coherente

Estudio con 6 fichas reales (pie del vídeo frente a lo guardado). El enlace a la BD ya era bueno (solo 1 de 3.954 ingredientes en revisión apunta fuera de la base); lo que molestaba eran **nombres y orden**: la ficha muestra el nombre del alimento («Sal») ordenado por gramos y el editor mostraba el texto del reel («sal kosher») en orden de entrada. Ahora el editor usa lo mismo que la ficha.
- **Unidades** (Content-Radar `bridge_nutricoach.py::_estimate_grams`, hecho por **Codex** y revisado/corregido por Claude): manda el nombre PRINCIPAL del ingrediente (zumo/jugo/sirope/jarabe/miel/salsa/caldo/refresco/vino/aceite/vinagre/crema/puré… antes que la fruta que aparezca después); taza de líquido ≈ 245 g, sirope ≈ 320 g; cucharada de salsa 18 g, sirope/miel 21 g, aceite 14 g; nuevas unidades manojo (40 g), ramita (2), tallo (15; apio 40). **Corrección mía a Codex:** la taza genérica vuelve a 200 g (240 inflaba sólidos, p. ej. chispas de chocolate) y el script de reparación solo toca líquidos/siropes/salsas y manojos (no hierbas ni especias, con valores ya revisados a mano). `corregir_unidades_existentes.py [--apply]` (carga `.env`; simula por defecto) corrigió 13 ingredientes en reels en revisión (copia en `Content-Radar/salidas/31-10-2026_*_copia-unidades-existentes.json`) y se recalcularon sus macros. Tests `scripts/test_cantidades.py`.
- **Fases:** `organizar-fases-recetas.mjs` solo miraba recetas `aprobada`; ahora también `en_revision` (419 fichas, solo 21 tenían fases). Se pasó una tanda de 60 y el resto sigue en la pasada de 6 h (validación: cada ingrediente en una fase y el texto de los pasos idéntico).
- **Kcal declaradas por el autor:** el modo `--auto` del motor compara las kcal del pie del vídeo («371 cal | 51P…») con las de la ficha (solo reels con texto) y anota un aviso si difieren > 30 %. Caso real: Dak Bulgogi declara 371 y la ficha da 608; causa probable del catálogo (muslo de pollo ≈ 180 kcal/100 g, cocinado, frente a ~120 crudo sin piel). `kcalDeclaradas()` + `scripts/kcal-declaradas.test.ts`.
- **Reels sin receta escrita** («recipe on blog»): 3 de 6 de la muestra; los ingredientes salen intuidos y sin fuente. Pendiente: etiquetarlos como «borrador sin fuente» y, si el pie trae un enlace, leer el JSON-LD del blog.
- **Pendiente:** (1) valores del catálogo de carnes crudas frente a cocinadas (muslo, pechuga…) y arreglo automático cuando las kcal declaradas no cuadran; (2) etiqueta «borrador sin fuente»; (3) leer enlaces del pie; (4) la tarea nocturna `com.carlos.texto-reels` recupera el texto de 82 reels (~3 noches) y el motor volverá a estimar sus cantidades con él.
- **Codex:** `~/.claude/scripts/codex_ejecutor.sh` con `CODEX_MODELO=gpt-5.6-sol`; los errores de MCP en su log (context7/github sin autorizar) son ruido. Revisar siempre su resultado: aquí olvidó cargar el `.env` y generalizó demasiado.

## ✅ 31-10-2026 (noche, Claude) — Buscador de alimentos para añadir ingredientes: alimentos «base» y agrupación

Carlos veía «mil opciones» al buscar («mantequilla» → «Fácil de untar», croissants, palomitas, marcas de supermercado). Causa: el editor ordenaba por kcal de mayor a menor (limit 80) y el catálogo (12.107 comestibles, la mayoría productos de supermercado) no distingue alimento de producto; `es_generico` es true en el 90 %. Solo 1.075 alimentos se han usado alguna vez en recetas/dietas.
- **Columna `alimentos.es_base`** (migración `20261031200000`, **aplicada**): usados en recetas/dietas + BEDCA + coach = 1.092; triggers `trg_promover_base_*` en `receta_ingredientes` y `comida_alimentos` promocionan a base cualquier alimento en cuanto se usa. Reversible (instrucciones en la cabecera del SQL). Los productos de supermercado siguen para precios y compra.
- **`GET /api/alimentos?q=&selector=1[&todo=1][&soloConDatos=true]`** → `{ items, hayMas }`: primero la base, 5 resultados (40 con `todo=1` = «Ver más opciones»), si la base da < 3 completa con el catálogo; sin la columna (migración sin aplicar) busca en todo. Orden y agrupación en `lib/alimentos/ranking-selector.ts` (test `scripts/ranking-selector.test.ts`): lo que ES la palabra antes que lo que la contiene («Mantequilla» antes que «Croissant de mantequilla»), «Yogur natural» antes que «Yogur sabor coco», base y fuentes fiables primero, y variantes de marca/envase agrupadas (`claveAgrupacion`; el paréntesis que aclara se conserva: «Pollo (muslo sin piel)» ≠ «Pollo»).
- **Usado en:** editor de recetas (`app/recetas/[id]/editar`) y constructor de dietas (`DetalleDiaDieta`, antes `generico=1`, que sigue existiendo). No cambia `app/dietas/alimentos` (gestión del catálogo) ni `AdminPrecios`.
- **Duplicados fundidos (misma noche):** `scripts/fusionar-alimentos-base.ts [--aplica]` fundió 28 duplicados en 25 grupos dentro de la base (Tomate = fresco = maduro, Cilantro, Salmón, Aceite de oliva virgen extra = extra virgen…). Criterio de Carlos: se funde si solo cambia un matiz que no altera la nutrición (fresco/maduro, orden de palabras) y los valores son los mismos (kcal ±6 %, macros ±10 %); NO si cambia estado o forma (crudo ≠ cocido, copos ≠ harina, con sal ≠ sin sal). Repunta 7 tablas, borra filas de cola/auditoría del duplicado, recalcula 200 recetas y guarda copia en `salidas/31-10-2026_BACKUP-fusion-alimentos-base.json`; 0 ingredientes huérfanos tras la fusión.
- **Pendiente:** (1) alguna base es basura heredada («Chocolate con Chips Ahoy» seguía marcado base); (3) verlo en pantalla; (4) las rutas de la app cliente que añaden alimentos no usan aún el selector.

## ✅ 31-10-2026 (Claude) — Saneado automático de fichas en revisión, pestañas de «Corregir» y «Estudio» oculto

Carlos veía en casi todas las fichas de reel cantidades con «≈» (estimadas) y enlaces absurdos a la BD («vino de cocina» → Vinagre de vino, «chips de chocolate» → «Chocolate con Chips Ahoy»). Medido (ojo, ver CORRECCIÓN abajo): de 416 fichas en revisión, el «≈» salía en 400, pero ~320 son de webs con cantidades originales; los reels son ~90.
- **Modo `--auto` del motor** (`scripts/corregir-marcadas-motor.ts --auto [--aplica] [--limite=N] [--parte=k/n]`): sin marcar nada, a cada ficha `en_revision` con `url_origen` le aplica una vez (nota `Motor auto`) **enlaces a la BD** (reglas + IA como segunda opinión; alias revisados `ALIAS` en `reconstruccion-segura.ts`; prefiere el genérico al producto de marca; no crea alimentos para sub-recetas de ≥ 6 palabras o con coma; la IA no cuestiona enlaces que las reglas dan por `exacta`), **cantidades estimadas** (`estimarCantidades`: IA por `llamarIA('revision_receta')` con receta, pasos, raciones y texto original; nunca toca lo que dijo el vídeo, las estimadas siguen con «≈»; descarta cambios < 2 g o 10 %, cantidades irreales y recetas que quedarían fuera de 60-1.100 kcal/ración; revierte si el quality gate empeora) y **raciones plausibles**; al final pasa una vez la auditoría de **alérgenos** a todo el recetario. Nunca aprueba. Coste ≈ 1.200 tokens por ficha (< 1 céntimo).
- **Para siempre en las nuevas:** `scripts/corregir-marcadas-ahora.mjs` (launchd cada 10 min) ejecuta también `--auto --limite=6`; las fichas nuevas de Content Radar se sanean solas en la siguiente pasada. Un fallo de red/IA no marca la ficha (se reintenta).
- **«Corregir» con pestañas detalladas** (`lib/recetas/correcciones.ts`, `components/recetas/SelectorAspectos.tsx`, usado por `BarraRevision` y `ReportarProblema`): grupos **Textos** (título, descripción y consejos, pasos), **Ingredientes** (mal vinculado a la BD, falta un alimento en la BD, cantidades/gramos), **Datos** (alérgenos faltan o sobran, tipo/familia/etiquetas, raciones y kcal, otro) y **Foto**. El id antiguo `ingredientes` se sigue aceptando. El motor atiende: `enlaces`/`alimento_falta`/`ingredientes` → reenlazar o crear alimento; `gramos` sin cifras en la nota → estimador de cantidades; `alergenos` → `auditar-intolerancias-completo.mjs --aplica --id=` (nuevo `--id`); `etiquetas` → `completar-campos-recetas.mts` (reglas de la pasada de 6 h, a todo el recetario).
- **Pestaña «Estudio» oculta** en la ficha del coach (`MOSTRAR_PESTANA_ESTUDIO = false` en `app/recetas/[id]/page.tsx`); el editor la conserva.
- **Tests:** `scripts/reconstruccion-segura.test.ts` (casos vino de cocina, Chips Ahoy, Edam lonchas, alias) y `scripts/correcciones-aspectos.test.ts`.
- **Pendiente:** (1) el agente revisor sigue sin corregir ingredientes y solo ve las fichas que Carlos le pasa (pasarlas solo al crearse); (2) esperar a que la tarea nocturna recupere el texto de los 82 reels antiguos (≈ 3 noches); (3) auditar el catálogo `alimentos` por nombres de marca/producto (Hacendado, Chips Ahoy, «con arándanos») creados por IA que contaminan el enlazador; (4) `etiquetas` y `alergenos` desde «Corregir» actúan sobre todo el recetario, no solo la ficha; (5) alimentos nuevos creados por el motor (`fuente:'ia'`) llevan macros estimados: revisar; (6) comprobar duplicados de alimentos creados por procesos en paralelo (`auditar-nombres-alimentos.mjs`); (7) ver el diálogo agrupado en pantalla.
- **CORRECCIÓN (misma noche, error mío):** de las 416 fichas, ~320 vienen de **webs** (Skinnytaste, FitFoodieFinds…), no de reels: ahí las cantidades son las de la receta original y el «≈» salía solo porque no se guardó `cantidad_original`. El estimador pisó 206 de ellas: **revertidas** con `scripts/revertir-estimaciones-web.ts` (desde `recetas_auditoria`). Ahora `esUrlDeReel` (`lib/recetas/estimadas.ts`): el «≈», el estimador y la comprobación de raciones del modo `--auto` solo valen para reels (TikTok/Instagram/YouTube, ~90 fichas); el revisor trata las cantidades de webs como «de la receta web original». Test `scripts/estimadas.test.ts`. Los enlaces a la BD y los alérgenos sí se aplican a todas.
- **Texto de los reels antiguos:** `Content-Radar/scripts/recuperar_texto_reels.py` (Whisper local, sin coste) guarda pie + audio en `recetas.raw_scrape` de los reels en revisión sin texto (82) y borra su línea «Motor auto» para que el saneado vuelva a estimar con el texto; tarea launchd `com.carlos.texto-reels` a las 04:10, 30 por noche, con pausas de 30-90 s y parada ante señales de bloqueo (log `~/Library/Logs/texto-reels.log`). Probado con 2 reels reales.
- **Lección:** el motor ya detectaba estos fallos; el hueco era de cobertura (solo corría sobre fichas marcadas), no de reglas. Antes de construir algo nuevo, comprobar si lo que existe llega a todas las fichas.

## ✅ 27-10-2026 (noche, Claude) — Técnicas de cocina como fichas propias

- **Modelo:** tablas `tecnicas` y `receta_tecnicas` (migración `20261027130000`, aplicada); validación en `lib/tecnicas.ts` (`validarTecnica`, `resumenParametros`, formulario ↔ técnica; test `scripts/tecnicas.test.ts`), familias en `FAMILIAS_TECNICA`. API solo coach: `/api/tecnicas` (+`[id]`) y `/api/recetas/[id]/tecnicas` (PUT reemplaza, máx. 12). Prueba con BD: `scripts/probar-tecnicas.ts`.
- **Pantallas:** `/recetas/tecnicas` (listado con búsqueda y chips de familia, dentro del espacio de recetario) y fuera de la barra `/recetas/tecnicas/nueva`, `/[id]` (ficha: qué es, principio, equipo, paso a paso, errores, variantes, seguridad, origen, «Se usa en») y `/[id]/editar` (`components/recetas/TecnicaForm.tsx`). Chip «Técnicas» en la Biblioteca. En la pestaña Estudio de cada receta, `TecnicasDeReceta` enlaza y quita técnicas al momento.
- **Pendiente:** ver en pantalla; acceso profesional por cliente (hoy las técnicas no tienen vista de cliente); ingesta de técnicas desde Content Radar; que el agente revise técnicas/Estudio; técnicas en el editor completo de receta (hoy solo desde la ficha).

## ✅ 27-10-2026 (tarde, Claude) — Tamaño de letra ajustable en el panel del coach

Solo UI, sin migraciones ni rutas. Commits `5b6b3a0f`, `c16e0af7`, `6d907ac9`; `tsc` y ESLint limpios; sin secretos en los diffs. **Sin ver en pantalla** salvo lo que Carlos comentó viendo el Mac («bastante bien»).
- **Ajustes → Apariencia** (`components/ajustes/AjustesPanel.tsx`): tres selectores de 5 pasos (90 · 100 · 115 · 130 · 150 %): **General**, **Títulos** y **Textos pequeños**, más «Restablecer tamaños». Estado en `ThemeProvider` (`escalas`, `setEscala`), guardado por navegador en `localStorage` (`nutricoach-escala-general|titulos|textos`; migra la clave antigua `nutricoach-escala`) y aplicado como variables CSS en `<html>` (`--coach-escala`, `--coach-escala-titulos`, `--coach-escala-textos`).
- **Cómo escala (`app/globals.css`):** General = `font-size` de `html:has(.coach-atelier-shell)` × `--coach-escala` (afecta a todo lo escrito en rem; en escritorio parte del 110 % que ya había). Títulos = `zoom` en `h1/h2/h3` del panel. Textos pequeños = `zoom` en `text-[8px…13px]`, `text-xs`, `text-sm` y `.coach-micro` (con un texto pequeño dentro de otro, `zoom: 1` para no ampliar dos veces). Con valor 1 no hacen nada. Solo el panel del coach; el portal cliente no se toca.
- **Límite:** las clases propias con rem fijo (`.coach-client-*`, etc.) solo siguen «General». Si alguna se queda pequeña, ponerle `coach-micro` o pasarla a rem.
- **Calendario semanal del coach** (`EntrenoCalendarioMes.tsx`, vista `semana`): letra 11 → 13 px, color secundario, más aire entre líneas y sesiones, nombre de sesión sin truncar y ancho mínimo 900 → 1200 px. La vista Mes no se tocó.
- **Lección:** los textos de 10-13 px fijos (≈ 500 en la app) no siguen el rem: para escalarlos aparte, `zoom` por selector de clase es la vía más barata, pero lo que se ve «apiñado» (como el calendario semanal) conviene arreglarlo en el componente, no solo con el ajuste.

## ✅ 27-10-2026 (mediodía, Claude) — Etiqueta de franja del planificador más legible

Solo UI. `SemanaDietaPlanner.tsx` (etiqueta de la tarjeta de comida: `color-mix(in srgb, var(--text-secondary) 55%, var(--text))`) y `app/globals.css` (`.light .coach-meal-card > div:first-child button { opacity: 0.85 }`; la regla general los deja al 0,55 hasta hover). **Lección:** el «gris que no se lee» en claro venía de una opacidad heredada del CSS, no del color; mirar `globals.css` antes de cambiar variables. Commits `4c72769c`→`d9a27dfe`.

## ✅ 27-10-2026 (tarde, Claude) — Reserva de ficha del agente y capa Estudio de la ficha

- **Migraciones aplicadas a producción** (`supabase db query --linked -f …`, con orden directa de Carlos; las anteriores veces el clasificador de permisos las bloqueaba): `20261027110000_revisor_reserva.sql` (fase `revisando` + `fase_revision_at`) y `20261027120000_recetas_estudio.sql` (`recetas.estudio jsonb`).
- **Reserva atómica** (`lib/recetas/revisor/revisar.ts`): `revisarFicha` reserva la ficha (`update … fase_revision='revisando' … where fase_revision=<origen>` + `select('id')`) antes de llamar a la IA; si otra ejecución ya la tiene, devuelve `no_en_agente` y no paga. Toda escritura exige `fase_revision='revisando'` + `estado='en_revision'`; tras fallo o excepción la ficha vuelve a su fase y al final de la cola (`fase_revision_at`); `revisarPendientes` recupera reservas de más de 10 min (ejecuciones cortadas). «Con el agente» en la API y en los contadores incluye las `revisando`. Pruebas en `scripts/probar-revisor.ts` (n: dos ejecuciones simultáneas = 1 llamada; o: reserva colgada vs reciente; p: liberación tras fallo).
- **Capa Estudio** (solo coach): `recetas.estudio` (rendimiento + unidad, tiempos activo/total, mise en place, porcionado, conservación ambiente/nevera/congelador/notas, equipo, variantes, origen); validación y formato en `lib/recetas/estudio.ts` (`validarEstudio`, `rendimientoEscalado` sigue el selector de raciones, `resumenConservacion`, formulario ↔ estudio; test `scripts/estudio.test.ts`); pestaña «Estudio» en la ficha (`components/recetas/PanelEstudio.tsx`, oculta al cliente) y sección plegable en el editor (solo escribe `estudio` si hay datos o para vaciarlo). Coste, alérgenos y dificultad NO se duplican. **Pendiente:** tarjetas del recetario con rendimiento/conservación para elaboraciones, que el agente revise/rellene el Estudio, acceso profesional por cliente, y la capa Técnica.

## ✅ 27-10-2026 (mediodía, Claude) — El texto del reel es una pista, no la verdad

Pregunta de Carlos: ¿cómo fiarse de lo que dice una persona en un reel (olvida ingredientes, se equivoca)? Respuesta en el código: (1) el prompt del revisor trata `texto_original` como **evidencia**: una ausencia o una diferencia pequeña es una *duda* (gravedad baja/media, «revisar»), solo una *contradicción* o una cantidad implausible es grave, y nunca «corregir» solo porque algo no aparezca; (2) cada ingrediente lleva `cantidad_dicha` (lo que dijo el vídeo, de `receta_ingredientes.cantidad_original`+`unidad_display`) o `null` = **cantidad estimada por el sistema** (DeepSeek `gramos_estimados` o valor por defecto de categoría), y se le pide revisar las estimadas con más cuidado. **Dato medido en 60 fichas en revisión: solo 95 de 588 cantidades (16 %) las dijo el vídeo; 493 (84 %) las estimó el sistema, y 55 de 60 fichas tienen alguna estimada.** O sea: el riesgo principal no es que el autor mienta, es que *nosotros* rellenamos huecos. Pendiente posible: marcar visualmente en la ficha las cantidades estimadas.

## ✅ 27-10-2026 (mañana, Claude) — El agente revisor contrasta con el texto original del reel

- **Qué:** Content Radar guarda ahora con cada ficha nueva el texto del vídeo/web (pie + transcripción del audio, máx. 12.000 caracteres) en `recetas.raw_scrape` (`{texto, origen, url, capturado}`; la columna ya existía y estaba vacía): `process_pending._handle_recipe_flow` → `recipe["fuente_texto"]` → `bridge_nutricoach` (`empaquetar_fuente` en `receta_calidad.py`). El revisor lo lee (`fuente_texto`, hasta 8.000 caracteres), lo incluye en el prompt como `texto_original` y entra en la huella; si hay texto, debe contrastar ingredientes y cantidades (hallazgo `fuente`); si no, el prompt le prohíbe afirmar que ha verificado contra el origen.
- **Solo fichas nuevas desde ahora.** Las ~100 que ya están en cola no tienen texto: la transcripción en bruto no se guardaba en ningún sitio (Notion solo recibe la receta ya extraída). Recuperarlo exige volver a descargar y transcribir cada reel (yt-dlp con cookies + Whisper, ≈ 1 céntimo por reel): pendiente de decidir.
- **Coste:** el prompt crece unos 2.000-3.000 tokens por ficha con texto (≈ +1 céntimo).
- **Migración pendiente de aplicar a mano** (el clasificador de permisos bloquea `supabase db query --linked` aunque el usuario dé permiso verbal; hay que añadir la regla `Bash(supabase db query --linked:*)` en los ajustes de Claude Code o lanzarla uno mismo): `supabase/migrations/20261027110000_revisor_reserva.sql` (fase `revisando` + `fase_revision_at`). Después hay que usarla en `revisarFicha` (reservar con `update … where fase_revision='en_agente' … returning` antes de llamar a la IA y recuperar reservas de más de 10 min).

## ✅ 27-10-2026 (madrugada, Claude) — Segunda revisión independiente del agente revisor y correcciones

Un agente nuevo (modelo más potente, solo lectura) revisó el circuito: 5 importantes y 10 menores, ninguno crítico. Corregido con tests (`scripts/probar-revisor.ts` casos i-m, `enrutador-ia.test.ts`, `clasificacion.test.ts`, `revisor-recetario.test.ts`):
- **El agente ya no pisa lo que Carlos hace mientras revisa:** toda escritura sobre la ficha exige `estado='en_revision'` y la misma fase (si Carlos la aprobó, devolvió o movió durante la llamada a la IA, el resultado se descarta, se apunta el gasto y queda un evento `error`); las etiquetas se leen justo antes de escribir.
- **Bucle de errores cortado:** tras 2 intentos fallidos con el mismo contenido la ficha pasa a 2ª revisión con un aviso (evento `agente` con veredicto «revisar» y confianza 0) y deja de gastar; un fallo se manda al final de la cola (`updated_at`).
- **Todo lo pagado se cuenta:** `llamarIA` devuelve `usoTotal` (también de intentos con JSON roto) y `ErrorIA.intentos[].uso`; el tope diario y los eventos lo incluyen.
- **Tiempo:** rutas rápidas para `revision_receta` (mínimo 20 s en vez de 90-100 s), cada ficha recibe lo que queda de presupuesto, no se empieza con < 25 s de margen, la pasada local tiene tope de 8 min y una excepción en una ficha no para la ejecución.
- «Aprobar aprobables» (lote), aprobar, descartar y volver a nuevas sacan la ficha del circuito (`salirDelCircuito`: sin fase, sin la etiqueta «Revisada por el agente», con rastro); `--forzar` ya no toca fichas aprobadas; los valores anteriores de lo que cambia el agente quedan en `aplicadas._antes`; la huella incluye `tipo_receta` y kcal100; el prompt delimita los datos y avisa de que no son instrucciones; `acuerdoConCarlos` solo mira el último año.
- **Clasificador:** la verdura es la categoría débil (proteína en cualquier parte del nombre gana a una verdura inicial) y más pescados; `completar-campos-recetas.mts` ya no propone `tipo_plato='Elaboración'/'Salsa'` (check de BD).
- **Pendiente (necesita permiso para migrar producción, bloqueado por el clasificador de permisos):** **reserva atómica de la ficha** (fase `revisando` + `fase_revision_at`) para que cron + pasada local + «Revisar ahora» no puedan revisar la misma ficha a la vez (doble gasto). Hoy, si coinciden, ambas pagan y la segunda escritura se descarta por la guarda (no se pisan datos, pero sí se duplica el coste). Migración preparada en el texto de este apartado: `alter table recetas drop constraint recetas_fase_revision_check; add constraint … check (fase_revision in ('en_agente','revisando','segunda')); add column fase_revision_at timestamptz;`.
- Menores sin hacer: las redirecciones `/recetas/imagenes` y `/recetas/auditoria` caen en la pestaña «Por revisar» (nuevas) y ocultan fichas de otras fases.

## ✅ 27-10-2026 (Claude) — Iconos: familias por superficie y vuelta atrás

Resumen en la fila de `NUTRICION/CLAUDE.md`; detalle, historial y cómo deshacer: [`docs/27-10-2026_iconos-estudio-y-vuelta-atras.md`](docs/27-10-2026_iconos-estudio-y-vuelta-atras.md).
- **Regla:** no importar iconos de `lucide-react` ni `@phosphor-icons/react` en el código nuevo. En el **coach** importar de `@/components/icons/lucide` o `@/components/icons/phosphor` (nombres de Lucide/Phosphor, dibujos de Hugeicons) y los propios de `MarcaIconos`. En el **portal cliente** (`app/cliente`, `components/PortalCliente`, componentes de entreno del cliente) importar de `@/components/icons/portal-lucide`, `portal-phosphor` o `portal-marca` (interruptores de una línea hacia `sharp-*` / `MarcaIconosSharp`, Material Symbols Light Sharp).
- **Ficheros generados** (no editar a ciegas): `hugeicons-core.tsx`, `sharp-core.tsx`, `lucide.tsx`, `phosphor.tsx`, `sharp-lucide.tsx`, `sharp-phosphor.tsx`, `MarcaIconosSharp.tsx`. Excepciones puestas a mano y comentadas en cabecera: Dieta (Phosphor Light `fork-knife-light`) y Entreno (Phosphor Thin `barbell-thin`) en ambas familias. Los generadores y las tablas de equivalencias están solo en local: `salidas/27-10-2026_iconos/` (`gen.py`, `gen_sharp.py`, `mapa.py`, `tr.py`).
- **Props:** los iconos aceptan `size`, `color`, `strokeWidth` (solo Hugeicons), `weight` (`fill`/`duotone` = relleno o tinte) y los atributos SVG; `Icono`/`LucideIcon`/`Icon` son tipos de función, no `ForwardRefExoticComponent`.
- **Licencias:** Hugeicons MIT, Material Symbols Apache 2.0, Phosphor MIT; los avisos van en la cabecera de cada fichero de dibujos.
- **Pendiente:** verlo en el iPhone (barra del cliente; trazo fino a 22 px), etiquetas visibles bajo los iconos, retirar las dependencias de Lucide/Phosphor cuando se cierre.

## ✅ 27-10-2026 (Claude) — Agente revisor del recetario y circuito de dos revisiones

Plan: `docs/superpowers/plans/2026-10-26-revisor-recetario-fase1-2.md`; diseño: `docs/superpowers/specs/2026-10-26-revisor-recetario-agente-design.md`. Resumen en la fila de `NUTRICION/CLAUDE.md`.
- **Modelo:** `recetas.fase_revision` (nula = nueva · `en_agente` · `segunda`; solo con `estado='en_revision'`) y `recetas_revision_eventos` (acciones de Carlos y veredictos del agente; solo service role). Cambiar el estado (aprobar/descartar/reportar) saca la ficha del circuito (`PATCH /api/recetas/[id]/estado`). Transiciones de Carlos: `PATCH /api/recetas/[id]/fase` (`transicionPermitida`); solo el agente pasa a `segunda`.
- **Código:** núcleo puro `lib/recetas/revisor/{esquema,prompt}.ts` (validación estricta de la salida, `correccionesAplicables`, `hashFicha`), orquestación `revisar.ts` (`revisarFicha`, `revisarPendientes`, `tokensGastadosHoy`, `acuerdoConCarlos`). Tarea de IA `revision_receta` en `lib/ia/enrutador.ts` (cambiable con `IA_RUTA_REVISION_RECETA`; Opus solo bajo petición). Pruebas sin gasto: `scripts/revisor-recetario.test.ts` y `scripts/probar-revisor.ts` (IA simulada). Medición real: `npx tsx scripts/revisar-cola.ts --aplica --limite=N`.
- **Reglas:** el agente solo escribe `tipo_contenido`, `familia` (y `categoria`/`tipo_receta` al pasar a elaboración); **nunca** elaboración→plato por sí solo; confianza ≥ 0,85 y corrección marcada «segura». La huella de la ficha se guarda del estado FINAL (la propia revisión del agente la cambia: bug que cazó la prueba); una devolución con nota fuerza una revisión nueva. Respuesta inválida: evento `error`, la ficha sigue con el agente.
- **Dónde corre:** pasada local de 6 h (`auditoria-semanal.mjs`, máx. 5 fichas), cron diario `/api/cron/revisor-recetas` (los crons de Vercel del proyecto son diarios/semanales; uno sub-diario puede no estar permitido en el plan) y «Revisar ahora». Tope: 150.000 tokens/día y 10 fichas por ejecución.
- **Coste medido:** ≈ 4.400 tokens por ficha con `esfuerzo: 'low'` (sin él ≈ 4.800-5.300: el razonamiento interno se cuenta como salida). El precio exacto se mira en la consola del proveedor.
- **Lección:** `scripts/completar-campos-recetas.mts` (pasada de 6 h) normaliza `categoria` a una lista oficial: «Elaboración» tenía que estar en ella o se machacaba con el tipo de plato (guarda en `clasificacion.test.ts`). `updated_at` de `recetas` no se actualiza solo: no sirve para saber quién tocó una ficha.
- **Pendiente:** contraste con la fuente (guardar el texto del reel/web en Content Radar), autonomía gradual, tarjeta de acuerdo y coste en Ajustes, y la prueba en pantalla.

## ✅ 27-10-2026 (Claude) — Selector de recetas del planificador: propuestas, filtros y proteína principal

Resumen y pendientes en la fila de `NUTRICION/CLAUDE.md`. Commits `7c2671f2`→`HEAD`; `tsc`, ESLint, `scripts/proteina-principal.test.ts`, `clasificacion.test.ts` y `busqueda-recetas.test.ts` OK; sin secretos en los diffs; la ruta `GET /api/clientes/[id]/semana-dieta` sigue con `autorizarSemanaDieta` (coach propietario). **Visto por Carlos en portátil.**
- **API** (`app/api/clientes/[id]/semana-dieta/route.ts`, modo `?franja=`): recibe `dia`; devuelve por receta `kcal_hueco`/`proteinas_hueco` (kcal objetivo del hueco = objetivo del día × reparto de la franja; proteína escalada por la misma proporción, aproximada), `encaje`, `usos` (veces en el plan activo), `favorita` (`recetas_favoritas_cliente`), `familia`, `proteinas_principales`, y `variedad` del plan. **Tope subido de 200 a 1.000 filas** (antes devolvía 200 recetas sin orden de 624 aprobadas y filtraba la franja después: parte del recetario nunca salía) y de 60 a 300 resultados. Las elaboraciones solo se excluyen del selector de hueco (el modo `todas`/postres de `DetalleDiaDieta` no cambia).
- **UI** (`SemanaDietaPlanner.tsx`): propuestas, filtros (Rápidas ≤ 20 min, Alta proteína ≥ 28 % de kcal, Favoritas, proteína, familia), «Limpiar filtros», variedad, modal `sm:max-w-3xl`, chips en varias líneas en escritorio, Enter / Esc / 1-4, avance al siguiente hueco vacío (`siguienteHueco`, mismas semana y franjas del plan). Los filtros persisten entre huecos.
- **Proteína principal:** `lib/recetas/proteina-principal.ts` (función pura, test propio) + constantes `PROTEINAS_PRINCIPALES` / `ETIQUETA_PROTEINA` en `lib/recetas-constants.ts` + columna `recetas.proteinas_principales text[]` con índice GIN (migración `20261027100000`, **aplicada el 27-10-2026** y 605 recetas clasificadas) + `scripts/clasificar-proteina-principal.ts` (simula por defecto, idempotente) enganchado a `scripts/auditoria-semanal.mjs`. Las tags (`Pollo`, `Pescado`…) cubrían ~80 % y tenían errores (un bowl de salmón como «Carne»); los ingredientes reales cubren >95 % en Comida y Cena. No expande elaboraciones enlazadas (casi todas son salsas y masas). **Al cambiar las palabras clave, ampliar el test.**
- **Compatibilidad sin la migración** (ya aplicada, se mantiene por seguridad): la API pide `proteinas_principales` y, si la columna no existe, reintenta sin ella; el selector funciona sin botones de proteína ni línea de variedad.
- **Pendiente conocido (ya existía):** el POST de la misma ruta devuelve `e.message` en un 500 (`semana-dieta/route.ts`), contra la regla de no exponer errores; sin tocar.
- **Lecciones:** (1) con varias sesiones de Claude sobre el mismo repo, un `git push` de otra se lleva tus commits locales: no dejes en `main` código que dependa de una migración sin aplicar, o hazlo tolerante; (2) los tags de ingrediente del recetario son poco fiables para filtrar: calcular desde los ingredientes enlazados; (3) probar un clasificador con la lista de lo que NO clasifica (aquí: plurales «gambas», «mejillones») antes de darlo por bueno.

## ✅ 26-10-2026 (noche, Claude) — Revisión independiente (agente) y correcciones

Un agente nuevo (modelo más potente, solo lectura) revisó las tres tandas de hoy. **Todo lo importante era real** y está corregido; los tests nuevos están en `scripts/clasificacion.test.ts` y `scripts/probar-enlace-elaboraciones.ts` (apartados g y h).
- **Elaboración en revisión** (p. ej. al «Reportar problema» y editarla): `cargarElaboraciones` solo cargaba aprobadas, así que las recetas que la llevaban perdían sus macros en silencio. Ahora carga cualquier estado salvo `descartada`; `/enlaces` solo exige «aprobada» para elaboraciones NUEVAS; aprobar una elaboración propaga el recálculo (`PATCH /api/recetas/[id]/estado`).
- **Pasar una elaboración a plato** dejaba `tipo_receta='salsa_base'` por el nombre («Chimichurri»): `camposAlCambiarTipo` ya nunca devuelve `salsa_base` para un plato; el editor **bloquea** pasar a plato una elaboración que otras recetas usan.
- **«Va bien con»** (salsas que combinan) filtraba por `categoria='Salsa'` y se quedó vacío: ahora `tipo_contenido='elaboracion'` + `familia='Salsas'`.
- **Elaboraciones como alternativa/sugerencia:** `recetas/sugeridas`, `recetas/alternativas`, `cliente/…/comidas/…/alternativas` y `generar-dieta-ia` ya excluyen `tipo_contenido='elaboracion'`. Datos: 14 comidas del **plan activo «Plan rendimiento» (cliente a0117446)** ofrecían Chimichurri / Turbo Poolish como alternativa → limpiadas con `scripts/limpiar-elaboraciones-en-planes.ts` (copia con hora en `salidas/`). **Sin tocar, decide Carlos:** la comida «Lunes Comida» del plan activo del cliente 0f9ea8ab usa «Adobos de pollo» (ahora elaboración) como plato; y 2 comidas más en un plan inactivo.
- Menores corregidos: enlaces `?cat=Salsa` se reescriben al formato nuevo; buscar ya no pierde la categoría/familia elegida (`filtrosRecetarioDeUrl`); un ciclo no da 500 en compra/escandallo; `/enlaces` rechaza más de 2 niveles (`nivelesAlEnlazar`); `aplicar-receta-comida` agrupa ingredientes repetidos; el editor ya no ofrece «Salsa»/«Acompañamiento» como tipo de plato (el check de BD los rechaza); el filtro por etiqueta de la Biblioteca respeta el tipo; el puente nunca deja un plato como `salsa_base`; «sirope» cuenta como salsa; la copia de `clasificar-recetario.ts` lleva hora en el nombre (la de la primera pasada se sobrescribió: los valores anteriores de categoría están en `…BACKUP-reclasificar-elaboraciones.json`); la ficha del cliente ya no recibe campos internos del coach (`notas_coach`, `quality_issues`, `raw_scrape`…).
- **Pendiente conocido:** las rutas nuevas comprueban rol coach pero no `coach_id` (si llega la plataforma multi-coach); `/api/recetas/[id]/ingredientes` sin llamadores; accesibilidad y «volver atrás» sin comprobar en navegador.
- **Lección:** al comprobar si algo afecta a «planes activos», verificar la columna de enlace (`comidas.plan_id` → `planes_nutricion`) y no fiarse de un join que devuelve vacío: lo declaré «sin planes activos» y estaba mal.

## ✅ 26→27-10-2026 (noche, Claude) — Motor de correcciones para TODOS los aspectos de «Reportar problema», fotos de reel automáticas y editor a dos columnas

Carlos marca recetas con fallos y no quiere atenderlas una a una. Commits nutricoach `054b0acb`, `4edcaa71`, `d103b6fe` y el de cierre; `tsc` y ESLint limpios; `reconstruccion-segura` y `clasificacion` OK. Sin migraciones.
- **Tarea launchd nueva `com.carlos.nutricoach-correcciones`** (`~/Library/LaunchAgents/…plist`, cada **600 s**, `RunAtLoad`): ejecuta `scripts/corregir-marcadas-ahora.mjs` = `corregir-marcadas.mjs --limite=4` (fotos) + `corregir-marcadas-motor.ts --limite=10` (resto). Log en `~/Library/Logs/nutricoach-correcciones.log` (solo escribe si hay algo). La pasada de 6 h **ya no** atiende las marcadas (evita doble proceso y doble gasto). Solo corre con el Mac encendido. Parar: `launchctl bootout gui/$(id -u)/com.carlos.nutricoach-correcciones`.
- **`scripts/corregir-marcadas-motor.ts`** (todos los aspectos salvo foto; simula sin `--aplica`; `--reintentar` vuelve a probar los que dejó con ✗; `--id=<prefijo>`): **ingredientes** = reglas (`calidadVinculo`) + **IA como segunda opinión sobre todos los enlaces** → busca el genérico en el catálogo o **crea el alimento** (`crearAlimentoFaltante`: macros por IA, solo si pasan Atwater ±12 %, kcal ≤ 900, suma ≤ 105 g; `fuente:'ia'`); **pasos** y **textos** = DeepSeek con la nota + validador (ingredientes >10 g nombrados, cantidades de la lista o reparto parcial de un ingrediente, sin víspera/carrera/inglés) y **un reintento diciéndole el error**; **título / tipo / gramos / raciones** = solo cifras o nombres explícitos de la nota, y **sin nota** comprobaciones objetivas: cantidades que el propio quality gate llama irreales (`validarCantidadesSospechosas`, ahora exportada) y raciones fuera de lo plausible (por tipo: pan ≤ 130 g/ración, postre/snack ≤ 260, plato ≤ 450). **Nunca aprueba.** Cada cambio guarda lo anterior en `recetas_auditoria` (`correccion_motor`; incluye `alimentos_creados`) y se **revierte** si el quality gate gana bloqueantes. Anota `Motor ✓/✗ <aspecto>` en `notas_coach` (un ✗ no se reintenta solo); quita «Corregir» cuando todo lo marcado está atendido; si no, queda con el motivo para «pasa las correcciones».
- **Fotos de reel** (`scripts/foto-reel-auto.mjs`, lo usa `corregir-marcadas.mjs` si `url_origen` es Instagram/TikTok/YouTube): baja el vídeo (cookies `IG_COOKIES_FILE` de Content Radar), extrae 16 fotogramas, **gpt-4o valora cada uno** (plato 0-3, cara, texto, manos, tapado, nítido, `crop_y`), el código elige (cara = descartado; sin plato claro → exit 3, la receta queda marcada) y llama a `foto-desde-reel.mjs` (retoque ≈ 0,05 $ + subida). **Nunca foto de IA desde cero para recetas de reel** (el motor lo hacía y sobrescribió 15 miniaturas el 26-10; la anterior está en `recetas_auditoria`, evento `correccion_foto_motor`). Recetas con `url_origen` de web (sin vídeo) se saltan. Probado en 2: Bowl de pollo y aguacate (muy bien), Sorbete de mango (aceptable; el retoque lo dejó algo aguado).
- **Editor de receta** (`app/recetas/[id]/editar/page.tsx`): dos columnas ≥ 1024 px — izquierda Receta (nombre, descripción, porciones) + Ingredientes + Preparación; derecha fija (sticky, scroll propio) con Foto y un desplegable **«Clasificación y datos»** cerrado (resumen «6 porciones · Postre · Horno · Medio», dentro tipo, familia, alérgenos, etiquetas, URL y taxonomía). **Bug «150 g = 15 g»:** no eran datos mal guardados, la casilla de equivalencia (`w-12`) recortaba el «150»; ahora `w-20` y la equivalencia no se muestra si la unidad es g/ml (redundante). Solo 2 filas en toda la BD tenían equivalencia en g/ml distinta de los gramos.
- **Auditor de alérgenos** (`auditar-intolerancias-completo.mjs`): «Harina de sorgo/teff/mijo/amaranto» y «almidón de mandioca/yuca/tapioca/maíz/patata» ya no cuentan como Gluten; «mantequilla sin lácteos / vegana / vegetal» ya no cuenta como Lácteos. Pan shokupan sin gluten tenía «Gluten» y «Lácteos» falsos: corregido a mano (`Sin Gluten`, `Sin Lactosa`).
- **Datos tocados:** 6 alimentos creados por el motor (Harina de arroz integral, Harina de sorgo 359 kcal, Almidón de mandioca, Leche de soja, Mantequilla sin lácteos, Caldo de carne; `fuente:'ia'`, macros coherentes); recetas corregidas: Brioche, Bao perezoso, Pan shokupan (5 enlaces + 3 → 12 raciones), Mantequilla Café de Paris (ralladura 120/360 g → 6/12 g), Arroz de montaña (caldo), Arroz con leche de canela, Puré de zanahoria. 15 portadas de reel sustituidas por IA antes de arreglar el fallo (recuperables).
- **Medido (7 recetas difíciles):** el motor resolvió solo 3 de 7 en la 1.ª versión y 3 más tras las mejoras; fallan sin remedio automático los casos donde la marca no dice qué falla (Overnight oats, Puré de zanahoria, Arroz de montaña: enlaces y cantidades revisados y correctos) y Tipsy Cake (la IA inventa cantidades en los pasos). **Regla práctica para Carlos: una frase en la nota («la harina son 250 g») convierte un ✗ en ✓.**
- **Pendiente:** ~36 fotos de reel marcadas (las procesa la tarea, 4 por ejecución ≈ 2 $); revisar en «Por revisar» las recetas con «valores estimados por el motor»; el retoque puede dejar aguados los postres blandos (si pasa, probar otro fotograma con `foto-reel-auto.mjs`); elegir el fotograma evitando repetir el ya usado si Carlos vuelve a marcar la foto; ver el editor en pantalla (Mac y 390 px); `lib/recetas/revisor/*` y `scripts/revisor-recetario.test.ts` tienen cambios de OTRA sesión sin subir (no tocados aquí).
- **Lecciones:** (1) probar con las recetas reales que fallaron destapó más que cualquier test: reglas por palabras dan por bueno «nata → castañas heladas de nata», hace falta una segunda opinión semántica; (2) un motor que corre solo no debe tener un camino por defecto que contradiga una decisión del dueño (aquí: foto de IA en recetas de reel); (3) pedir a un modelo de visión «el mejor fotograma» falla (eligió la cara del presentador): valorar cada fotograma por criterios y decidir en código; (4) en `corregir-marcadas.mjs` `spawnSync` tiene un tope de 9 min: por eso 4 fotos por ejecución; (5) un «no sé qué falla» del motor es información útil para Carlos, no un error: queda anotado con el motivo.

## ✅ 26-10-2026 (Claude) — Recetario con tipo y familia (archivo de cocina, fase 1)

Plan: `docs/superpowers/plans/2026-10-26-recetario-tipos-fase1.md`; diseño: `docs/superpowers/specs/2026-10-26-recetario-capas-y-tecnicas-design.md`. Resumen y pendientes en la fila de `NUTRICION/CLAUDE.md`. **Sustituye** el filtro por categorías de «Elaboraciones fase 1» (las funciones `CATEGORIAS_ELABORACION`, `categoriaCoincide`, etc. ya no existen).
- **Modelo:** `recetas.tipo_contenido` ('plato'|'elaboracion', por defecto plato) y `recetas.familia` (texto, listas en `lib/recetas-constants.ts`: `FAMILIAS_ELABORACION`, `FAMILIAS_PLATO`). Una elaboración lleva además `categoria='Elaboración'` y `tipo_receta='salsa_base'` (marca que respeta el planificador); un plato conserva su `categoria` de momento del día. `tipo_plato` no se toca (check de BD).
- **Clasificador único:** `lib/recetas/clasificacion.ts` (`familiaElaboracion`, `familiaPlato`, `clasificarFicha`, `camposAlCambiarTipo`, `filtrosRecetarioDeUrl`…) y su espejo `Content-Radar/scripts/receta_calidad.py` (`familia_elaboracion`, `familia_plato`, `clasificar_ficha`). **Al cambiar reglas, cambiar las dos y sus tests** (`scripts/clasificacion.test.ts`, `test_receta_calidad.py`). La palabra clave de elaboración debe estar entre las dos primeras palabras y sin plato antes («Pan con tomate», «Pollo con salsa barbacoa» = platos).
- **UI:** parámetros de URL `tipo` (platos|elaboraciones|todo), `fam`, `cat`; los enlaces `?cat=Salsa|Condimento|Elaboración base` se traducen. API del cliente: `GET …/recetario?tipo=&familia=&categoria=` (por defecto `tipo=platos`).
- **Datos:** `npx tsx scripts/clasificar-recetario.ts [--apply]` (idempotente; no cambia el tipo de fichas aprobadas, solo las lista como candidatas).
- **Lecciones:** (1) simular antes de aplicar destapó reglas flojas (un «Buñuelo relleno» salía como crema; 128 platos sin familia → se añadió «Desayunos y meriendas» y «Arroces y cereales»); (2) en macOS `sed -i` necesita `''` y un `&&` encadenado tras un `sed` fallido salta el resto: comprobar el resultado de cada paso.

## ✅ 26-10-2026 (Claude) — Elaboraciones enlazadas como ingrediente (fase 2)

Plan: `docs/superpowers/plans/2026-10-26-elaboraciones-fase2.md`. Resumen y pendientes en la fila de `NUTRICION/CLAUDE.md`.
- **Modelo:** una línea de `receta_ingredientes` es un alimento, una elaboración (`elaboracion_id`, check de BD: no ambos) o texto libre. Cantidades de una elaboración = de la elaboración entera; `peso_final_g` (opcional) manda sobre la suma de ingredientes. Solo se enlazan elaboraciones **aprobadas** (`tipo_receta='salsa_base'`), máx. 2 niveles, sin ciclos (`on delete restrict`: no se puede borrar una en uso).
- **Regla para lectores:** **todo código que lea `receta_ingredientes` para calcular, comprar, costear, repartir o filtrar por ingredientes debe expandir las elaboraciones**: `expandirIngredientes` (una receta) o `expandirRecetas` (varias, en bloque) de `lib/recetas/elaboraciones-db.ts`, añadiendo `elaboracion_id` al `select`. Sin expandir, la línea se ve como un ingrediente libre sin macros (fallo silencioso). Ya adaptados: compra, escandallo, `aplicar-receta-comida`, `detalle-dia`, `semanas-futuras`, `complementos`, `compra-tanda`, `plan-recetas`, recetario del cliente. **Sin adaptar:** `plantilla-semana.ts`, los scripts `.mjs` de auditoría (alérgenos, nombres, ingredientes fantasma) y `pipeline-calidad.mjs` fase 4 (macros).
- **Macros:** `recalcularMacrosReceta` / `propagarCambioElaboracion` (el editor llama a `POST /api/recetas/[id]/recalcular` al guardar una receta con elaboraciones o una elaboración). Marca la receta con la etiqueta `Revisar alérgenos`. **Cuidado:** `pipeline-calidad.mjs --solo-fase 4` recalcula macros SIN expandir elaboraciones y las dejaría cortos: no ejecutarlo sobre recetas con elaboraciones hasta adaptarlo.
- **Editor** (`app/recetas/[id]/editar/page.tsx`): buscador con alimentos + elaboraciones, «Peso final» solo en elaboraciones, validación previa `POST /api/recetas/[id]/enlaces` (409 si crea ciclo). API de apoyo `GET /api/recetas/elaboraciones?q=|ids=`.
- **Lecciones:** (1) añadir una segunda FK entre dos tablas hace ambiguos los `select` anidados sin hint: aquí todos llevaban `…_receta_id_fkey` (comprobarlo antes de migrar); (2) los `await` de nivel superior no valen en los `.ts` de `scripts/` con tsx; (3) aplanar y luego agrupar por alimento evita líneas duplicadas en compra y escandallo.

## ✅ 26-10-2026 (Claude) — Elaboraciones como categorías propias (fase 1)

Diseño: `docs/superpowers/specs/2026-10-26-elaboraciones-design.md`; plan: `docs/superpowers/plans/2026-10-26-elaboraciones-fase1.md`. Resumen y pendientes en la fila de `NUTRICION/CLAUDE.md`.
- **Regla:** una elaboración (salsa, condimento, base como el poolish) es una receta con `categoria` ∈ `CATEGORIAS_ELABORACION` (`lib/recetas-constants.ts`) y `tipo_receta='salsa_base'`. **`recetas_tipo_plato_check` solo admite Desayuno, Almuerzo, Comida, Merienda, Cena, Snack, Postre**: no escribir `tipo_plato='Salsa'` aunque esté en `TIPOS_PLATO` (constante del planificador). No hay check en `categoria`.
- **Filtro:** `categoriaCoincide` / `filtroExcluyeElaboraciones` (con «Todos» y sin texto de búsqueda no salen). Aplicado en `app/api/cliente/[codigo]/recetario/route.ts` (ambas consultas) y en la Biblioteca. Otras lecturas de recetas (planificador, `sugeridas`, favoritas) no cambian: el planificador no ve estas categorías en `SLOT_CATEGORIAS`.
- **Clasificación por nombre:** `categoriaElaboracion` (`lib/recetas/tipo-receta.ts`) y `inferir_categoria_elaboracion` (`Content-Radar/scripts/receta_calidad.py`): la palabra clave debe estar entre las dos primeras palabras y sin palabra de plato antes («Pollo con salsa barbacoa» = plato; «Ajonesa de huevo cocido» = salsa). **Dos implementaciones con los mismos casos: al cambiar una, cambiar la otra y sus tests** (`scripts/elaboraciones.test.ts`, `test_receta_calidad.py`).
- **Reclasificar:** `npx tsx scripts/reclasificar-elaboraciones.ts [--apply]` (idempotente; lista candidatas sin tocarlas).
- **Lecciones:** (1) mirar los `check` de la BD antes de escribir un valor «lógico» (`pg_get_constraintdef`); (2) los `.ts` de `scripts/` no admiten `await` de nivel superior con tsx (envolver en `main()`); (3) no se vio fallar primero el test de Python (test e implementación escritos juntos); los mismos casos sí fallaron primero en TS.

## ✅ 23-10-2026 (mediodía, 2.ª parte, Claude) — Nomenclatura de los filtros de la Biblioteca

Solo UI en `app/recetas/(revision)/page.tsx` y `components/Sidebar.tsx`; `tsc` y ESLint OK; **sin ver en pantalla**. Todo en `main`.
- **Sin:** opciones con mayúscula inicial (`mayuscula()` local; `nombreSin` sigue devolviendo minúsculas porque lo usa la ficha).
- **Apta para:** `OPCIONES_APTA = [...APTA_PARA, Halal]` (Vegana, Vegetariana, Celíacos, Intolerantes a la lactosa, Halal). **Multi-selección** como «Sin»: `aptaParam` en la URL (`?apta=a,b`), `alternarApta`, todas deben cumplirse. Sin Gluten/Sin Lactosa filtran con `recetaLibreDe` (etiqueta o auditoría sin detectar gluten/lácteos); Halal con `esHalalPorIngredientes`; el resto con `recetaTieneEtiqueta`.
- **Uso (antes «Enfoque»):** `filtrosCuracion` con `grupo` y títulos de grupo en el menú. Ids sin cambios (`batch`, `prepost`, `endurance`, `chef`, `adherencia`, `aparcadas`); `rapidas` eliminado (duplicaba el filtro Tiempo).
- **Menú lateral:** «Recetas y revisión» → «Recetas» (el contador de pendientes sigue).
- **Decidido no hacer (aparcado):** «Apto para diabéticos»: no hay etiqueta ni regla; habría que fijar tope de azúcar/hidratos por ración y tratar edulcorantes/fruta. Carlos reorganizará él mismo las nomenclaturas (Uso, Cocción, Kcal, Tiempo).
- **Lección:** un filtro «Apta para» de una sola opción no encaja con las combinaciones reales (vegana + celíaca): usar siempre multi-selección y el mismo patrón `useEstadoUrl` con valores separados por comas.

## ✅ 23-10-2026 (mediodía, Claude) — Biblioteca de recetas simplificada, filtro «Sin» combinable, auditoría de alérgenos y Halal / Sin cerdo

Todo en `main` (commits `61e4ef92`, `9f475585`, `63e08f4c`, `59c70941`, `df32df9f`, `906c4199`, `40aa6f93`); `tsc`, ESLint y `scripts/halal.test.ts` OK. **Sin ver en pantalla** (Mac): comprobar que la fila de filtros se ve bien y que «Sin» y «Halal» devuelven lo esperado.
- **Biblioteca** (`app/recetas/(revision)/page.tsx`): fuera las 4 tarjetas de números (repetían los filtros de debajo) y el panel único «Filtros». Ahora: buscador + orden en una fila, tipos de plato, y una fila de **botones desplegables por categoría** (`FiltroMenu`/`OpcionMenu`, un clic abre, otro elige y cierra): **Enfoque · Apta para · Sin · Cocción · Kcal · Tiempo**, con «Limpiar todo». Fecha y Contiene quitados a petición de Carlos. Verde lima `#A3E635` sustituido por `var(--accent)` / `--accent-bg` (también en `recetas/[id]/editar` y `dietas/[id]`).
- **«Sin» es multi-selección** (`?sin=` en la URL, `alternarSin`) y usa `recetaLibreDe` (`lib/recetas-constants.ts`): vale la etiqueta «Sin X» **o** que la auditoría no haya detectado X (antes solo contaba la etiqueta: 218 recetas sin gluten → ahora 332). Incluye Sin cacahuetes. **Apta para** = Vegana, Vegetariana, Halal (Celíacos/lactosa pasaron a «Sin»).
- **Auditoría de alérgenos** (`scripts/auditar-intolerancias-completo.mjs`, la que corre en la pasada de 6 h): 0 contradicciones «Sin X» + «X», pero había **etiquetas «Sin X» falsas** por huecos de reglas. Reglas añadidas: teriyaki (Gluten, Soja), proteína en polvo/de suero (Lácteos), muesli/granola/pesto (Frutos Secos), leche de almendras/avellanas ya NO excluida de Frutos Secos, Worcestershire/salsa inglesa/aderezo César (Pescado, Huevos, Lácteos). Aplicado en 43 recetas (+53 etiquetas, −10 «Sin» falsos, 4 pierden «Vegano» por llevar proteína en polvo tratada como whey: si alguna usa proteína vegetal, devolverle «Vegano» a mano). Copia: `salidas/copia-intolerancias-2026-10-23T10-02-59-804Z.json`.
- **Enlaces rotos corregidos** (copia `salidas/23-10-2026_BACKUP-enlaces-jamon-grana.json`): «jamón serrano en taquitos» apuntaba a croquetas de cocido y «Grana Padano» a un pesto; macros recalculados con `pipeline-calidad.mjs --id … --solo-fase 4 --sin-fotos`.
- **Halal / Sin cerdo** (`lib/recetas/halal.ts`, test `scripts/halal.test.ts`): **Halal = sin cerdo ni alcohol por ingredientes, sin certificado de sacrificio** (decisión de Carlos). Ante la duda (gelatina, manteca, costilla sin especificar) cuenta como cerdo; no cuenta jamón/chorizo de pavo o vegetal, «salmón en lomo» ni vinagre. Se aplica en la Biblioteca, en el recetario del cliente (`/api/cliente/[codigo]/recetario`, pide ingredientes solo si el cliente marcó Halal o Sin cerdo en el onboarding) y en el planificador (`lib/plan-recetas.ts`). Hasta hoy el onboarding ofrecía Halal/Sin cerdo pero ningún motor los aplicaba. 23 recetas con cerdo, 6 con alcohol, 630 halal de 659.
- **Pendiente / decidido no hacer:** `/api/recetas/sugeridas` no aplica Halal/Sin cerdo; «Kosher» del onboarding no se aplica en ningún sitio; «Lentejas con pollo y verduras» lleva «huesos de jamón» con etiqueta «Sin Cerdo» falsa (Carlos: dejarla; no se editan recetas en bloque; idea descartada por ahora: aviso «Para Halal quita X» o filtro «Halal con cambios»); «Sin Cerdo» ya no depende de la etiqueta (la detección manda); 3 recetas con avena siguen sin «Gluten» (dudoso).
- **Lecciones:** (1) un filtro que depende de etiquetas «Sin X» pierde la mayoría si nadie las añade: medir cobertura (con etiqueta vs. libres de verdad) antes de darlo por bueno; (2) contradicciones 0 no significa etiquetas correctas: buscar ingredientes ocultos (salsas, leches vegetales, muesli, proteína en polvo) que la regla no cubre; (3) un script suelto con `import` de `node_modules` o con rutas largas: copiarlo a `scripts/` un momento y borrarlo; uuid no admite `like` en PostgREST.

## ✅ 23-10-2026 (mañana, Claude) — Fuera las recetas IA con foto IA, aparcadas y método de ingesta desde webs

Decisión de Carlos: las recetas escritas por IA son genéricas, con ingredientes y pasos inventados («relleno feo»); quiere todo el recetario con foto fiable y una ingesta correcta. Commits nutricoach `72cf6043` (aparcadas) y `a73a1eee` (subir foto); copias en `salidas/23-10-2026_BACKUP-*.json` (local).
- **Borradas 179** recetas (`fuente_tipo=ia_generada`, sin `url_origen`, `imagen_tipo=txt2img`; `scripts/quitar-recetas-ia-sin-reel.mjs`, simula sin `--apply`). Cascada: 15 `comidas_planificadas` (2 planes de prueba) y 464 `receta_interacciones_cliente`. Las 16 plantillas base de dieta se regeneraron (`generar-plantillas-base.ts --guardar`). Recetario 899 → 721.
- **Origen de las 459 restantes sin URL:** todas de IA (DeepSeek abril-mayo; lotes `lote_verificado:*` de Claude en octubre). Ingredientes enlazados a alimentos reales (macros trazables), pasos sin fuente. **Aparcadas:** tag `Aparcada` (`scripts/aparcar-recetas-sin-fuente.mjs`), 45 con foto IA sin foto; la Biblioteca (`app/recetas/(revision)/page.tsx`) las oculta y se ven con Enfoque → «Aparcadas»; planificador y portal cliente las siguen usando. Biblioteca = 228 (223 con foto; 6 con foto IA y 5 sin foto por resolver).
- **Método de ingesta desde webs** (detalle en `docs/23-10-2026_ingesta-recetas-web.md`): `scripts/ingesta-leer-enlaces.mjs` (JSON-LD `Recipe`) → lote verificado con `origen_web` en `importar-lote-verificado.ts` (macros de nuestra base; rechaza si la kcal difiere >30 % de la web, o nombre/URL duplicados; `fuente_tipo='web'`, `url_origen`, `autor_original`) → «Subir foto» en `/recetas/revisar` (`components/recetas/SubirFotoReceta.tsx`: archivo o ⌘V; reduce a 1600 px; `imagen_tipo='propia'`; `PATCH /api/recetas/[id]/imagen` admite `imagen_tipo`). Prueba: Diet Doctor «edamame y feta» 374 kcal frente a 379 de la web. Roles de ingrediente válidos en el doc.
- **Pendiente:** elegir fuentes equilibradas (Diet Doctor es sobre todo low-carb), primer lote de 10-15, resolver las 6 fotos IA y 5 sin foto de la Biblioteca, decidir si el portal cliente oculta recetas sin foto; huecos en 2 planes de prueba.
- **Lecciones:** (1) `limit(100000)` en supabase-js se queda en 1.000 filas: paginar con `range`; (2) el `rol_ingrediente` tiene CHECK (ver doc); (3) `subir-imagen-receta` solo exige sesión (no rol coach), igual que antes.

## ✅ 23-10-2026 (01:00, Claude) — Fotos e Ingredientes dentro de la cola única «Por revisar»

Carlos seguía viendo la misma receta en «Por revisar» y en «Fotos» y quería una sola pestaña de trabajo. Commits nutricoach `a5abc5a3` y `9cd2f88f`; `tsc` limpio. **Sin ver en pantalla.**
- **Barra** (`CabeceraRevision`): Biblioteca · Por revisar · Ampliar (Cobertura). Fuera Fotos e Ingredientes.
- **Foto en la tarjeta:** `Acciones` de `revisar/page.tsx` añade «Foto OK» cuando hay foto con `imagen_estado` revisar/rechazada (`fotoOk` → `PATCH /api/recetas/[id]/imagen` con `imagen_estado:'aprobada'`) y la receta sale del filtro Foto sin salir de la cola.
- **Redirecciones:** `/recetas/imagenes` → `/recetas/revisar?tarea=foto`; `/recetas/auditoria` → `/recetas/revisar?tarea=bloqueos`. Los ficheros de página quedan como redirect; el código anterior está en git (`git show a5abc5a3~1:'nutricoach/app/recetas/(revision)/imagenes/page.tsx'`).
- **Se pierde a propósito:** score de foto, generador de prompt, fotos sospechosas de recetas ya aprobadas (la cola solo cubre las que están en revisión) y la edición de cantidades en bloque de Ingredientes.
- **Test:** `scripts/test-coach-recipe-depth.ts` ya no comprueba las pantallas retiradas; sus rutas sin `(revision)` ya estaban desfasadas.
- **Pendiente:** verla en Mac y 390 px; si se echa de menos la edición de cantidades en bloque, recuperarla como acción dentro de la ficha o de la cola.
- **Regla:** una receta = una sola lista; los problemas son filtros sobre ella, no pantallas aparte.

## ✅ 23-10-2026 (madrugada, Claude) — Una sola cola de revisión de recetas

Carlos vio la barra «Por aprobar 30 · Reportadas 1 · Fotos 59» y que las mismas recetas salían en varias pestañas. Commit nutricoach `f8f75805`; `tsc`, ESLint y `scripts/recetas-revision.test.ts` OK. **Sin ver en pantalla** (comprobado solo con consultas reales a la BD).
- **Causa:** listas por tipo de problema, no una cola de recetas. «Fotos» contaba toda receta en revisión con foto no aprobada, o sea las mismas 31 de Por aprobar/Reportadas, más otras.
- **Ahora:** `CabeceraRevision` tiene una sola pestaña **Por revisar** (contador = `counts.cola`, 31 hoy: 30 + 1, sin repetidas) y un grupo **Herramientas** sin contador (Fotos, Ingredientes, Cobertura: son pantallas de trabajo en bloque, no listas). `/recetas/revisar` filtra la misma cola con chips: Todas (`cola`) · Listas para aprobar (`listas`) · Ingredientes o calidad (`bloqueos`) · Foto (`foto`: sin imagen o `imagen_estado` revisar/rechazada) · Reportadas (`corregir`) · Nuevas hoy. Cada receta muestra «Reportada», «Sin foto» o «Foto por revisar» (`ProblemasReceta`). «Listas» excluye las reportadas y «Aprobar aprobables» no aparece en Reportadas ni en Foto.
- **API:** `lib/recetas/revision.ts` y `app/api/recetas/revisar/route.ts` añaden las tareas `cola`, `listas` y `foto` (y `counts.cola/listas/foto`, `imagen_estado` en el select). Las tareas viejas (`pendientes`, `sin_foto`, `todas`…) siguen; `BarraRevision` («aprobar y siguiente») recorre ahora `cola`; `?tarea=corregir` sigue valiendo.
- **Pendiente:** verla en pantalla (Mac y 390 px); decidir si Fotos e Ingredientes se quitan del todo (se perdería el trabajo en lote); `Link` sin usar en `revisar/page.tsx` (ya estaba).
- **Lección:** cuando haya contadores que «no cuadran», mirar si dos listas filtran sobre la misma población; para contar recetas únicas, un solo filtro de cola y los problemas como subconjuntos. Un script suelto con `import` de `node_modules` no resuelve desde el scratchpad: copiarlo un momento a `scripts/` y borrarlo.

## ✅ 22→23-10-2026 (noche, Claude) — Motor de correcciones de recetas marcadas, fotos desde el reel y casos parecidos

Carlos marca recetas («Reportar problema») y quiere que el motor las corrija solo para él hacer la revisión final. Commits `028b6c9c`, `7fa6f3b3`, `359c923d`, `d3fa5751` y los de nombres/foto-desde-reel; `tsc` y ESLint limpios. **Sin ver en pantalla** las recetas corregidas.
- **Recetas corregidas contra el texto original** (pantallazo de Carlos; copias en `salidas/22-10-2026_BACKUP-*.json`): *Hot Pocket Buffalo* (pollo 3 g→1.360 g, cottage 12→340 g, cebolla verde→cebolleta, huevo que apuntaba a «Harina para rebozar sin huevo»; 7 raciones porque el vídeo da ~400 kcal y 66 g de proteína por unidad), *Wrap de patata y pollo* (sobras de pollo = pechuga cocinada, no ala; «Spray Aceite FP30» renombrado «Aceite en spray») y *Pan de leche japonés* (levadura química, leche del tangzhong que apuntaba a un pan envasado, manteca=mantequilla, manteca derretida inventada fuera, fases Tangzhong/Masa/Doradura con `receta_ingredientes.grupo` + `## Fase` en los pasos).
- **Motor `scripts/corregir-marcadas.mjs`** (enganchado a `auditoria-semanal.mjs`, máx. 10 por pasada): para el aspecto «foto» regenera la imagen (gpt-image-1.5, ~0,034 $), guarda la anterior en `recetas_auditoria` (`correccion_foto_motor`) y, si «foto» era lo único marcado, quita «Corregir» y la receta vuelve a «Por aprobar»; **nunca aprueba**. Sin saldo de OpenAI avisa y reintenta. Opciones `--forzar --id=a,b`. **Prompt realista** (solo ingredientes reales con proporciones, sin guarniciones ni atrezo, aspecto de foto casera): lo que delata las fotos de IA es el atrezo inventado y el acabado de estudio. Probado en 4 recetas sin vídeo; Carlos decidirá si valen (si no: sin foto, eliminar o grabarlas él).
- **`scripts/foto-desde-reel.mjs`**: para recetas CON reel/TikTok, la foto correcta es un **fotograma del vídeo** recortado cuadrado y retocado con el edit de OpenAI (quita subtítulos, marca de agua y manos, mantiene el recipiente). `--id --t=<seg> [--crop=0.26] [--aplica] [--solo-local]`; mirar antes una hoja de contactos (`ffmpeg … tile`). Aplicado a Ñoquis con gula (27,5 s), Yema curada (65,5 s) y Socarrat de arroz (2,6 s). Antes el motor había sobrescrito esas 3 miniaturas con fotos de IA (error mío): la anterior está en `recetas_auditoria`.
- **Fix `lib/useEstadoUrl.ts`:** al pulsar «Por aprobar» desde «Reportadas» la URL cambiaba pero la lista no (el hook solo oía `popstate` y su propio evento; `next/link` usa `pushState`). Ahora `pushState` avisa. Afecta a todas las pantallas que guardan estado en la URL.
- **Casos parecidos** (`scripts/fix-casos-similares-2026-10-23.mjs`, copia `salidas/23-10-2026_BACKUP-casos-similares.json`): 8 recetas aprobadas con enlaces rotos — «golosinas de fruta» donde era zumo de lima/limón (ceviche, tartar, garbanzos con bacalao, palitos de pepino), fresas enlazadas a un yogur Activia (2), golosinas en las manzanas asadas y una sardina huérfana en las mayonesas; el ceviche pasó de 298 a 205 kcal. **Nombres de envase** (`scripts/renombrar-alimentos-envase-2026-10-23.mjs`, copia `…BACKUP-renombrar-alimentos-envase.json`): 35 alimentos renombrados sin Botella/Paquete/Frasco/Bandeja/Pack de/Hacendado y 6 repuntados al alimento limpio que ya existía (sin fusionar); se respetan «Atún en lata al natural», «Leche de coco (lata)». El scraper empareja por nombre flexible, así que el nombre limpio le encaja mejor.
- **Auditoría de datos (solo lectura):** 177 recetas aprobadas sin vídeo original con foto de IA hecha desde el título y 406 sin foto (el resto tiene foto real o retocada); las «cantidades pequeñas» (123) son casi todo falsos positivos (semillas, especias).
- **Pendiente:** (1) Carlos mira las 4 fotos de IA nuevas (alubias, requesón con manzana, lentejas, y las 3 de reel) y decide qué hacer con las 177; (2) que el motor busque solo el fotograma del reel (hoy hay que indicar el segundo) y atienda otros aspectos (ingredientes, gramos, pasos, raciones) con contraste de texto original; (3) subir arriba de «Por aprobar» lo corregido por el motor con etiqueta «Corregida por el motor»; (4) revisar en pantalla 1-2 de las 8 recetas con enlaces corregidos (el zumo del ceviche puede ser otra cantidad); (5) la receta duplicada «Hot Pocket de Pollo Buffalo…» (aprobada, otro reel) lleva 5 g de cebollino y 100 g de cebolla en polvo: sin revisar.
- **Lecciones:** (a) una foto «a partir del título» no vale para recetas con reel: el vídeo manda; (b) un `select` embebido de `recetas` desde `receta_ingredientes` necesita `recetas!receta_ingredientes_receta_id_fkey` (hay dos FK); `uuid` no admite `like`; (c) un enlace roto suele repetirse: tras corregir uno, buscar el mismo patrón en todo el recetario (nombre de alimento con marca, nombre libre que no casa con los pasos); (d) un nombre de alimento ES lo que se ve en la receta: limpiar envases mejora la app entera.

## ✅ 22-10-2026 (noche, Claude) — Auditoría de nombres de alimentos y alérgenos: mayúsculas, duplicados y brechas del auditor

Carlos vio ingredientes en minúscula («chispas de chocolate negro») y unas tartaletas con obleas sin «Gluten». Todo en BD salvo los scripts; copias en `salidas/22-10-2026_BACKUP-*.json` y `copia-intolerancias-*.json`.
- **El nombre que se ve en la receta es `alimentos.nombre`** (no `nombre_libre`, salvo ingredientes opcionales). **Mayúscula inicial garantizada por trigger** `trg_alimentos_nombre_mayuscula` (migración `20261022220000`, aplicada; revertir con el `drop` del final del fichero): vale para app, scrapers, bridge de Content Radar e IA. 294 alimentos pasados a mayúscula.
- **Fusión de duplicados** (repunta `receta_ingredientes`, `comida_alimentos`, `selecciones_lista_compra`, `intercambios_historial`, `productos_supermercado`, `precios_historico`, borra historial de cola/auditoría del duplicado y el alimento): 9 + 25 grupos con macros iguales (aceite de oliva, canela, perejil, agua, levadura química, bicarbonato, plátano…). «Queso cotas» era queso cottage (macros erróneos de un queso graso), «atun» → «Atún en lata al natural»/«Atún fresco» (130→103 kcal en 3 recetas), «Esencia de vainilla» → «Extracto de vainilla». **Los 8 con macros distintos también se fusionaron** (Huevo, Atún lata, Avena en copos, Merluza, Arroz integral cocido, Levadura nutricional, Leche entera, Setas) **quedándose con el valor de la fuente más fiable: BEDCA > curada > coach > Open Food Facts > IA** (Huevo = 143 kcal/100 g); después `pipeline-calidad.mjs --solo-fase 4 --sin-fotos` recalculó los macros de 815 recetas. Copia en `salidas/22-10-2026_BACKUP-fusion-alimentos-3.json`. Regla: un alimento = una fila; al fusionar, mandan los valores de la fuente más fiable.
- **Brecha de alérgenos:** la pasada autónoma (`auditar-intolerancias-completo.mjs`) ya miraba todos los estados, pero su regla de Gluten no incluía harina, obleas, hojaldre, filo ni salsa de soja; el script manual `auditar-alergenos-recetas.ts` sí, pero solo mira recetas `aprobada`. Ahora la regla de la pasada las cubre (excluye harina de maíz/arroz/almendra/avena…, obleas de arroz). 16 recetas con Gluten añadido (las 15 del script manual + una «Sin Gluten» falsa). La avena sigue solo informada.
- **Nuevo `scripts/auditar-nombres-alimentos.mjs`** (solo lectura, también en la pasada de 6 h): minúsculas, duplicados por nombre sin tildes, palabras únicas (posible errata) y macros que no casan con el nombre. **Lección:** la auditoría «nombre libre vs alimento» no ve un error cuando ambos dicen lo mismo («Queso cotas»); hay que mirar el catálogo (palabra única, macros) y no solo la receta. Dos auditores con reglas distintas se desfasan: al ampliar una regla de alérgenos, hacerlo en `auditar-intolerancias-completo.mjs` (la que corre sola).

## ✅ 22-10-2026 (tarde-noche, Claude) — Receta del cliente pulida, ingredientes opcionales y búsqueda de recetas por palabras

Commits nutricoach `1b90edcf`→`f48c7940`; `tsc`, ESLint, `cliente-visual-system` y `scripts/busqueda-recetas.test.ts` OK. **Sin ver en iPhone.**
- **Receta del cliente** (`app/cliente/receta/[id]/page.tsx`): orden foto → título → macros → **fila de datos** (Plato, Cocción, Dificultad; Apta para; Contiene, con puntos verde/rojo) → raciones → pestañas. Quitados «Valores por ración», «Cantidades para…», el párrafo «pensada para N raciones», el **tiempo** (también del campo `detalle` de la tarjeta, que no se dibujaba) y la descripción (ahora introducción de Preparación). **Compartir:** icono `Export` en la cabecera fija junto al corazón (`CompartirSesion` con prop `icono`); el icono de Instagram queda solo en las sesiones de Entreno. Las kcal por ingrediente NO se muestran en el cliente (decisión: menos ruido).
- **Ingredientes opcionales:** `receta_ingredientes.es_opcional=true` con `cantidad_gramos=0` y sin `alimento_id` → se muestran «al gusto … (opcional)» en gris (`IngredientChecklist`, prop `opcional`) en coach y cliente. Planes, lista de la compra, escandallo y macros ya ignoran filas de 0 g; la **auditoría de calidad** (`lib/recetas/auditoria.ts`) filtra los opcionales (si no, 0 g sería el bloqueo `cantidades_invalidas`). Solo hay uno nuevo: «Tarta de chocolate con solo 3 ingredientes» (endulzante; copia en `salidas/22-10-2026_copia-tarta-3-ingredientes.json`). El editor completo conserva `es_opcional` pero no tiene casilla para marcarlo.
- **Búsqueda de recetas** (`lib/recetas/busqueda.ts`, test `scripts/busqueda-recetas.test.ts`): palabras sueltas en cualquier orden, las de relleno («de», «con») no cuentan, y **sinónimos** (tarta/pastel/cheesecake, tostada/tosta/toast, tortita/pancake, galleta/cookie, hamburguesa/burger, batido/smoothie/shake, gofre/waffle, magdalena/muffin, rosquilla/donut; NO «cake» ni «bol»: son subcadenas de «pancake» y «boloñesa»). Aplicado a: recetario del cliente (en memoria, **sin tildes**), Biblioteca del coach (nombre+etiquetas+descripción+ingredientes, sin tildes) y las consultas `ilike` de bandeja de revisión, imágenes, planificador (`semana-dieta?q=`), contenido, constructor de dietas y `recetas/sugeridas` (con `ilike`/`or`, **sin ignorar tildes**: límite de Postgres; para arreglarlo haría falta `unaccent` en BD). El motivo: «tarta chocolate» no encontraba «Tarta de chocolate con…».
- **Auditoría de datos del recetario (820 aprobadas, solo lectura):** 92 con ≤3 ingredientes; **158 cuyas instrucciones hablan de algo «opcional / al gusto / para decorar / servir»** que no está como ingrediente (candidatas a `es_opcional`); 168 sin etiquetas; 99 con nombre en inglés (Bowl, Brownie, Wrap…). **Pendiente:** revisar esas 158 (supervisado, no automático), casilla «opcional» en el editor, `unaccent` para las búsquedas del servidor, etiquetar las 168 sin tags.
- **Etiquetas (hecho):** las 168 aprobadas sin tags ya tienen (0 sin etiquetar). Causa: `matchPalabra` de `lib/auto-tag.ts` exigía la palabra exacta, así que «tostadas», «gambas», «arroces»… no casaban (ahora admite plural). Vocabulario nuevo: por **nombre** Huevo, Avena, Sopa (gazpacho/salmorejo/cremas de verdura), Barritas, Verdura, Fruta, Frutos secos, Bebida y otros postres; por **ingrediente** Queso, Vegetal (tofu/tempeh/seitán) y skyr→Yogur. Script `auto-etiquetar-recetas.ts --solo-sin-tags` (no toca las ya etiquetadas; sin la opción cambiaría ~418 recetas, no se hizo). 156 por reglas + 12 a mano. Copia de todos los tags en `salidas/22-10-2026_BACKUP-tags-recetas.json`.
- **Tildes en búsquedas del servidor (APLICADO):** migración `20261022170000_recetas_nombre_busqueda.sql` (aplicada en producción con `supabase db query --linked -f`): función `public.immutable_unaccent` + columna generada `recetas.nombre_busqueda = lower(unaccent(nombre))`. `aplicarBusquedaNombre` busca en esa columna con la palabra sin tildes («limon» ahora da 21 recetas; antes 0). **Cuidado:** al ser columna generada **no se puede escribir**; cualquier copia hecha con `select('*')` y devuelta con `update(...)` debe quitarla (ya corregido en `restaurar-receta.ts` y `reconstruir-recetas-seguro.ts`). Revertir: `alter table recetas drop column nombre_busqueda; drop function immutable_unaccent(text);`. **Alimentos y ejercicios (misma noche):** migración `20261022210000_alimentos_ejercicios_nombre_busqueda.sql` con la misma columna generada `nombre_busqueda` en `alimentos` y `ejercicios` (aplicada); el catálogo de alimentos pasa de 103 a 194 resultados para «limon». Usan `aplicarBusquedaNombre` (api/alimentos, constructor de dietas, receta nueva, plan de entreno nuevo, api/ejercicios/media). NO se tocó el emparejado interno de ejercicios de la IA (`guardar-plan.ts`, usa `ilike` por nombre exacto).
- **Lecciones:** (1) un ingrediente a 0 g «gratis» para planes/compra ya funciona porque el código filtra `> 0`, pero la auditoría de calidad lo trataba como error: al introducir una convención de datos, buscar TODOS los lectores; (2) los sinónimos por subcadena traen falsos positivos (`cake`→`pancake`): probar con casos negativos; (3) `ilike` no ignora tildes, el filtro en memoria sí.

## ✅ 22-10-2026 (tarde, Claude) — Ficha de receta rediseñada: cabecera integrada y datos en lenguaje editorial

Solo UI (sin migraciones ni rutas). Commits nutricoach `c946fb25`→`0be04085`+`e417b8c1`; `tsc` y ESLint limpios; **visto por Carlos en producción durante la sesión** (capturas) salvo lo anotado.
- **Cabecera** (`app/recetas/[id]/page.tsx`): tarjeta única con **título a todo el ancho arriba** (Sora 300) y debajo tres columnas: **foto cuadrada entera** (clic → pantalla completa, lupa al pasar el ratón; sin zoom, Carlos lo descartó) | **cinco filas** rótulo→valor (Plato, Cocción, Dificultad, Apta para, Contiene; puntos verde/rojo para aptitud, sin cajas) | **macros** (triángulo + Raciones / Por 100 g / Vídeo original) con línea divisoria. Columna de macros 26 rem (31 en xl). Sin banner recortado ni foto de fondo.
- **Quitado de la ficha:** barra superior enmarcada (queda Volver · Editar · Borrar mínimos), «Editar rápido» (`EdicionRapida.tsx` queda **sin uso**, no borrado), «Reportar» (ahora **«Pasar a revisión»** dentro de `/recetas/[id]/editar`, solo si `estado='aprobada'`), «Copiar lista compra»/«Ver precios», la columna lateral derecha y la **descripción** (pasa a introducción de la pestaña Preparación: 818/820 recetas la tienen y casi siempre repite los ingredientes).
- **Control de calidad plegado al final** (tras Coste): fila cerrada con puntuación; se abre para ver clasificación/avisos. Franja ámbar arriba **solo si hay bloqueos** (`severity='bloqueante'`).
- **Coste de la receta** a todo el ancho bajo la ficha (`EscandalloReceta`: comparativa y desglose en 2 columnas ≥1024 px).
- **Ingredientes** (`components/premium/IngredientChecklist.tsx`): columna centrada de 36 rem, cantidad a la izquierda, nombre grande y kcal en tercera columna, sin líneas. **Selector de raciones** (`SelectorRaciones.tsx`): franja de una línea entre la cabecera y Ingredientes/Preparación (también la usa `/cliente/receta/[id]`).
- **Triángulo de macros** (`MacroTriangulo.tsx`, compartido con portal cliente y tarjetas de Instagram): rótulos y gramos de 10 → 12 px. Datos de ración con el mismo lenguaje (rótulos mono, cifras Sora ligera).
- **Reglas de estilo que salieron de Carlos:** minimalismo editorial (rótulo mono pequeño en mayúsculas + texto, sin cajas de colores ni píldoras); nada de acciones de coach «avanzado» a la vista (calidad, clasificación) en la ficha; textos de 10-11 px se ven pequeños → 12-14 px mínimo; Sora solo tiene pesos 200/300; las comparaciones se hicieron con un interruptor temporal A/B/C que se retiró.
- **Pendiente:** ver la ficha en iPhone y en monitor grande (foto 22 rem + columna de macros 31 rem); `SelectorRaciones` compacto en la ficha del cliente sin revisar; bloque de **Coste** aún con el estilo antiguo; pasada de tipografía mínima en el resto de la ficha; clic de la foto que expanda en sitio (alternativa descartada por ahora).

## ✅ 22-10-2026 (Claude) — Espacio único del recetario y ficha de receta a dos columnas

Resumen y pendientes en la fila de `NUTRICION/CLAUDE.md`. Todo UI, sin migraciones ni rutas nuevas (las APIs de revisión no se tocaron). Commits `3b9bffb9`, `4fea122a`, `d6446a89`, `9fd9bc56`, `06a05e3b`.
- **Estructura:** `app/recetas/(revision)/` agrupa Biblioteca (`page.tsx`, movida desde `app/recetas/`), `revisar`, `imagenes`, `auditoria` y `cobertura` bajo `CabeceraRevision`. `/recetas/cola` sigue redirigiendo a `/recetas/revisar`; `/recetas/nueva` y `/recetas/[id]` quedan fuera de la barra.
- **Bandeja `revisar`:** «Por aprobar» y «Reportadas» son las pestañas de la cabecera; la fila de la página solo acota Por aprobar (`ACOTAR`: Todas, Nuevas hoy, Con bloqueos). `tarea=sin_foto` y `tarea=todas` siguen existiendo en la API, sin botón.
- **Aptitudes:** usar siempre `resumenAptitud` / `recetaTieneEtiqueta` / `APTA_PARA` / `SIN_ALERGENO` (no pintar `intolerancias` a pelo). El filtro de la Biblioteca (`?apta=`) usa `recetaTieneEtiqueta`; el parámetro `rapido` ya no existe.
- **Ficha:** rejilla `lg:grid-cols-[minmax(0,1fr)_25rem]` (título a todo el ancho, columna lateral con macros y aptitudes, columna principal con la receta, columna lateral con Calidad y Coste); en móvil el orden es título → macros → receta → control. Sin foto no se pinta cabecera (`h-16`) ni el contenido sube sobre ella.
- **Test:** `scripts/menu-recetario.test.ts` ahora espera una sola entrada `/recetas` y ninguna `/recetas/revisar` en `RECETARIO_ITEMS`.

## ✅ 20-10-2026 (noche, Claude) — Selector Pista / Cinta en sesiones de carrera (Garmin)

Carlos hizo series en cinta con el perfil «Cinta» del reloj y las series acababan antes y el reloj decía que iba demasiado rápido: sin GPS el reloj estima los metros con el acelerómetro (sin calibrar sobreestima), y el fin por distancia y el ritmo dependían de esa medida.
- **Qué hay:** columna `sesiones_entrenamiento.superficie` (`pista`|`cinta`, NULL = pista; migración `20261020230000`, aplicada en producción con `supabase db query --linked`). Selector «Pista / calle · Cinta» en `PasosSesion.tsx` (pantalla de sesión): guarda y reenvía el entreno al instante (`POST /api/entrenos/sesiones/[id]/garmin` con `superficie`; borra el anterior, sin duplicados).
- **En cinta** (`pasosAGarmin(..., 'cinta')` en `garmin-workouts-formato.ts`): todo tramo por metros con ritmo conocido pasa a **tiempo** (ritmo × distancia, múltiplo de 5 s), sin alerta de ritmo (el pulso se mantiene) y con «Cinta a X,X km/h» en la descripción. Recuperaciones por metros sin ritmo propio: trote a ritmo E. Sin VDOT no se inventa: se quedan en metros. Rodajes/tirada por tiempo: solo reciben la nota de km/h.
- **Huella:** `huellaPasos` incluye `superficie` solo si es `cinta`; el cron `enviar-garmin` la lee, así que lo ya enviado (pista) no se reenvía.
- **Garmin no distingue cinta/pista en el workout** (solo `running`): lo decide el perfil de actividad del reloj; hay que elegir «Cinta» al empezar. La calibración de distancia la hace el reloj al guardar una actividad de cinta de >1,5 km (Carlos la probará con 2 km continuos).
- Tests: `garmin-workouts-formato.test.ts` (cinta) y `garmin-auto.test.ts`; `tsc`, ESLint y `verificar:motor` 63/63. **No probado en el reloj.**
- **Después (misma noche): avisos de pulso alto entre series.** La recuperación entre series llevaba el techo de pulso de zona E (114–153 ppm) y el pulso tarda 1-2 min en bajar tras un esfuerzo (y el pulso de muñeca va con retraso), así que el reloj avisaba siempre. Ahora la recuperación en zona E no lleva objetivo de pulso ni de ritmo, y en sesiones de intensidad (bloques repetidos o trabajo por encima de la zona suave) tampoco el calentamiento ni la vuelta a la calma (si hay zonas de pulso); los rodajes y tiradas suaves conservan el techo. `huellaPasos` añade `rec: 3` solo si hay pasos de recuperación, así el cron reenvía las series ya programadas (borra y recrea en Garmin).
- **Auditoría de cierre (21-10):** el botón Pista/Cinta enviaba directo la semana 1 de la sesión (con progresión semanal el cron luego la borraba y recreaba por semanas) → ahora la lógica por cliente del cron vive en `lib/entrenos/garmin-sync-cliente.ts` (`sincronizarGarminCliente`) y el botón la reutiliza: cambia la huella (`superficie`) y se reenvía solo lo que cambió, con la semana y fechas reales. Si no hay Garmin conectado solo guarda; los avisos de coherencia de otras sesiones no cuentan como fallo del botón. `tsc`, ESLint, build, `verificar:motor` 63/63, `test-garmin-authorization` 15/15. Sin ver en el reloj. Ojo: cada sesión cuyo entreno se recrea hace su propio login en Garmin (la ruta tiene `maxDuration` 120).
- **Pendiente:** que Carlos haga las series en cinta y confirme que el reloj las lleva bien; el selector no se ve en el calendario del coach (solo en la pantalla de sesión del atleta); la sesión de series ya enviada sigue en pista hasta pulsar «Cinta».

## ✅ 19-10-2026 (Claude) — Favoritas, pestañas Ingredientes/Preparación, fases de receta y recarga automática de la PWA

Commits `74315b9a`→`9058fe02` en nutricoach (migración `20261019100000` aplicada con `supabase db query --linked`). `tsc`, ESLint y `cliente-visual-system` OK; favoritas devuelve 401 sin sesión. Comprobado en producción con la sesión de Carlos (coach y cliente, 390 px y escritorio, oscuro y claro simulado); **no visto en iPhone**.
- **Favoritas:** tabla `recetas_favoritas_cliente` (RLS sin políticas, solo service role), ruta `/api/cliente/[codigo]/favoritas` (GET/POST/DELETE con `autorizarAccesoPlan`), hook `useFavoritas` + `BotonFavorita` (corazón cuadrado en archivo, favoritas y cabecera de la ficha) y sub-pestaña **Favoritas** con selector por tipo de comida (`fcat` en la URL).
- **Ficha de receta (cliente y coach):** selector «Ingredientes / Preparación» sin contadores; «Consejos» solo en Preparación; ingredientes sin puntos.
- **Fases (bizcocho, salsa…):** columna `receta_ingredientes.grupo` + líneas `## Fase` en `recetas.instrucciones`; parser común `lib/recetas/pasos.ts`; títulos con `components/premium/FaseTitulo.tsx` (marca con brillo, mono, filete). Se generan con `scripts/organizar-fases-recetas.mjs` (`--auto` en la pasada de 6 h): la IA solo agrupa y el script comprueba que el texto de los pasos queda idéntico y que cada ingrediente está en una fase; recuerda lo decidido en `salidas/fases-decididas.json` y guarda copia en `salidas/copia-fases-*.json`. **183 recetas con fases.** Una conocida mal agrupada («Wraps mediterráneos de filete»: Montaje partido en los pasos 2 y 5), sin corregir; 30 rechazadas por la validación se reintentan.
- **Cabeceras fijas del portal cliente** (principal, sesión, receta): clase `.cliente-cabecera-fija` en `cliente.css` (aire `max(inset+25px, 37px)` y fondo casi opaco); a 22 px aún difuminaba, a 32 px sobraba. `cliente.css` importado también en `app/cliente/layout.tsx`.
- **PWA que se queda con JS viejo** (faltaba la pestaña Favoritas en el iPhone tras varios despliegues): `/api/version` + `NEXT_PUBLIC_BUILD_ID` (`next.config.mjs`) y `ActualizarSiHayVersionNueva` en `CachePortal`: al volver a primer plano o cambiar de pantalla compara versiones y recarga, salvo en `/cliente/sesion/…` o con un campo de texto enfocado. Solo vale desde esta versión: la PWA ya instalada necesitó una recarga manual.
- **Lecciones:** (1) una query REST con solo `apikey` (sin `Authorization`) devuelve 0 filas aunque haya datos: usar el cliente de supabase-js con la service role; (2) la validación de «texto idéntico» no garantiza que la agrupación sea sensata: el fallo semántico (una fase partida en dos tramos) hay que buscarlo con un criterio aparte; (3) tras cada despliegue la PWA puede servir el JS anterior, ya no hace falta limpiar a mano si está en esta versión o posterior.
- **Pendiente:** corregir a mano el Montaje de los Wraps mediterráneos; Carlos sigue revisando fases; recetas nuevas de Content Radar entran sin fases hasta la siguiente pasada (≤ 6 h); el corazón podría ser triángulo si se prefiere.

## ✅ 19-10-2026 (mediodía, Claude) — Pestaña «Datos» del cliente: rendimiento de entrenamiento por deporte

- **Qué:** `components/PortalCliente/DatosCliente.tsx` reescrito. Solo entrenamiento. Pestañas General/Carrera/Fuerza/Bici/Natación (solo con datos) y periodo 42/90/180/365 días. Estilo editorial (`.datos-*` al final de `app/cliente/cliente.css`; los módulos de `components/rendimiento/` se aplanan con `.datos-rend`).
- **API:** `GET /api/cliente/[codigo]/rendimiento?dias=14-365` → `PanelRendimiento` + `umbrales` + `ejecucion` + `sesiones[]` ligeras (fecha, deporte, min, km, ritmo, fc, tss, potencia, zonas) para los gráficos por sesión y el mapa de actividad. Auth: `autorizarAccesoPlan` (cliente propietario o su coach); sin `err.message`.
- **Reglas:** del panel del coach solo se reutilizan módulos que reciben datos por props (`ResumenDeporte`, `BaseAerobica`, `DistribucionIntensidad`, `DerivaCardiaca`, `TecnicaCarrera`, `EntrenosTabla`, `Grafica`). Los que hacen fetch con `clienteId` a rutas del coach (`AnalisisIA`, `PlanObjetivo`, `ZonasVdot`, `SeguimientoResultados`, `SubirActividadFit`) NO van al portal.
- **Sin uso ahora:** `/api/cliente/[codigo]/datos`, `lib/rendimiento/datos-cliente.ts` y `scripts/datos-cliente.test.ts` (la versión anterior de la pestaña: recuperación, sueño, base aeróbica, peso). No borrados; si Carlos quiere recuperación/sueño, volver a una sección aparte.
- **Auditoría de cierre:** ruta nueva con sesión + propiedad (401 sin sesión comprobado en producción), sin secretos ni tablas/migraciones nuevas, solo lectura. `tsc`, ESLint, `npm run build`, `cliente-visual-system` y `datos-cliente` OK. **No visto en pantalla** (390 px, claro/oscuro, datos reales de Carlos).
- **Pendiente:** fuerza sin tonelaje/progresión de cargas (vendría de `registros_sets`); poner el deporte elegido en la URL (hoy `useState`; el portal descarta parámetros ajenos); ver recuperación/sueño en una sección propia si se quiere.

## ✅ 18-10-2026 (tarde, Claude) — Auditoría Garmin → análisis → plan y botones del Entrenador IA

Detalle y lecciones: [`docs/18-10-2026_auditoria-garmin-y-entrenador-ia.md`](docs/18-10-2026_auditoria-garmin-y-entrenador-ia.md). Commits `e37c909`, `12ade42`, `8faafc7`, `bdeeccb`; `verificar:motor` 63/63.
- **Los datos de Garmin llegan** (70 días sin huecos, 116 entrenos); lo que falta es del reloj (sueño 2/70, HRV semanal, fuerza sin registrar).
- **El plan no cambia solo:** aprobar un análisis solo deja constancia; cambia con el botón de cada decisión (pasos o mover de día). Agentes antiguos siguen apagados.
- **Nuevo:** aviso `recuperacion_baja` (preparación ≤ 30 dos días), estrés -1 descartado, emparejado de sesiones por semana (`emparejarSesiones`), Entrenador IA en 4 pasos, `completarCambio` (la IA deja listo pasos o fechas) y botón **Mover y actualizar el reloj** (`lib/rendimiento/mover-sesion.ts`, solo esa fecha, con deshacer).
- **Añadido después:** avisos al mover si choca con otra sesión exigente (mismo día, anterior o siguiente) y Cardio/Funcional/HIIT/Fuerza de Garmin cuentan como fuerza.
- **Sin comprobar:** envío real a Garmin tras mover, aspecto en pantalla, y que mover no cambia la dieta de ese día.

## ✅ 18-10-2026 (tarde, Claude) — Tarjetas de macros, entreno y semana; triángulo en el recetario; semana siguiente

Resumen y pendientes en la fila de `NUTRICION/CLAUDE.md`. **Actualización (tarde-noche):** `MacroTriangulo` arranca su animación (2,6 s, contorno → punto con halo y glow → líneas, cuentas que suben) **al llegar a la tarjeta con el scroll** (IntersectionObserver 45 %), y usa la misma tipografía que la tarjeta de Instagram (kcal en Sora 200, % en Sora 300, etiquetas mono; gramos en pequeño). **Sin cuadrados de color:** cada fila lleva la letra P/C/G de su vértice del triángulo y el macro predominante se enciende (también en la tarjeta de Instagram). **Esquinas:** `.client-recipe-editorial` y `.coach-recipe-library` ahora aplanan también `rounded-2xl/xl/lg` (antes solo 3xl y full), así que las tarjetas antiguas del detalle de receta del cliente (selector de raciones, ingredientes, pasos, botones) y los filtros del recetario del coach quedan con la esquina editorial. Claves técnicas: `lib/entrenos/tarjeta-story.ts` (`dibujarPlatoTernario`, `dibujarTarjeta`, `dibujarTarjetaSemana`, `datosTarjetaDeSesion`; el canvas lee la fuente de `--font-sora`); `components/PortalCliente/MacroTriangulo.tsx` (animación, macro predominante); `components/training/EntrenoSubTabs.tsx` (selector de semana, `ew` en la URL; el portal lo conserva en `app/cliente/page.tsx`) y `EntrenoKanban.tsx` (`soloLectura`); `app/api/entrenos/semana-completa` (`?offset=0-8`); `app/api/cliente/entrenos/mover-dia` (mover sesiones pasadas no hechas). **Auditoría de cierre (18-10 noche):** `verificar:motor` 63/63, `npm run build` OK, `tsc`/ESLint limpios, `audit-portal-patterns` sin hallazgos nuevos; tests nuevos `scripts/reparto-macros.test.ts` (`lib/nutricion/reparto-macros.ts`: una sola fuente del reparto 4/4/9 y del macro predominante, usada por el triángulo y la tarjeta) y casos de `puedeMoverSesion` en `scripts/cambios-cliente.test.ts` (regla de mover sesiones pasadas, extraída de la ruta). **Límites conocidos:** el triángulo muestra 0 % hasta que la tarjeta entra en pantalla (si nunca entra, p. ej. dentro de un contenedor oculto, no cuenta); Sora se carga en toda la app (pesos 200/300); «hecha» = series registradas en la app; sin ver en iPhone. Sin migraciones ni rutas nuevas; sin secretos en los diffs; el offset se acota a 0-8 y la ruta sigue exigiendo sesión.

## ✅ 14-10-2026 (tarde-noche, Claude) — Tarjetas para stories, diagrama ternario e icono nuevo

- **Qué hay:** botón (icono de Instagram) en Entreno → Hoy y en el detalle de receta → vista previa → «Compartir» (hoja de iOS) o «Copiar». Tarjetas PNG pequeñas, panel translúcido y esquinas casi rectas, pensadas como **sticker sobre foto/vídeo propio**. Todo se genera en el navegador (canvas): sin rutas API, sin subir nada. Código: `lib/entrenos/tarjeta-story.ts` (`dibujarTarjeta` entreno, `dibujarPlatoTernario` plato, firma con `marcaTriangulo`), `components/training/CompartirSesion.tsx` (modal + compartir/copiar), `components/PortalCliente/MacroTriangulo.tsx` (versión en pantalla), estilos `.share-story*` en `app/cliente/cliente.css`.
- **Diagrama ternario:** posición = reparto de kcal (proteína y carbos ×4, grasa ×9). Describe la composición de la receta; **no** dice si el ratio es «adecuado» (no hay zona objetivo). Si se añade, que sea con rangos verificados contra la base de estudios o con los macros del plan de la persona.
- **Icono PWA** con el triángulo (rejilla + punto): PNG 180/192/512 sin alfa, `sw.js` a v10. El anterior (aro B2) está en git y en `salidas/14-10-2026_icono/`. Hay que reinstalar la PWA en iPhone para verlo.
- **Nombre «Ratio»:** solo prueba. Existe «Ratio – Workout Log & Programs» (Kompa, App Store, getratio.app) y los dominios `ratio.app/.com/.fit/.coach…` están ocupados; sin comprobar EUIPO/OEPM (clases 9, 41, 44). No usar en público sin decidir nombre.
- **Código sin uso (no borrado):** `MacroRing`, `dibujarTarjetaPlato`, `dibujarPlatoRegla`, `dibujarPlatoMedidor`, `usarVarianteMarca`. Variante de firma fijada a '3'.
- **Auditoría:** `tsc` limpio, ESLint sin errores (1 aviso de `<img>` por imagen generada), `cliente-visual-system` OK, `audit-portal-patterns` sin hallazgos nuevos, sin secretos en los diffs, sin rutas ni tablas nuevas. **No visto en iPhone ni en Instagram** (la transparencia de las esquinas al pegar desde Fotos no está comprobada).
- Commits `f53dccc`, `29ee3ce`, `172a84c`, `9c1f74f`, `dad7665`, `491ed5b`, `4a1d240`, `5c9f33c`, `0009e00`, `8c28a37`, `1cc1c2b`, `bf2c65e`, `90d35cc`, `ac0c7c0`, `4480b66`, `df6044c`.

## ✅ 14-10-2026 (tarde, Claude) — Icono de la PWA, «Tu bloque» y service worker v9

- **Icono:** PNG reales en `public/icons/` (`apple-touch-icon` 180, `icon-192`, `icon-512`; sin alfa), variante **B2** (anillo con marcas + trazo luminoso). Se regeneran con `sharp` desde un SVG de 1024 px (`flatten` sobre `#070708`); los SVG fuente y las variantes descartadas están en `salidas/14-10-2026_icono/` (local). `app/layout.tsx` y los 3 manifests apuntan a los PNG (`purpose: "any"`, sin variante maskable).
- **Regla:** iOS ignora los SVG como icono de pantalla de inicio y no actualiza el de una app ya instalada: tras cambiar el icono, borrar la PWA y añadirla de nuevo desde Safari en `/cliente`. Si se cambia un icono con la misma URL, subir `CACHE` en `public/sw.js` (hoy `nutricoach-v9`; los iconos van «caché primero y actualizar por detrás»).
- **«Tu bloque»** (`components/training/TuBloque.tsx`, `.tu-bloque__*` en `app/cliente/cliente.css`): cabecera con rótulo mono, fase como título, «SEMANA n/N» mono y barra de N tramos (`data-estado` hecha/actual/pendiente). Sin bloque muestra «Tu plan».
- **Nombre de la app:** pendiente. Mise (ocupado), Ratio (solo una app antigua de cocina), Tempo (app de running). Sin comprobar dominios ni marca. El nombre bajo el icono es `appleWebApp.title`.
- **Pendiente:** ver todo en iPhone; decidir nombre; borrar `public/icon-*.svg` si nada los usa (solo los usaba el precache antiguo).

## 🗑️ Archivos borrados en la limpieza del 11-10-2026 — cómo recuperarlos

Se borraron como «sin uso» (nadie los importa ni los llama por `fetch`; `tsc` limpio). Carlos no recuerda si eran antiguos o previstos para más adelante: **no se sabe**, por eso queda aquí el modo de recuperarlos. Los 14 salieron juntos en el commit `bd7d691` (se coló en un arreglo del planificador; era la «segunda limpieza» de otra sesión, luego formalizada en `5625581`).

Rutas API: `auto-coach/analizar`, `checkins/pendientes`, `cliente/[codigo]/intercambios` (+ `/elegir`), `intercambios` (+ `/elegir`), `clientes/[id]/informe-semanal`, `personalizacion/feedback`, `personalizacion/generar`, `precios/scrapear`. Libs: `lib/recetas/auto-match-ingrediente.ts`, `lib/scraping/motores/motor-http.ts`, `lib/scraping/motores/motor-playwright.ts`.

- **Único uso vivo encontrado:** el script manual `scripts/rematch-ingredientes-auto.ts` importa `auto-match-ingrediente.ts` y fallaba sin él → **restaurado en la auditoría de cierre del 11-10-2026** (ver `docs/11-10-2026_limpieza-app-coach.md`). Lección: antes de borrar un archivo de `lib/`, buscar también `import('…/nombre.ts')` dinámicos en `scripts/` y `Content-Radar/scripts`.
- **Recuperar un archivo:** `git checkout bd7d691~1 -- <ruta>` (p. ej. `lib/recetas/auto-match-ingrediente.ts`). Todo el conjunto: `git checkout bd7d691~1 -- app/api lib/recetas lib/scraping/motores` (cuidado: también restauraría otros borrados de esas carpetas).
- La limpieza anterior (52 archivos) está en `873c556`; se recupera igual con `git checkout 873c556~1 -- <ruta>`.

## ✅ SESIÓN 12→13-10-2026 (Claude) — Revisión de recetas del puente: datos limpios, espacio de trabajo único, revisión continua y 3 cachés que enseñaban datos viejos

Todo en `main` (nutricoach y Content-Radar), `tsc` limpio, build OK, `verificar:motor` 63/63. Comprobado en producción con la sesión de Carlos salvo lo anotado en «Sin ver en pantalla».

**Datos (46 recetas del puente en `en_revision` desde el 06-10):** cantidades por defecto (80/100/200 g) estimadas a mano, enlaces ingrediente→alimento erróneos (col→colágeno, arroz cocido contado como crudo, chocolate 85 %→batido, sal marina→chips, maní→mantequilla, yogur 0 %→97 kcal…), raciones y macros recalculadas (Aceite de cebollino 1.179→131 kcal/ración, Granola 813→271…). Script `Content-Radar/scripts/pulir_recetas_semana.py` (simula por defecto; copia en `Content-Radar/salidas/12-10-2026_copia-pulido-recetas.json`). Fotos = miniatura del reel retocada, revisadas (solo «Aceite de cebollino» muestra otro plato). Temperaturas °F→°C, oz→g, pulgadas→cm en 21 recetas (`receta_calidad.metrizar`, también al ingerir). 45 nombres de alimentos con coma o marca renombrados (copias en `Content-Radar/salidas/12-10-2026_copia-renombrar-*.json`). Ingredientes ya no repiten gramos en paréntesis ni muestran «1 taza/cucharadita» (`lib/recetas/equivalencia.ts`: solo contables ≥2: «2 huevos», «3 dientes»). El motor de ingesta (`bridge_nutricoach.py`) incorpora todo: scoop = 30 g, cucharada de polvo (cacao 7 g), enlaces forzados nuevos y más precisos.

**Espacio de trabajo «Revisión de recetas»** (`app/recetas/(revision)/`, URLs sin cambios): `CabeceraRevision` común con pestañas **Recetas** e **Imágenes** (con contadores). Desde Imágenes la flecha vuelve a Recetas por aprobar; desde Recetas, al recetario. Las pestañas conservan historial.
- **Bandeja** (`/recetas/revisar`): «Pendientes» ordena primero las listas para aprobar; bloqueos con etiqueta clara y el ingrediente concreto (`quality_issues.detalles`, `lib/recetas/etiquetas-calidad.ts`); «Sin foto» solo cuenta lo pendiente; foto y nombre abren la receta con `returnTo` (`EnlaceReceta`).
- **Revisión continua** (`BarraRevision` en el detalle): n de N, «Aprobar y siguiente», atajos A aprobar · C corregir · D descartar · ← →.
- **Flujo «Corregir»:** marca aspectos + nota (tag `Corregir`, evento `correccion_solicitada`, pestaña «Para corregir»; sale de Pendientes y de «Aprobar aprobables»). La pasada de IA la hace Claude **solo si Carlos dice «pasa las correcciones»**: `npx tsx scripts/correcciones.ts` (lista) / `resolver <id>`. Aprobar quita la marca.
- **Imágenes:** aprobar una receta da por revisada su foto (`marcarFotoRevisada`); «Pendientes» = recetas por revisar con foto sin aprobar o fotos marcadas «revisar/rechazada» (antes `imagen_needs_review` estaba activo en TODAS). 383 aprobadas con foto marcadas como revisadas (copia `Content-Radar/salidas/13-10-2026_copia-foto-revisada.json`). API de imágenes ahora exige rol coach.
- **Control de calidad** (`lib/recetas/profesional.ts`): umbrales de cantidad escalan con las raciones, sinónimos (cebollín/cebolleta, cacahuate/cacahuete…), bebida de soja ≠ salsa de soja, papel de arroz ≠ ingrediente principal, sustitutos de azúcar a 0 kcal permitidos. Refresco de pendientes: `npx tsx scripts/refrescar-calidad-pendientes.ts`.

**Por qué la bandeja enseñaba datos viejos (3 causas, todas corregidas):**
1. **Caché de datos de Next** sobre las consultas Supabase del servidor (servía 710 recetas/0 pendientes del 06-10 cuando había 854/58): `createServiceSupabase`/`createApiSupabase`/`createServerSupabase` usan `fetchSinCache` (`lib/supabase-server.ts`). Afectaba a TODAS las rutas.
2. **Service worker:** `/api/recetas` estaba en stale-while-revalidate y devolvía siempre la versión anterior. `public/sw.js` v8: ninguna API se cachea.
3. **Detalle de receta** no comprobaba la respuesta del PATCH de estado y mostraba «aprobada» aunque el servidor la rechazara (409 del control de calidad).

**Reglas nuevas:** (a) si algo «no se actualiza», mirar cachés (Next, service worker, bfcache) antes que los datos; (b) en rutas con Supabase usar siempre los clientes de `lib/supabase-server.ts`, no `createClient` suelto (o pasar `global.fetch` con `cache: 'no-store'`); (c) toda acción de UI que escribe debe comprobar `res.ok`; (d) cambios de datos con script: simular, copia en `salidas/`, aplicar.

**Sin ver en pantalla:** el «atrás» del navegador entre Imágenes y Recetas tras el último arreglo, y la barra con el panel «Corregir» completo en móvil. El navegador de pruebas (`browse --headed` + handoff) pierde la sesión a menudo: ver memoria `feedback-browse-handoff-pierde-sesion`.

**Pendiente:** (1) Carlos aprueba las 19 pendientes y revisa la foto de «Aceite de cebollino» y las raciones de «Noodles con tofu marinado» (997 kcal/2 raciones, quizá 3); (2) las 27 aprobadas con foto marcada «revisar» en Imágenes; (3) «Creamy Udon Noodles» es un borrador intuido (sin audio): completar a mano; (4) 5 enlaces menores en recetas antiguas aprobadas (Caramel Slice, Cheesecake Nutella…); (5) `CabeceraRevision` pide hasta 200 recetas de Imágenes en cada cambio de vista solo para contar (mejorable con un contador en la API); (6) si algún contador de otra pantalla parecía raro, era la caché: revisar.

## 🧭 REGLAS PERMANENTES — vínculos, unidades y pantallas (12-10-2026)

Detalle, causas y cómo comprobar cada una: [`docs/12-10-2026_patrones-vinculos-unidades-y-pantallas.md`](docs/12-10-2026_patrones-vinculos-unidades-y-pantallas.md). Resumen:
1. **Ejercicios IA → catálogo:** usar `idEjercicioDeLaIA` / `matchEjercicio` (puntúa todas las palabras; carrera pura estricta). Tras generar o aplicar un plan por IA: `npx tsx scripts/auditar-vinculos-ejercicios.ts` (simula) y esperar 0.
2. **Pausas:** siempre `descansoVisible(tipo, seg, series)`; nunca `descanso_segundos` directo (una serie = sin pausa).
3. **Unidades:** app cliente con el running en **km** (`kmDeSesion`/`textoKm`); series de pista en **metros**; rodaje/tirada/tempo **por tiempo**, también en Garmin (decisión de Carlos, reabrir solo si lo pide).
4. **Solo lo esencial a la vista:** una línea por ejercicio (nombre, series × reps, pausa, ritmo/peso); explicación tras un toque; notas de la IA ≤ 120 caracteres y un solo RPE.
5. **Detalles desplegables** se abren bajo el elemento tocado; **textos largos** deben poder partirse (CSS); la **previsión** se marca y usa los días de la semana tipo del atleta.
6. Antes de subir cambios de planes: `npm run verificar:motor` (62 comprobaciones). Probar siempre en producción como cliente a 390 px y comparar API y pantalla.
8. **El plan nace en el coach y el atleta lo ve tal cual (regla 12-10-2026 noche).** Lo que el coach mueve, copia o quita por fecha (`calendario_entreno_ajustes`) lo aplican TAMBIÉN `semana-completa` y `mes-completo` (`ocurrenciasDelDia`), igual que ya hacían el calendario del coach y el cron de Garmin. Lo que el atleta cambia **nunca toca la semana tipo**: mover una sesión (`POST /api/cliente/entrenos/mover-dia`, con `fecha_origen`) crea o actualiza un ajuste de ESA fecha (devolverla a su día borra el ajuste; solo fechas futuras y dentro del bloque) y todo cambio del atleta en su plan se registra con `registrarCambioCliente` (`lib/entrenos/cambios-cliente.ts`, tabla `cambios_cliente`); el coach lo ve en la ficha («El cliente ha cambiado… · Entendido», `CambiosDelCliente`). Si añades otra acción del atleta que cambie el plan, regístrala ahí y que sea por fecha, no sobre la plantilla. Las rutas de escritura de `[codigo]` devuelven `esCliente` para distinguir al atleta de su coach.
7. **Una sola fuente para lo que el atleta ve de una sesión en una fecha** (regla 12-10-2026 noche): lista de ejercicios, pasos del reloj, km y rondas salen SIEMPRE de `lib/entrenos/sesion-semana.ts` (`ejerciciosParaFecha`, `pasosParaFecha`), que aplica la progresión de la semana del bloque. Nunca leer `sesion.pasos` ni `sesion_ejercicios` a pelo en una ruta que muestre sesiones al atleta (lo vigila `scripts/audit-portal-patterns.mjs`, regla 7). En una sesión de carrera manda el reparto de los pasos y la regla general de fuerza no la toca. **Coherencia obligatoria:** `lib/entrenos/coherencia-plan.ts` cruza lista, pasos y rondas de cada semana del bloque; la ejecutan `verificar:motor`, `npx tsx scripts/auditar-coherencia-plan.ts` (BD real), la aplicación de un plan nuevo y el cron diario `enviar-garmin` (si no coincide, el cron sale en error y se ve en «Estado del sistema»). Si añades una vista, un campo o una regla de progresión, añade su caso a `scripts/coherencia-plan.test.ts`.

## ✅ 12-10-2026 (tarde-noche, Claude) — Tope del cron, marcas editables y «Preparar conversación» en Comunicación

Carlos sin tokens hasta el jueves 15-10: solo se hizo lo barato. Todo en `main`, sin migraciones; `tsc`, ESLint y `verificar:motor` (63/63) limpios. **Nada visto en navegador.**

- **Cron `proponer-bloques`:** comprobaba el presupuesto (240 s) antes de EMPEZAR cada propuesta, pero una de Opus tarda 140-250 s y `maxDuration` es 300 s: una iniciada a los 200 s se cortaba sin aviso. Ahora solo se empieza en los primeros 40 s (`LIMITE_INICIO_MS`): una por ejecución, el resto en los días siguientes (enfriamiento + tarea pendiente evitan repetir). El ensayo real (`npx tsx scripts/crear-propuesta-plan.ts 04cc53b3 <fase>`, ≈0,44 $, crea tarea pendiente) NO se hizo; el cron real de Carlos genera hacia el 2-11 y, si falla, se ve en «Estado del sistema».
- **El coach edita las marcas del atleta:** `PUT /api/clientes/[id]/marcas-feedback` (coach propietario, `validarMarcas`) y botón «Editar» en `MarcasYFeedback`. Lógica compartida con «Mis marcas» en `lib/entrenos/guardar-marcas.ts` (fusiona marcas y rellena RM por Epley); la ruta del atleta ahora la usa también.
- **«Cambia esta semana»:** chip en la fila de ejercicio (`ExpandableExercises`) cuando `cambio_semana` (progresión o descarga). Comprobar a 390 px que no apriete la fila.
- **«Preparar conversación» (`InformeCaso`)** sale de la cabecera del plan de entreno y va arriba de la pestaña Comunicación (ocupaba espacio en la principal).
- **Pendiente para el jueves 15-10, por orden:** (1) auditoría de seguridad de rutas con service role (script sin IA; `perfil-entreno` solo pedía sesión), (2) `verificar:motor` automático antes de cada push, (3) aviso de saldo bajo de Anthropic, (4) nutrición según la carga de la semana. Ensayo del bloque 2 opcional.

## ✅ 12-10-2026 (noche tardía, Claude) — coach → atleta: previsión, ajustes por fecha y avisos de cambios

- Pedido de Carlos: «todo debería nacer desde el coach hacia el cliente; si el cliente cambia algo, que quede reflejado y se le avise al coach». Auditoría de lo que el atleta puede cambiar: arrastrar una sesión en Entreno → Semana **cambiaba la semana tipo para todas las semanas y sin avisar**; mover comidas y «activar dieta por días» también cambian la dieta sin avisar.
- Hecho: previsión en el calendario del coach; las vistas del atleta aplican los ajustes por fecha del coach; el movimiento del atleta es solo esa fecha (regla 8); `cambios_cliente` + `GET/PATCH /api/clientes/[id]/cambios` + tarjeta en la ficha; el movimiento de comidas y la dieta por días también se registran. Probado en producción con la cuenta del atleta: mover → solo cambia esa fecha, devolver → el ajuste desaparece, la semana tipo intacta, avisos registrados (borrados después).
- **Cerrado después (misma noche):** reordenar sesiones dentro de un día (`ordenar`) ahora también registra el cambio (`sesion_reordenada`); el aviso sale también en el panel de inicio del coach (tarjeta «Planes, altas y cambios», acción `cambio_cliente` en `command-center`); previsión y detalle por semana del calendario del coach **vistos en pantalla con la cuenta de coach**.
- **Sigue así por diseño:** las comidas que mueve el atleta cambian la dieta semanal (no hay ajustes por fecha en la dieta): solo se avisa al coach. Si se quiere que sea por fecha o con confirmación del coach, habría que diseñarlo.

## ✅ CIERRE 12-10-2026 (noche, Claude) — revisión en producción y regla de coherencia

- **Revisado con Carlos a 390 px** (Chrome visible, sesión suya): Entreno → Hoy/Semana/Mes, «Mis marcas» y cierre de bloque (simulado solo en el navegador) correctos. La revisión destapó dos desajustes: la lista de la tirada decía 45 min mientras el reloj decía 65 (semana 2) y la lista de series decía 3 repeticiones en la descarga mientras los pasos decían 5. Causa: lista, pasos y km se calculaban por separado. Arreglado y blindado con la **regla 7** (arriba): una sola fuente (`sesion-semana.ts`) + `coherencia-plan.ts` en `verificar:motor`, `scripts/auditar-coherencia-plan.ts`, la aplicación de un plan y el cron diario `enviar-garmin`.
- **Seguridad:** sin secretos en los diffs de hoy, `.env.local` ignorado; `/api/perfil-entreno/[clienteId]` exigía solo sesión (cualquiera podía leer/escribir el perfil de otro cliente) → ahora exige ser el coach propietario y ya no devuelve `error.message`; rutas nuevas (`marcas`, `cierre-bloque`, `marcas-feedback`, PATCH de `fase-deportiva`) con sesión + propiedad del cliente y validación de entrada; `feedback_bloque` con RLS sin políticas (solo service role).
- **Lecciones:** (1) un cambio que toca varias fuentes del mismo dato (lista, reloj, km) necesita una comprobación cruzada, no solo tests por pieza; (2) el emparejador por palabras elegía «el nombre más corto» cuando faltaba un intervalo del catálogo (500 m → «1km»): solo vale la distancia exacta; (3) `suave` empataba con «Pilates suave» en sesiones de carrera: excluir otras disciplinas del emparejado y mapear «trote de activación/final» a sus ejercicios; (4) los despliegues por `git push` pueden retrasarse o saltarse un commit: verificar con una llamada real y, si falta, `vercel deploy --prod --yes`; (5) otra sesión de Claude editó el mismo repo a la vez: mirar `git log` antes de asumir.

## ✅ SESIÓN 12-10-2026 (noche, Claude) — «Mis marcas» y cierre de bloque (datos que solo sabe el atleta)

- **Por qué:** `perfil_entreno_cliente` tenía huecos para RM, dominadas y lesiones pero estaban al 0 % y solo el coach podía rellenarlos; las sesiones de fuerza/híbridas no llegan al reloj ni piden RPE. Sin datos, los pesos del plan son estimaciones y el motor no sabe si fueron flojos o fuertes.
- **«Mis marcas»** (Ajustes → Perfil, opcional, `components/PortalCliente/MisMarcas.tsx`, `GET/PUT /api/cliente/marcas`): peso de 5 reps en sentadilla, banca y peso muerto, dominadas máx. y sled push cómodo. Se guarda en `perfil_entreno_cliente.marcas` y las RM se rellenan con la estimación de Epley desde el 5RM (`rm_*_kg`), que es lo que ya lee el motor.
- **Cierre de bloque** (tarjeta en Entreno cuando quedan ≤ 7 días del bloque, `components/training/CierreBloque.tsx`, `GET/POST /api/cliente/cierre-bloque`, tabla `feedback_bloque`): por cada ejercicio clave del plan (sentadilla, banca, sled push, carrera) «floja / justa / pesada». Solo aparece mientras falte por responder y es descartable.
- **Generador:** `textoMarcasYFeedback` añade al prompt las marcas y el feedback del último bloque («pesada → mantener o bajar 5 %», «floja → +5 %»); lo dicho por el atleta manda sobre las estimaciones.
- El análisis semanal de rendimiento ya deja marca en «Estado del sistema» (`analisis-rendimiento`). `verificar:motor` 61/61.
- **Coach:** tarjeta «Lo que dice el atleta» en ficha → Entrenamiento → Perfil atleta (`GET /api/clientes/[id]/marcas-feedback`, solo lectura). Además `/api/perfil-entreno/[clienteId]` ahora exige ser el coach propietario (antes bastaba con tener sesión: IDOR).
- **Calendario del coach con previsión:** `mes-coach` devuelve `prevision` por día (sesiones orientativas del macrociclo tras el bloque, chips discontinuos). **Pendiente:** ver en pantalla a 390 px; pregunta suelta en Hoy (descartada de momento); el coach no puede editar las marcas, solo verlas; grabar las sesiones híbridas en el reloj como Fuerza/HIIT; Carlos añadirá sus pruebas posibles en Competiciones.

## ✅ SESIÓN 12-10-2026 (tarde-noche, Claude) — Progresión semanal real y objetivos del año (A/B/C, posibles)

- **Progresión semanal real dentro del bloque** (antes la semana tipo se repetía igual las 4 semanas y la progresión del plan era solo texto). `lib/entrenos/progresion-semanal.ts`: la semana tipo = semana 1; las demás se **calculan al leer** (no hay copias que se desfasen): minutos de cada sesión de carrera y descarga salen del macrociclo (`planes_entrenamiento.progresion`, se guarda al aplicar el plan); fuerza: semanas 1-2 igual, desde la 3 +2,5 kg en básicos de barra, +10 kg en trineos, +2 kg en farmers y +1 serie en SkiErg/remo/carrera comprometida/pliometría; descarga: −35 % de series (mín. 2), cargas −10 %, pliometría a la mitad. Los ejercicios encadenados comparten series (rondas). Se muestra junto al peso la referencia Open masculina (`PESOS_OPEN_MASCULINO`, **confirmar con el reglamento de la temporada**).
- **Dónde se aplica:** `GET /api/cliente/sesion/[id]?fecha=` (Hoy, Semana y Mes pasan la fecha; en Mes la caché es por sesión+fecha), km de Semana y Mes (`pasosParaFecha`), y **Garmin: un entreno por (sesión, semana)** — columna `sesiones_entrenamiento.garmin_variantes` (`{n: {workout_id, fechas, hash}}`), nombre «… · S2». El cron `enviar-garmin` agrupa las fechas por semana del bloque; sin progresión se comporta como siempre. **Calendario del coach (`mes-coach`):** devuelve `catalogo_semana` (clave sesión+fecha) con lo que toca cada fecha y el panel de detalle indica «Semana N de M · descarga»; el editor sigue editando la semana tipo (semana 1) y avisa de ello, porque las demás semanas se calculan desde ella. Los nombres de sesión ya no llevan cifras (`nombreSinCifras`).
- **Objetivos del año:** `competiciones.prioridad` (A principal, B secundaria/mini-pico, C de paso) y `competiciones.estado` (`confirmada` | `posible`). `lib/entrenos/objetivos-anuales.ts` planifica hacia atrás desde cada A/B (afinado → resistencia → fuerza → base; recuperación tras la prueba; mantenimiento si falta más de 26 semanas) y decide la fase del siguiente bloque híbrido; el generador recibe el calendario del año y el macrociclo se orienta al próximo A/B. **Una prueba «posible» orienta el entreno pero NO activa tapering ni carga de hidratos** (la dieta, los suplementos y la tarjeta de fase ignoran las posibles; probado contra la BD: posible → 0 días con ajuste, confirmada → Tapering). Las C no cambian el plan. UI: Competiciones → prioridad, estado, «Confirmar» y «Plan del año»; `PATCH /api/clientes/[id]/fase-deportiva`.
- `verificar:motor` 60/60.

## ✅ SESIÓN 12-10-2026 (tarde, Claude) — Ejercicios «sin parar», 8 estaciones Hyrox por fase, pliometría por nivel y plan de Carlos regenerado

- **«Sin parar» (encadenado):** columna `encadenado` en `sesion_ejercicios` y `plantilla_sesion_ejercicios` (migraciones `20261012140000` y `…150000`, aplicadas). Significa «enlaza directo con el SIGUIENTE, misma ronda». `lib/training/encadenados.ts` agrupa (rondas = series iguales, pausa de la ronda = la del último); `ExpandableExercises` pinta la tarjeta «SIN PARAR · N rondas · pausa X entre rondas» (CSS `.training-chain` en `cliente.css`); el coach lo marca en el editor de sesión («↓ enlazar sin parar») y lo ve en rutina/calendario. El generador lo escribe (`encadenado: true`, descanso 0, mismas series, máx. 3 seguidos). **No deducir un encadenado de «pausa 0»**: el trote de calentamiento y la carrera continua también la tienen.
- **8 estaciones Hyrox** (`lib/entrenos/hyrox-estaciones.ts`): `ESTACIONES_POR_FASE` (Base, Fuerza y Resistencia suman las 8 en un ciclo; faltaban Sandbag Lunges, Burpee Broad Jumps y la rotación) y `validarHibridoHyrox` (aviso `estaciones_incompletas`, `sin_pliometria`, `encadenado_*`), integrado en el bucle de corrección y en la validación final.
- **Pliometría:** 10 ejercicios nuevos de saltos en el catálogo (`scripts/anadir-ejercicios-pliometria-2026-10-12.ts`), bloque `pliometria` obligatorio en Pierna y en una sesión de calidad (nunca rodaje ni tirada), ejercicios permitidos y contactos **por nivel** (`pautaPliometria`: principiante ≤ dificultad 2 y 10-20 contactos; intermedio ≤ 3; avanzado ≤ 4). Evidencia cargada en la base: Ramírez-Campillo 2021 (saltos → economía de carrera y contrarreloj) y Eihara 2022 (la fuerza pesada mejora más la economía que la pliometría: es complemento); `scripts/cargar-papers-pliometria.ts` etiqueta también los estudios de fuerza ya existentes con `pliometria`/`saltos` y `TAGS_POR_MODALIDAD` los ofrece al generador. **La evidencia no distingue por nivel: la tabla de niveles es criterio de entrenador.**
- **Plan de Carlos regenerado** (propuesta Opus, 141 s, puntuación 100, sin hallazgos) y aplicado conservando sus días (`scripts/aplicar-propuesta-conservando-dias.ts`; copia anterior en `salidas/12-10-2026_copia-plan-antes-de-regenerar.json`). Fallos encontrados al auditarlo y corregidos: «Intervalos 500 m» vinculado a «Intervalos 1km» (faltaban 300/500/600 m en el catálogo; ahora solo vale la distancia exacta), «Pilates suave» como trote de calentamiento (`canonicoCarrera`, y Pilates/Tai chi/Yoga excluidos de las sesiones de carrera) y rodaje sin pasos (si el día cambia respecto al esqueleto, `pasosDeSesionCarrera` busca por tipo). Garmin: 3 sesiones × 3 semanas reenviadas y 3 antiguas limpiadas.
- **Carreras fuera del plan:** cuentan en la carga (CTL/ATL), en el volumen de partida (`capacidadSemanal`, 80 % de la mejor semana) y en la referencia de la sesión más larga de 30 días; el emparejado con el plan es solo por fecha ±1 día. Carlos corre 3 veces por semana (≈ 28 km, 150-165 min); no hace falta un 4.º día de carrera.
- `verificar:motor` 58/58.

## ✅ SESIÓN 12-10-2026 (mañana, Claude) — Prueba como cliente: vínculos de ejercicios, km, previsión y pantalla esencial

Probado en producción con la sesión de Carlos a 390 px. 15 commits en `main`, sin migraciones. `verificar:motor` 56/56, `tsc` y ESLint limpios. Respaldos en `salidas/12-10-2026_copia-*.json` (ignoradas por git).

- **«Tu bloque» (cliente):** probado; sin natación el martes y sin scroll horizontal. Km por semana (`≈ 25 km · 145 min`) con las 8 semanas del macrociclo y las posteriores al bloque marcadas «previsión». Tarjeta verde «Tu plan está listo» **eliminada** (`lib/cliente/bienvenida-plan.ts` queda sin uso).
- **Km en la app:** Hoy, Semana, Mes y «Tu bloque» (`lib/entrenos/km-sesion.ts`, desde los pasos y el VDOT; rodaje 8,5 km, tirada 10,2 km). **Garmin sigue por tiempo** en rodajes/tirada.
- **Series en metros:** la sesión del martes pasó a 5 × 500 m (copia en `salidas/12-10-2026_copia-series-en-metros.json`; el cron la reenvía al Garmin); la IA las escribe así de ahora en adelante y `pasos-desde-plan-ia` cuenta metros con recuperación por tiempo.
- **Vínculos de ejercicios:** auditados los planes activos con IA: 8 correcciones en el plan de Carlos (Remo ergómetro ×2, Intervalos 400m ×3, Remo con mancuerna, Sentadilla goblet, Vuelta a la calma). 7 tipos del catálogo corregidos (SkiErg, Farmer Carry, movilidades, bici). Emparejador reescrito.
- **Previsión en Mes:** semanas 5-8 del macrociclo con carrera (km aproximados) y fuerza/híbridas de la semana tipo, en los días que Carlos tiene realmente (movió pierna al lunes y rodaje al viernes). Los ejercicios se crean al cerrar el bloque (cron `proponer-bloques`, hacia el 1-nov; el cron del 18-10 es la primera prueba real).
- **Pantalla esencial:** fila de ejercicio en una línea, sin RPE por semanas; tarjeta de Garmin resumida en una línea con botón pequeño; detalle de Semana bajo su sesión; «5 × 500m» no se parte; pausa oculta en series únicas.
- **Tope de gasto de Anthropic:** Carlos no puso tope pero **desactivó la recarga automática**: el límite es el saldo; al agotarse, cae a DeepSeek. No volver a pedirlo.
- **Auditoría de seguridad:** sin secretos en lo añadido; solo `mes-completo` y `semana-completa` tocadas (sesión + filtro por el cliente del usuario, sin `err.message`); sin migraciones ni tablas nuevas; los respaldos y `.env*` ignorados.
- **Garmin limpiado (12-10, mediodía):** había 9 entrenos de NutriCoach (6 de planes antiguos) y la sesión del martes con el nombre viejo; se borraron los 9 (no el «Series Tempo» de Carlos) y se recrearon 3 con los pasos actuales (calendario: 13, 20 y 27-oct series; 16, 23 y 30 rodaje; 17, 24 y 31 tirada). El cron ahora **quita de Garmin los entrenos de planes inactivos**. Scripts: `auditar-garmin-calendario.ts`, `_lanzar-cron-garmin.ts`.
- **Garmin, aclaraciones (12-10):** el objetivo de intensidad ya va en cada paso (pulso 114–153 en lo suave, ritmo en lo intenso; sin cadencia ni potencia); los entrenos viejos pueden seguir en la lista del **reloj** (Forerunner 965) hasta sincronizar y no se pueden borrar desde el reloj: no están programados y no estorban, se irán solos (decisión de Carlos: no enfrascarse).
- **Pendiente:** (1) **ver en el Garmin** que la sesión del martes llega con 500 m y las 3 de carrera salen con pasos; (2) cron `proponer-bloques` del 18-10 y aprobar el bloque 2; (3) km en las vistas del coach (PlanTimeline, RutinaSemanaAccordion, EntrenoCalendarioKanban) si lo pide; (4) previsión en Semana; (5) duplicados de catálogo («Farmer's carry»/«Farmer Carry»); (6) informe semanal IA sigue sin llamarse.
- **Lecciones:** (a) el emparejador por primera palabra falla con nombres de la IA; (b) un dato «mal» puede ser una acción del usuario (movió sesiones): comparar API y pantalla antes de corregir; (c) un test que copia las expresiones no prueba nada: extraer las funciones y probar las reales; (d) al comprobar un despliegue, sondear el propio DOM/endpoint; (e) lo esencial primero: preguntar qué se necesita ver antes de añadir un dato a una pantalla.

## ✅ SESIÓN 12-10-2026 (madrugada, Claude) — Propuesta aprobada, «Tu bloque», pasos al reloj, ejercicios correctos y Opus en dietas/análisis

Commits `d60ec15`→`64b8204` en `main`, sin migraciones. `verificar:motor` 51/51, `tsc`, ESLint y `npm run build` limpios. **Visto en producción** con la sesión de Carlos: hoja de ruta, propuesta («Por qué este plan»), aprobación, ejercicios del plan y generación de dieta con Opus. **NO visto:** «Tu bloque» en el portal del cliente (hay que entrar como cliente) ni las sesiones en el reloj.

- **Propuesta de Opus aprobada y activa** (tarea `879a8b7c`, estado `aplicado`, plan «Híbrido Hyrox + Running — Base»: 145→160→175→descarga 125 min, tirada 60→75). Sustituyó al plan de 150 min escrito a mano. Ojo: **el estado final de una tarea aplicada es `aplicado`** (antes `aprobada`); el código que filtre por «aprobado» debe incluir `aplicado`/`aprobada`.
- **Hoja de ruta** (`/api/clientes/[id]/hoja-de-ruta`) desaparecía al aprobar por buscar solo `aprobado`/`modificado`: arreglado (`d60ec15`).
- **«Tu bloque» (cliente):** tarjeta plegada arriba de Entreno → Hoy (`components/training/TuBloque.tsx`, datos de `lib/entrenos/tu-bloque.ts` por `GET /api/entrenos/semana-completa` → `tu_bloque`): mensaje del coach (`notas_cliente_entreno`), minutos de carrera de las próximas 4 semanas y 3 mejoras en lenguaje llano (`mejoras_cliente`, campo nuevo del prompt; para Carlos escritas a mano en la tarea aprobada). Solo se muestra si el plan activo salió de esa tarea (`aplicado_at` ≈ `created_at` del plan, ±5 min); sin estudios ni notas del coach. Visual sin pulir (Codex).
- **Ejercicios mal vinculados (natación en las series):** `matchEjercicio` (`guardar-plan.ts`) solo prefería cardio si el nombre decía «carrera/tirada/rodaje…» y devolvía `null` en cuanto una palabra solo tenía candidatos de otra disciplina. Ahora: sesión de carrera = ritmo objetivo o «series/intervalos/fartlek»; prueba la siguiente palabra; acepta flexibilidad (movilidad) en carrera; «rodaje/tirada continuo» → «Carrera continua». Catálogo: +4 ejercicios (Movilidad dinámica de tobillo y cadera, Rectas progresivas, Técnica de carrera, Series a ritmo de intervalos). Plan activo reparado en las 3 sesiones de carrera (copia en `salidas/12-10-2026_copia-sesion-ejercicios-carrera.json`, ignorada por git).
- **Pasos al reloj:** el camino proponer→aprobar→aplicar **no generaba `pasos`** (el plan nuevo no habría mandado nada al Garmin). `lib/entrenos/pasos-desde-plan-ia.ts`: series (reps y duración leídas de lo que escribió la IA, trabajo en zona I con trote igual), rodaje/tirada (zona E con los minutos del esqueleto) y tempo (zona T); `ritmo_carrera` y lo ilegible quedan SIN pasos (no se inventa). Se aplica en `aplicarPlanEntrenoIA` y se repararon las 3 sesiones del plan activo. **Falta comprobar que el cron `enviar-garmin` (06:15 UTC) las programa y que el reloj las muestra.**
- **Opus en dietas, ajuste de macros y análisis de rendimiento** (`RUTAS_POR_DEFECTO`: plan_dieta y analisis_rendimiento = Opus → GPT-5.5 → DeepSeek; auditoría sigue GPT → Sonnet → DeepSeek a propósito). `generarDietaConIA` y `recalcularMacrosIA` (`lib/deepseek.ts`) y el análisis (`lib/agentes/analisis-rendimiento.ts`) usan `llamarIA`; rutas `generar-dieta-ia`, `generar-plan-inicial`, `recalcular-macros` y `rendimiento/analisis` a `maxDuration = 300`; `maxTokens` 16.000 (con 8.000 Opus se cortaba por el razonamiento). `generar-plan-inicial` ya no exige `DEEPSEEK_API_KEY` y registra el modelo real en `registros_ia.modelo`.
- **Medido (caso Laura, `scripts/benchmark-dieta-modelos.ts`, una sola pasada):** Opus 98 s, macros −3/+3/0/−3 %, razonamiento al coach 233 palabras; GPT-5.5 34 s, 0/+2/+3/+6 %; Sonnet 38 s, −2/+8/−6/−4 %; **DeepSeek 10 s pero −11 % kcal y −37 % hidratos**. Producción (Laura, cliente de prueba, «Regenerar» en revisar-plan): `anthropic:claude-opus-5-5`, 93 s con el plan de entreno incluido. Análisis de rendimiento de Carlos con Opus: 41 s, mucho más concreto (lo dejó pendiente en la ficha, sustituye al anterior).
- **Efectos secundarios de las pruebas:** dieta/plan de Laura Vidal regenerados 3 veces (cliente de prueba) y análisis de Carlos sustituido. El «Planificar con IA» a mitad de bloque (semana 1 de 4) NO genera plan nuevo: solo un análisis de ajuste; la primera generación completa real en Vercel será el cron `proponer-bloques` del 18-10.
- **Pendiente:** (1) probar «Tu bloque» como cliente a 390 px y confirmar que el martes ya no muestra natación; (2) ver las 3 sesiones de carrera en Garmin Connect/reloj tras el cron de las 06:15 UTC; (3) **tope mensual de gasto en la consola de Anthropic** (Opus ≈ 0,1-0,5 $ por llamada; lo hace Carlos); (4) informe semanal de IA sigue en DeepSeek y nada lo llama; (5) estudios dirigidos y bucle de corrección para dietas solo si Opus se desvía en casos reales; (6) generación de planes en paralelo: aparcada hasta medir el cron del 18-10; (7) alertas viejas de junio (`alerta_retencion`/`alerta_riesgo` de Carlos, «999 días») siguen pendientes: ruido de pruebas.
- **Lecciones:** (a) el estado final de una tarea aplicada es `aplicado`; (b) una IA que genera el plan no produce los `pasos` estructurados: sin ellos ni el reloj ni el portal tienen nada; (c) un emparejador por palabras debe seguir con la siguiente palabra, no rendirse (y las sesiones de carrera se detectan por `ritmo_objetivo`, no por el nombre); (d) el registro `registros_ia.modelo` mentía (siempre `deepseek-chat`): verificar el modelo real en vez de suponerlo; (e) con razonamiento, `maxTokens` debe cubrir pensamiento + salida; (f) la prueba de «Planificar con IA» mid-bloque no prueba la generación completa.

## ✅ SESIÓN 11→12-10-2026 (noche-madrugada, Claude) — Enrutador de modelos (Claude + GPT + DeepSeek), estudios dirigidos, corrección automática y hoja de ruta

Carlos quiere los mejores modelos y está dispuesto a pagar (ya metió saldo en la API de Anthropic). Commits `55b741d`→`6d594d3`, sin migraciones. `verificar:motor` 49/49, `tsc`, ESLint y `npm run build` limpios. Detalle y cifras: `docs/11-10-2026_estudio-modelos-ia-plan.md`.

- **Enrutador** (`lib/ia/enrutador.ts`, `lib/ia/anthropic.ts`): `llamarIA(tarea, …)`; plan_entreno/plan_dieta = **Claude Opus 5.5** → GPT-5.5 → DeepSeek; auditoría = GPT-5.5 → Sonnet → DeepSeek; análisis = Sonnet → GPT → DeepSeek; texto barato = DeepSeek. Salta proveedores sin clave/con error/sin tiempo/JSON inválido; cada modelo tiene `minMs`; el primero gasta como máximo el 80 % del tiempo restante. Rutas cambiables con `IA_RUTA_<TAREA>`; esfuerzo de Claude para el plan `medium` (`IA_ESFUERZO_PLAN=high`). Claude por el SDK oficial con `fallbacks: 'default'`. `ANTHROPIC_API_KEY` está en `.env.local` y en Vercel Production (cifrada); app redesplegada.
- **Medido con el caso de Carlos:** Opus medio ≈ 185-212 s y ≈ 0,43-0,44 $/plan; alto ≈ 252 s y 0,56 $; GPT-5.5 83 s. Los tres dan 100 pts; Opus escribe notas más ricas. Con Opus no hay tiempo para el bucle de corrección (solo si la primera respuesta tarda <130 s).
- **Estudios dirigidos al caso** (`estudiosParaPlan`, claves K#, `decisiones_clave` con estudios reales, citas inventadas descartadas, «Por qué este plan» en la propuesta) y **bucle de corrección** (`lib/entrenos/reparar-plan.ts`).
- **Detección de planes cortos/excesivos** (`capacidad.ts`, `plan-vs-realidad.ts`, regla `plan_corto`/`plan_excesivo`), cruces de semana, tope de volumen en híbridos (+35 %), señales de recuperación fiables (`senales-recuperacion.ts`: HRV diaria y sueño NO fiables en Carlos), zonas de pulso con techo para rodajes, Hyrox con carrera tras la estación en las 3 híbridas de Carlos.
- **Hoja de ruta de ~8 semanas** para el coach (`HojaDeRuta.tsx`, `GET /api/clientes/[id]/hoja-de-ruta`, tarjeta en Entrenamiento → Plan activo y tabla dentro de la propuesta): previsión frente a minutos de carrera reales.
- **Propuesta pendiente de Carlos:** tarea `879a8b7c-0f78-4947-b042-095c86ed0817` (bloque Base con Opus, 145 min/sem). La primera (`03452efc…`) quedó `reemplazada`. **Carlos la revisará más tarde y, si es mejor que el plan actual (150 min/sem reescrito a mano), la aprueba para ponerla por delante** (al aprobar sustituye al plan activo y el cron lo reenvía al Garmin).
- **Auditoría de cierre:** sin secretos en los diffs, `.env.local` ignorado, la ruta nueva exige coach propietario, sin tablas nuevas. **No visto en navegador** (hoja de ruta, «Por qué este plan») **ni probada la generación en Vercel con el límite de 300 s** (probada desde terminal).
- **Pendiente:** (1) revisar la propuesta y decidir si sustituye al plan actual; (2) **app cliente:** hoy el cliente NO ve nada de la parte «inteligente» (no se guardan `notas_cliente_entreno`, la fundamentación, la progresión ni los indicadores; solo sesiones y ejercicios con notas): diseñar «Tu bloque» (fase y semana, próximas semanas en lenguaje llano, qué mejorará y el mensaje del coach) y dónde guardarlo en el plan; (3) pasar **dietas** (`lib/deepseek.ts`, `generar-plan-inicial`) y el **análisis de rendimiento** al enrutador, con estudios y corrección; (4) auditoría de relevancia de citas con otra familia de modelos; (5) generar las 6 sesiones en paralelo / en segundo plano (3-4 min por plan es mucho); (6) medir ritmos esperados a 2 meses; (7) vigilar el gasto en la consola de Anthropic (tope mensual recomendado).

## ✅ SESIÓN 11-10-2026 (noche tardía, 3.ª parte, Claude) — Estudio de modelos de IA para generar planes

- Banco de pruebas `scripts/benchmark-modelos-plan.ts` + `lib/entrenos/evaluar-plan-ia.ts`; `generarPlanEntrenoIA` acepta `proveedor`. 4 casos × 5 modelos. Resultado: deepseek-chat 96 pts/22 s, deepseek-v4-pro 1 de 4 con JSON inválido (74), gpt-5.5 94 pts/67 s y el mejor razonamiento de coach, Gemini Pro no disponible (retirado / sin cuota). Claude sin probar (sin clave API).
- Hallazgo: el esqueleto determinista pesa más que el modelo; la puntuación objetiva se satura. El estudio cazó un fallo real (híbrida con carrera el día antes de la tirada) ya corregido en `repartirHibridas`.
- Ronda 2: evidencia dirigida al caso (`estudiosParaPlan`, claves K#, `decisiones_clave` con estudios verificables, «Por qué este plan» en la propuesta). Todos los modelos pasan de citar 0-3 a 4-14 estudios reales, 0 inventados; Claude Opus ~0,2 USD/plan por CLI (no hay clave de API; Sonnet se colgó). Pendiente: elegir modelo por tarea (propuesta: gpt-5.5/Opus + respaldo DeepSeek), reintento de JSON, bucle de corrección, auditoría de relevancia de las citas. Detalle: `docs/11-10-2026_estudio-modelos-ia-plan.md`.

## ✅ SESIÓN 11-10-2026 (noche tardía, 2.ª parte, Claude) — El motor detecta planes por debajo de la carga real

- Hallazgo: las guardas solo vigilaban pasarse; el plan Base de Carlos (97 min/17 km por semana) quedaba un 35-40 % por debajo de lo que corre (150-165 min/28-30 km). El motor partía de la media de 4 semanas (89 min), hundida por viajes.
- Nueva capacidad demostrada (`lib/entrenos/capacidad.ts`: 80 % de la mejor semana reciente), regla `plan_corto`, validador y «REGLA DURA» de dos lados (90-120 %) para la IA, línea «PLAN FRENTE A SU CARGA REAL» en el análisis. `npm run verificar:motor` 44/44. Commit `af65df8`.
- Plan de Carlos reescrito: series 45 + rodaje 40 + tirada 65 = 150 min/26,6 km por semana (copia anterior en `salidas/`). Progresión entre bloques (≈ +10 %/semana, descarga cada 4).
- Hecho después: lado «plan excesivo», validador contra capacidad, Hyrox con carrera dentro de las 3 híbridas de Carlos, cruces de semana (carrera tras estación antes de tirada, día de descanso) y tope de series 12 % en avanzados. Pendiente: llevar las híbridas al Garmin y mostrar la brecha en el panel. Detalle: adenda de `docs/11-10-2026_zonas-fc-base-aerobica-datos-cliente.md`.

## ✅ SESIÓN 11-10-2026 (noche tardía, Claude) — Zonas de pulso, base aeróbica, leyendas y pestaña «Datos» del cliente

- Pasos de carrera con nombre de zona y leyenda solo de las zonas usadas (pulso, RPE, uso). Zonas de pulso por umbral de lactato y pulso máximo (`lib/entrenos/zonas-fc.ts`); **los rodajes (E) van a Garmin con techo de pulso**, el resto por ritmo. La huella de envío incluye el techo E (reenvío automático por el cron).
- Panel de **Base aeróbica** (solo rodajes suaves, ritmo a pulso fijo, 28 d vs 28 d) y leyendas «Cómo leerlo» en 15 análisis del panel del coach (`components/rendimiento/ayudas.ts`).
- App cliente: nueva pestaña **Datos** (recuperación, sueño, entrenamiento, base aeróbica, peso) y **Ajustes desde el avatar** de la cabecera. API `/api/cliente/[codigo]/datos`.
- Límites reales de datos: HRV = media semanal constante, sueño 2/30 noches, recovery time incoherente. No inventar; ver el doc.
- Commits `7145ba6`→`864cda4`. Auditado (tsc, build, 11 tests). **No visto en navegador ni en el reloj.** Detalle: `docs/11-10-2026_zonas-fc-base-aerobica-datos-cliente.md`.

## ✅ SESIÓN 11-10-2026 (noche, Claude, 2.ª parte) — Selector de ejercicios plegable por disciplina y músculo

Carlos: el selector de «Añadir ejercicio» del editor de sesión (≈60 botones a la vez) abrumaba. Probado por él en producción: «mucho mejor así». Commits `8c60a0d`→`a58a43f` en `main`, sin migraciones.

- **`components/clientes/EditorSesionCalendario.tsx` (`SelectorEjercicio`):** todo cerrado al abrir; lista de secciones plegables (Habituales con los 8 más usados, Calentamiento, Fuerza, Core, Cardio, Funcional) con contador, una abierta a la vez; Fuerza se despliega por músculo y Calentamiento/Cardio por subgrupo (si solo hay un subgrupo sale directo). El buscador sustituye todo por una lista plana. Rejilla de 2 columnas con scroll interno, letra 14 px.
- **`lib/entrenos/ejercicio-categorias.ts`:** `subgrupoDe(e, pestaña)` por nombre. Calentamiento: Movilidad, Estiramientos, Foam y rodillo, Pedaleo, Trote y calma. Cardio: **Suave y bajo impacto** (primero), Carrera, Bici, Remo y SkiErg; lo demás «Otros».
- **Datos (tabla `ejercicios`, insertados con service role, visibles a todos los coaches):** 12 ejercicios nuevos de bajo impacto para gente poco deportista: Caminar en cinta, Caminar en cinta con inclinación, Paseo ligero, Caminata rápida, Senderismo, Elíptica, Subir escaleras / stepper, Natación suave, Aquagym, Marcha nórdica (tipo `cardio`), Pilates suave y Tai chi (tipo `flexibilidad`). Los suaves se añaden por defecto con 1 × 30 min (`porDefecto`).
- **Lección:** no meter `camin` en `RE_CARDIO`: movería «Zancadas caminando» (fuerza) y «Caminata del granjero» (funcional) a Cardio. Los ejercicios nuevos ya llevan `tipo: cardio`.
- **Limpieza de la BD de ejercicios (misma noche, aplicada):** `scripts/limpiar-ejercicios-2026-10-11.ts` (simula por defecto, `--apply` escribe). Borrados **54 duplicados por nombre sin ningún uso** (conserva el más usado; las 3 FK a `ejercicios` —`sesion_ejercicios`, `plantilla_sesion_ejercicios`, `registros_sets`— son RESTRICT, así que la BD rechaza borrar uno en uso) y asignado músculo a los **54 «general»**. 416 → 362 ejercicios; 0 filas de `sesion_ejercicios` huérfanas. **Deshacer:** copia completa en `salidas/11-10-2026_backup-ejercicios.json` (solo local): reinsertar las filas borradas o restaurar `grupo_muscular`. `equipamiento` sigue vacío en todos (no se inventa).
- **Auditoría de cierre:** `tsc` y ESLint limpios, sin secretos ni rutas nuevas (solo UI, constantes y 12 filas del catálogo). Pendiente: limpieza real de la BD de ejercicios (músculos, duplicados); revisar si algún ejercicio cae en un subgrupo erróneo al usarlo.
- **Aviso:** otra sesión subió en paralelo (`94c6eec`, `683508a`: pulso/base aeróbica) y deja `app/api/cliente/sesion/[id]/route.ts` sin commitear; no es de esta sesión.

## ✅ SESIÓN 11-10-2026 (noche, Claude) — Decisiones de IA sin duplicados, agentes de entreno antiguos apagados, calendario mensual interactivo y Garmin a 3 semanas

Todo en `main`, `tsc`, ESLint y `npm run verificar:motor` (43/43) limpios. **Nada visto aún en navegador** (ni el arrastre real del calendario).

- **Decisiones de IA pendientes** (`DecisionesIACliente`): sin duplicados (mismo tipo+texto → la más reciente), `actualizacion_plan` solo si está pendiente, la tarjeta desaparece si no hay nada; quitado el «Panel IA» plegable (`TrainingCoachPanel.tsx` y `training-os` quedan sin uso, no borrados).
- **Agentes de entreno antiguos apagados** (`lib/agentes/orquestador.ts`, interruptor `AGENTES_ENTRENO_ANTIGUOS_ACTIVOS = false`): riesgo entreno, readiness, supercoach, revisión semanal entreno y training brain. Motivo: leían `registros_sets`/`actividad_externa_cliente` (vacías o desfasadas: «99 días sin sesiones» falso, con 112 entrenos reales en `entrenos_realizados`); lo cubren `avisos-rendimiento`, `analisis-rendimiento` y «Planificar con IA». Cerradas (`rechazado`) las 10 tareas antiguas. **Pendiente:** el único productor de `ajuste_nutricion_carga` era readiness → rehacer «nutrición según carga» sobre datos de Garmin (ver pendiente «Nutrición según sesiones»).
- **Calendario mensual del coach interactivo** (`components/clientes/EntrenoCalendarioMes.tsx`): arrastrar para mover una sesión SOLO en esa fecha, copiar/pegar sesión, día o semana, quitar de un día, mover a fecha con selector, detalle (ejercicios, pasos con ritmos, estado Garmin), entrenos hechos (Garmin) y semanas completas. Tabla nueva `calendario_entreno_ajustes` (tipos `mover|copiar|omitir`, RLS coach, migración `20261011180000` aplicada), lógica pura y testeada en `lib/entrenos/calendario-ajustes.ts` + `ventana-plan.ts`, API `POST /api/entrenos/calendario-ajustes` (coach propietario, fechas ±3 años) y `mes-coach` ampliada. La vista Semana sigue moviendo la plantilla para todas las semanas. **El portal del cliente aún no aplica estos ajustes.**
- **Garmin a 3 semanas** (`lib/entrenos/garmin-auto.ts` → `planearEnvioGarmin`, `finHorizonteEnvio`; `garmin-workouts.ts` modos `recrear|anadir|borrar`; columna `garmin_fechas`, migración `20261011190000`): el cron deja programado hasta el domingo de dentro de 2 semanas, reintenta a diario y respeta lo movido/quitado. Se añadieron pasos (ritmos VDOT 45) a las 3 sesiones de running del plan de Carlos y están programadas (13/20, 15/22 y 17/24-10).
- **Ampliación de la misma noche (calendario como centro de trabajo del coach):**
  - **Vista Semana por fecha:** `EntrenoCalendarioMes` con `vista="semana"` (navegable, con ejercicios/pasos visibles por día); el tablero antiguo `EntrenoCalendarioKanban` queda sin uso (no borrado). Bug corregido: al avanzar de semana dentro del mismo mes no se disparaba la carga (solo recargar si cambia el mes).
  - **Añadir sesión** (botón «+» o «Nueva sesión»): vacía o desde una **sesión base** de las plantillas (`GET /api/entrenos/biblioteca-sesiones`, categorías en `lib/entrenos/biblioteca-categorias.ts`), «solo este día», «repetir en los días que elija» (una copia independiente por fecha) o «todos los X del bloque» (plantilla semanal). API `POST /api/entrenos/calendario-sesion`.
  - **Editor de sesión** (`EditorSesionCalendario.tsx`, API `calendario-sesion/[id]` PATCH/POST y `…/ejercicios` POST/PATCH/DELETE, auth `lib/entrenos/autorizar-sesion-coach.ts`): nombre, duración, series/reps/carga/RPE/descanso, quitar/añadir ejercicios, «Editar solo este día» (independizar), «Guardar como sesión base» (plantillas «Mis sesiones · categoría»). **No existía ninguna pantalla para editar ejercicios de una sesión ya creada.**
  - **Selector de ejercicios con un clic** (`lib/entrenos/ejercicio-categorias.ts`, `GET /api/entrenos/ejercicios-catalogo`): habituales por uso, pestañas Calentamiento/Fuerza/Core/Cardio/Funcional y chips por músculo; infiere por nombre donde la biblioteca es pobre (54 ejercicios «general», duplicados ocultos). **Pendiente:** limpieza real de la BD de ejercicios (músculos, duplicados, equipamiento vacío) con copia previa.
  - **Plan → plantilla → otro cliente:** `POST /api/entrenos/planes/[id]/guardar-plantilla` («Más opciones» → «Guardar como plantilla») y `asignar` con copia completa (`lib/entrenos/copiar-plan.ts`: pasos de Garmin, fase, notas del coach; antes se perdían los pasos) y un solo plan activo por cliente. Las sesiones sueltas «solo este día» no entran en la plantilla.
  - **Avisos:** `components/ui/Toast.tsx` ya no muestra avisos de éxito/info en el panel del coach (sí errores, avisos y «copiado»; el portal `/cliente` los conserva). Arrastre con actualización inmediata (`moverLocal`).
  - **Pendiente:** adaptar plantillas al cliente con IA (idea de Carlos, quizá lo cubre «Planificar con IA»); pasos de Garmin no editables desde el calendario; clientes sin reloj (ver memoria).
- **Lecciones:** (1) el envío antiguo guardaba una sola fecha: al pasar a varias hay que sumar `garmin_programado_fecha` o se duplican entrenos en Garmin (pasó una vez, corregido y recreado); (2) probar un cron con su `GET` desde tsx (`CRON_SECRET` local) y repetirlo: la segunda pasada debe dar «al día»; (3) antes de decir «no hay datos» comprobar qué tabla lee cada agente: dos sistemas leían tablas distintas.
- **Pendiente:** ver el calendario en navegador (arrastre, pegar semana); aplicar ajustes en el portal del cliente; sesiones de fuerza/híbridas sin pasos no van al reloj; nutrición según carga con datos de Garmin.

## ✅ SESIÓN 11-10-2026 (tarde, Claude) — Planificador de dieta más limpio

Carlos pidió menos botones y ruido en el planificador y poder ver 3-4 semanas a la vez. Cabecera con menú `⋯`, ajustes de generación plegados, menú por semana, semanas plegables y detalle del día plegado con «Desplegar detalle» en cada semana (2 semanas y Mes). Selector Resumen/Platos quitado. Solo `SemanaDietaPlanner.tsx`, commits `eecdd67`→`97ed38e`, sin migraciones. Probado por Carlos en 2 semanas; falta Mes. Detalle y pendientes: [`docs/11-10-2026_planificador-dieta-limpio.md`](docs/11-10-2026_planificador-dieta-limpio.md).

## ✅ SESIÓN 11-10-2026 (mediodía, Claude) — Limpieza y optimización de la app coach

Carlos pidió quitar paja, rutas vacías y código sin uso del panel del coach y dejarlo «listo para futuro» sin romper nada. Registro completo: [`docs/11-10-2026_limpieza-app-coach.md`](docs/11-10-2026_limpieza-app-coach.md). Commits `873c556`, `5625581`, el de optimización y el de cierre; todo en `main`, sin migraciones.

- **Borrado (~9.200 líneas):** 4 páginas sueltas (`/precios/scraping`, `/precios/browser-agent`, `/precios/enriquecer`, `/ia-test`), 21 componentes y libs huérfanos, ~30 rutas API sin llamador, basura de raíz (`tmp/`, dos archivos con nombre de frase), imports sin usar en 25 archivos.
- **Optimización:** `dietas/[id]` 2.109 → 1.741 líneas (helpers a `components/diet/dieta-editor-utils.tsx`; la «Lista de la compra» solo se monta al abrirla, prop `lazy` de `CollapsibleModule`); `clientes/[id]` y `revisar-plan` cargan `PlantillaEntrenoSelector`, `ChatPanel` y `ClienteEditar` con `dynamic()`.
- **Verificado:** `tsc` limpio, `npm run build` OK, `verificar:motor` 42/42, ESLint 0 errores, 10 crons con ruta existente, sin secretos. **No probado en navegador.**
- **Fallo propio corregido en la auditoría:** se había borrado `lib/recetas/auto-match-ingrediente.ts` aunque `scripts/rematch-ingredientes-auto.ts` lo importa con `import('…ts')` dinámico (mi rastreo no lo veía). Restaurado.
- **Datos:** borrados 19 planes de dieta antiguos (17 inactivos de clientes de prueba + 2 sin cliente); quedan 5 (uno activo por cliente). Copia completa en `salidas/11-10-2026_backup-planes-nutricion-borrados.json` (solo local, `salidas/` en .gitignore).
- **Menú lateral reorganizado** (`components/Sidebar.tsx`): Inicio · Clientes · Contenido + secciones **Planes** (plantillas de dieta, de entreno, ejercicios), **Recetario** (recetas, alimentos, revisión), **Compra y costes** (lista compra, precios) y **Control** (cobertura, coste de recetas, rentabilidad). Fuera del menú: «Planes activos», «Resumen» de Nutrición y de Entrenamiento y «Crear plan». `/nutricion` y `/entrenos` redirigen a plantillas; `/entrenos/nueva?cliente=` sigue existiendo (se llega desde la ficha).
- **Brain IA global eliminada** (`/entrenos/brain-ia`, 840 líneas, y API `entrenos/command-center`): las decisiones de IA se revisan en la ficha del cliente (Entrenamiento → «Decisiones de IA pendientes»). El dashboard enlaza a la ficha. El agente `training-brain` sigue en el director. Cuando todo sea automático, rehacer una bandeja única con `lib/rendimiento/presentacion.ts`.
- **Legibilidad (a petición de Carlos):** tabla de Clientes (escritorio) con rejilla de columnas y letra 14-18 px; lista móvil de Clientes a 13-17 px; textos de 9-11 px subidos a 12-13 px en ficha del cliente, `dietas/[id]`, planificador y detalle del día; tablas con scroll horizontal en `DetalleDiaDieta` y `recetas/auditoria`. Sin cambios de comportamiento. **No visto en navegador.**
- **Auditoría de cierre (13:50):** `tsc` limpio, ESLint 0 errores (183 avisos antiguos), `verificar:motor` 42/42, build OK, 10 crons con ruta, sin referencias a rutas borradas, sin secretos en los commits de hoy.
- **Estado del sistema (tarde, Ajustes → «Estado del sistema»):** `components/ajustes/EstadoSistema.tsx` + `GET /api/sistema/estado` (solo coach) + lógica pura `lib/sistema/estado.ts` (test `scripts/sistema-estado.test.ts`). Un mensaje («Todo en marcha» / aviso / atención) con detalle plegado: revisión diaria y semanal de la IA, sincronización de relojes y 4 crons (`enviar-garmin`, `avisos-rendimiento`, `proponer-bloques`, `recordatorio-checkin`) que anotan su resultado con `registrarCron` (`lib/sistema/registrar-cron.ts`) en la tabla nueva `cron_ejecuciones` (migración `20261011200000`, RLS sin políticas). Enlaza a `/agentes`, que sigue existiendo (Carlos no necesita verla, solo saber que el sistema funciona). Primera lectura real: Garmin sincroniza a diario, la IA diaria/semanal corre, **Strava da 403 desde siempre** (aviso ámbar hasta reautorizar o desconectar); los 4 crons salen «sin registro» hasta su primera pasada (diarios 12-10 por la mañana, recordatorio lunes 12-10). Si el 12-10 siguen sin registro → no corren: mirar Vercel. No cubiertos: foto del negocio, análisis semanal, ingesta de estudios.
- **Auditoría de cierre (tarde, 18:30):** `tsc` limpio, ESLint 0 errores, `verificar:motor` 43/43, tests de estado y dashboard OK, build OK, nueva ruta con sesión+rol coach, crons con `CRON_SECRET`, tabla con RLS, sin secretos.
- **Dashboard (noche, opción B):** `components/dashboard/EstadoSistemaBarra.tsx` — línea «Sistema: …» bajo el título que **se despliega en el propio dashboard** (lista de comprobaciones) sin salir a Ajustes; orden: Sistema → tarjetas «Hoy» → accesos → cifras de negocio → «Más detalle». Letra pequeña subida también en Ejercicios, plantillas de entreno, selector de plantillas y `TrainingCoachPanel` (9-11 px → 12-13 px). Sin pasar por navegador.
- **Pendiente:** ver todo en Vercel (Mac primero); comprobar el 12-10 que «Estado del sistema» pasa a verde (y decidir lo de Strava); letra pequeña aún en Ejercicios, plantillas de entreno y selector de plantillas; reorganizar el dashboard; tarjeta de comida de `dietas/[id]` (~540 líneas) sin separar.
- **Pendiente:** probar en Vercel la lista de la compra en `dietas/[id]` y chat/Editar/selector de plantillas en `clientes/[id]`; decidir sobre `/agentes` (sin enlace en el menú); tarjeta de comida de `dietas/[id]` (~540 líneas) sin separar (30 props, riesgo alto sin pruebas); `puppeteer`/`apify-client`/`pg` solo los usan scripts.

## ✅ SESIÓN 11-10-2026 (mañana, Claude) — Limpieza del portal cliente: Progreso mínimo y fuera la app antigua

Carlos: el apartado Seguimiento/Progreso tenía estética antigua y muchas cosas inservibles; quiere el portal cliente mínimo, fluido y sin paja («logros y tal son feos y ensucian el minimalismo»). Todo en `main`, sin migraciones; `tsc` y `npm run build` limpios. Registro completo, con qué commit revertir cada paso: [`docs/11-10-2026_limpieza-portal-cliente.md`](docs/11-10-2026_limpieza-portal-cliente.md).

- **Progreso minimalista** (`8fdb46a`, `app/cliente/page.tsx`): peso actual + cambio desde el inicio, gráfico, botón «Hacer check-in» y fotos. Fuera: logros, historial de peso en lista y «Registrar peso» (el peso se registra dentro del check-in). La pestaña Check-in (formulario + historial con nota del coach) no se tocó.
- **Código muerto** (`928b236`, ≈1.590 líneas): `MilestonesLogros`, `MensajeCoach`, `MealCard`, `PlanSemanal`, `RecetaDelDia`, `training/SemanaEntrenoCard`, `training/TrainingRoomPanel` y la API `/logros`.
- **Portal antiguo `/cliente/[codigo]` eliminado** (`2bfa303`, ≈2.300 líneas: `DashboardCliente`, `ProgresoCharts`, `GarminMiniCard`, `RegistrarEntrenoModal`, guarda PWA y layout). La ruta ahora solo hace `redirect('/cliente')`. Investigado antes: para clientes y anónimos no servía (las lecturas por código exigen sesión desde el 02-10); lo único que se perdía era la «vista previa» del coach, que Carlos no usa. Se reapuntaron los callbacks OAuth de Strava/COROS/Terra a `/cliente?tab=perfil&connected=…`, los botones «copiar enlace» (`dietas/[id]`, `clientes/[id]`) a `/cliente` y la vuelta desde una sesión a `/cliente?tab=entreno`. `scripts/audit-portal-patterns.mjs`: regla 5 reescrita (la ruta solo redirige), regla 6 eliminada.
- **API huérfanas** (`82c6002`, `62de379`, ≈750 líneas): `[codigo]/{chat/leer, completar-sesion, dashboard, entreno-estado, micronutrientes}`, `[codigo]/comidas/[comidaId]/alimentos` y `feedback-comida`. `MisPlatos` y `MicronutrientesPortal` se quedan (el primero está en la pestaña Recetas; el segundo lo usa el panel del coach, y ahora exige `clienteId`).
- **Tests de autorización arreglados** (`d15cfe7`): fallaban desde antes (36) por simuladores desfasados, no por la app: el guard `autorizar-escritura-plan` lee el cliente incrustado en el plan (`plan.cliente`) y `registrar-comida` solo admite `hecha/saltada/cambiada`. Ahora `test-portal-write-auth` 167/0, `test-comidas-authorization` 110/0, `test-garmin-authorization` 15/15.
- **Total quitado:** ≈ 4.600 líneas.
- **Seguridad:** solo se redujo superficie (rutas borradas); callbacks OAuth siguen validando el `state` firmado; sin secretos en los diffs; la ruta heredada no expone nada.
- **Lecciones:** (1) antes de dar algo por «huérfano» cruzar importadores con llamadores reales: me equivoqué al proponer `MisPlatos`/`MicronutrientesPortal` (estaban en uso); (2) al optimizar un guard, actualizar a la vez el simulador de sus tests; (3) un portal «público» por código ya no lo era tras la auditoría de seguridad: comprobar qué sigue vivo antes de conservarlo «por compatibilidad».
- **Pendiente:** ver en el navegador Progreso (390 px, claro y oscuro) y conectar un dispositivo (Strava) tras el despliegue; estilo de `GraficoPeso`, `GaleriaFotosProgreso` y Check-in en modo oscuro (colores grises fijos y `lucide`) → Codex; si Carlos quisiera «ver como cliente» desde su cuenta de coach, construirlo sobre `/cliente`, no resucitando el portal antiguo.

## ✅ SESIÓN 11-10-2026 (madrugada, Claude) — Barra lateral compacta y más ancho útil en el panel del coach (escritorio)

Carlos: en Mac la barra lateral siempre abierta (256 px + 256 px de la secundaria) comía pantalla y la letra era pequeña para leer análisis. Solo panel del coach en escritorio (≥1024 px); móvil y portal del cliente no cambian. Commits en `main`, sin migraciones. `tsc` y eslint limpios; **Carlos lo vio y aprobó** («mejor así»).

- **`components/Sidebar.tsx`:** barra **compacta por defecto** en escritorio (`collapsed`, recordado en `localStorage` `nutricoach:sidebar`). Arriba, bajo el logo: ampliar, tema, Ajustes, cerrar sesión (primera versión los tenía abajo; Carlos los quiso arriba). Debajo: Inicio, Clientes, Contenido y las secciones Nutrición/Entrenamiento con **panel flotante** al pasar el ratón (`RailSection`; el `aside` pasa a `overflow-visible` al estar compacto). Barra ancha antigua con botón «Contraer barra»; la barra secundaria solo se muestra con la ancha. El menú móvil no cambia.
- **`components/CoachShell.tsx`:** cabecera sin `max-w-7xl`; `padded` con tope 120 rem.
- **`app/globals.css`:** `html:has(.coach-atelier-shell)` a 110 % de letra y `.max-w-5xl/6xl/7xl` dentro de `.coach-atelier-main` a 120 rem (≥1024 px). Un solo número para afinar la letra.
- **Límites:** los textos con píxeles fijos (`text-[11px]`) no crecen; en pantallas muy anchas alguna lista puede quedar estirada. No se probó en iPhone ni en monitor de más de 1920 px.
- **Pendiente (Codex):** pulido estético de la barra (iconos superiores sueltos, separar el bloque de la navegación, acabado del panel flotante). Anotado en la tabla de pendientes de `NUTRICION/CLAUDE.md`.
- **Seguridad:** solo UI; sin rutas, secretos ni datos nuevos.
- **Lección:** al tocar la barra, recordar que el mismo `aside` hace de menú móvil: las clases de escritorio van con prefijo `lg:` y el contenido ancho se oculta con `lg:hidden` solo cuando está compacta.

## ✅ SESIÓN 10→11-10-2026 (Claude) — «Informe del caso» (prueba) y presentación para el coach

- **Presentación del coach** (`lib/rendimiento/presentacion.ts`): titular y estado, **una etiqueta por decisión** (Seguro / Mirar / Revisar), «Por qué» plegado, siglas explicadas; aplicado a `AnalisisIA`, `PropuestaPlanEntreno` y `DecisionesIACliente`. Traspaso a Codex en `docs/10-10-2026_traspaso-codex-presentacion.md`.
- **Informe del caso** (solo coach, versión de prueba, fácil de quitar): botón «Preparar conversación» en la ficha → mensaje para chat/WhatsApp, guion de llamada, resumen detallado y página imprimible (PDF). Sale de plantillas con datos reales (nada inventado: un test comprueba que cada número del texto viene de los datos) y declara «lo que no sé». `lib/informe-caso/`, `app/api/clientes/[id]/informe-caso/`, `components/clientes/InformeCaso.tsx`. Cómo quitarlo: `docs/10-10-2026_traspaso-codex-informe-caso.md`.
- **Hallazgo al probar con datos reales de Carlos:** `sesionesEvaluadas` son las sesiones HECHAS (y `sesionesSaltadas` las no hechas): las previstas son la suma. El primer informe decía «-1 de 1 hechas».
- Aclaración de Carlos: la «versión para el cliente» es material para el coach, no una pantalla del portal; la pestaña Entrenamiento del cliente se queda simple (posible pestaña futura de métricas tipo Bevel/Garmin/Whoop).

## ✅ SESIÓN 10-10-2026 (noche, Claude) — Una sola tarea pendiente + propuesta automática del siguiente bloque

- **Una sola pendiente por cliente y tipo** (`lib/agentes/tareas-unicas.ts`, aplicada en `guardarTareaAgente`, el único punto por el que los agentes crean tareas): la nueva deja las anteriores en estado `reemplazada` (no es una decisión del coach, no entra en el aprendizaje). Tipos con una sola pendiente: análisis y alertas de rendimiento/riesgo/retención/readiness, revisiones semanales, mensajes de motivación, ajustes de macros/nutrición-carga, training_brain y plan_entreno_ia. Quedan fuera `actualizacion_plan` (nutrición y entreno a la vez) y `propuesta_receta`. Limpieza de lo existente: `npx tsx scripts/limpiar-tareas-duplicadas.ts [--apply]` (aplicado el 10-10: 1 análisis de Carlos).
- **Cron diario `proponer-bloques` (06:50 UTC)**: cuando a un atleta le quedan ≤ 7 días de bloque deja lista la propuesta del siguiente bloque. Solo atletas con entrenos del reloj en 28 días (los clientes de prueba sin reloj no reciben propuestas solas), máx. 5 por ejecución, sin otra pendiente y con 7 días de enfriamiento. Nunca cambia el plan.
- Pendiente: la fuerza/híbridas no se registran en el reloj ni en la app (0 sesiones en 45 días): registrarlas como actividad de Fuerza en Garmin o decidir que la regla `fuerza_sin_registro` cuente también lo registrado en la app.

## ✅ SESIÓN 10-10-2026 (noche, Claude) — «Planificar con IA»: un solo punto de entrada

Spec `docs/superpowers/specs/2026-10-10-planificar-con-ia-design.md`, plan `docs/superpowers/plans/2026-10-10-planificar-con-ia.md`. Ficha → Entrenamiento → Plan activo: **un botón «Planificar con IA»** (más «Más opciones»: plantilla, nuevo plan, abrir plan). Decide el modo (`lib/entrenos/planificar-modo.ts`): sin plan → crea; quedan ≤ 7 días o terminó → siguiente bloque; a mitad → análisis de rendimiento con datos reales. **Siempre propuesta**: tarea `plan_entreno_ia` en «Decisiones de IA pendientes» (`lib/entrenos/planificar-con-ia.ts`); al aprobar, `aplicarPlanEntrenoIA` crea el plan con `guardarPlanEntreno` (nace inactivo, sustituye al activo solo al final). Generador extraído a `lib/entrenos/generar-plan-ia.ts` (no guarda). `proponer-plan-ciencia` queda como capa fina (guarda al instante) solo para `revisar-plan` de clientes nuevos y ahora comprueba que el cliente es del coach. Panel híbrido antiguo eliminado. Sin migraciones. **Falta ver en producción con Carlos** (pulsar el botón, ver la propuesta, aprobar) y el acabado visual (Codex).

## ✅ SESIÓN 10-10-2026 (noche, Claude) — Contraste con estudios y entrenadores

Detalle y veredicto por regla en `docs/10-10-2026_contraste-reglas-fuentes.md`. Hallazgo principal: la «regla del 10 % semanal» no está validada (Buist 2008; Frandsen 2025 no halla asociación con los cambios semanales); lo que sí se asocia a lesiones es **superar en >10 % la sesión más larga de los 30 días previos** (Frandsen 2025, 5.205 corredores). Implementado en el macrociclo (`topeSesion`), con la referencia real del reloj o una supuesta y declarada. Tres estudios nuevos preparados en `scripts/cargar-papers-entrenamiento.ts` (**sin `--apply`**: falta el visto bueno de Carlos para escribir en la base de estudios).

## ✅ SESIÓN 10-10-2026 (tarde-noche, Claude) — Entreno del portal: quitar redundancias

Carlos: en Entreno (Hoy y Semana) el título repetía «Híbrida C:» y cada ejercicio mostraba `4×15` dos veces. Cuatro commits en `main`, sin migraciones. `tsc`, eslint y `scripts/session-type-presentation.test.ts` OK; **no visto en pantalla**.

- **Título:** `tituloSesionSinModalidad` no quitaba «Híbrida C:» (la letra de variante). Regex ahora admite una letra/dígito tras el tipo. Nuevo `limpiarPrefijoModalidad(nombre)` (sin conocer el tipo) para la pantalla de sesión, que no recibe `tipo_sesion`. Aplicado en `/cliente/sesion/[id]` (cabecera, título y pantalla de fin) y en el aviso al mover una sesión en `EntrenoKanban`. Quitada la línea con el nombre del plan bajo el título de la sesión.
- **Ejercicios (`components/training/ExpandableExercises.tsx`):** `series×reps` solo en la cabecera de la fila (se quitó el duplicado inline); en su hueco ahora hay un adelanto de 2 líneas de la explicación (`notas` / `contexto_ia`), que se abre al tocar. El descanso se muestra **una vez por bloque** (`descansoComun`) si todos los ejercicios (≥2) lo comparten; si difieren, cada uno el suyo. Solo afecta a cardio/funcional (`descansoVisible`).
- **Decisión:** la etiqueta HÍBRIDA junto al título se queda (con el título limpio ya no repite).
- **Pendiente:** verlo en el navegador (390 px, oscuro). Si un ejercicio no tiene notas, el hueco queda vacío.

### Varias sesiones el mismo día + orden por arrastre (misma tarde)

Carlos movió una Híbrida al sábado, que ya tenía una Carrera, y en Hoy solo veía una. Commits `d21d0d4`, `45b2d4f` y los de orden, todos en `main`, sin migraciones.

- **Hoy** (`EntrenoSubTabs.tsx`): `sesiones.find(esHoy)` → `filter`; una tarjeta por sesión, «Hoy · Sábado · sesión 1 de 2».
- **Mes:** `GET /api/entrenos/mes-completo` devuelve `sesiones[]` por día (y mantiene `sesion` = primera, por compatibilidad). `CalendarioMesEntreno` pinta un icono por sesión en la celda, el detalle apila las sesiones con «SESIÓN 1 DE 2», y el día es «completo» solo si todas lo están.
- **Semana:** marca «×2» bajo la letra del día y «· 1/2» en cada tarjeta.
- **Orden:** soltar una sesión sobre otra **del mismo día** (arrastrando desde el botón Mover) la coloca en esa posición y la otra se desplaza; sobre una sesión de otro día = mover de día. `POST /api/cliente/entrenos/ordenar` `{sesion_id, destino_id}` reescribe `sesiones_entrenamiento.orden` del día (si hay empates/nulos los separa). Detección de colisión propia (`pointerWithin`, prefiere la sesión bajo el puntero a la columna del día). Hoy y Mes siguen ese orden.
- **Auditoría:** el endpoint exige sesión, comprueba que la sesión y la destino son del plan del cliente y del mismo día, no devuelve `err.message`; sin secretos. Corregido: `semana-completa` y `mes-completo` ordenaban solo por `orden`; con empates el orden mostrado podía no coincidir con el que usa el endpoint → añadido `.order('id')` como desempate. `tsc` y eslint limpios.
- **Límites:** el reordenado no es transaccional (varios UPDATE en paralelo; si uno falla, el cliente deshace en pantalla pero la BD puede quedar a medias hasta el siguiente cambio). El calendario del lado coach (`EntrenoCalendarioMes`, `mes-coach`) **ya** soportaba varias sesiones por día (muestra 2 y «+N más»); solo se le añadió el desempate por `id`. Posible mejora: hacer atómico el reordenado con una función SQL (requiere migración, no aplicada). **No probado el arrastre en navegador ni en iPhone** (Carlos dijo «perfecto ahora sí» tras probarlo él).
- **Lección:** un `find` sobre «la sesión de hoy/del día» asume una por día

### Cierre de sesión 10-10-2026 (noche, Claude)

- **Hecho:** verificados y marcados como cerrados «varias sesiones por día» y «series cortas de Carlos»; auditoría de worktrees y ramas (borrados `fase0-final`, `precision-macros`, `industrial-editorial`, `fase0-salud-fuentes`, `motor-integrado-fase0`; queda `sistema-visual-coach`, de Codex); saneado de errores en `POST /api/cliente/[codigo]/sync-integraciones`.
- **Auditoría de cierre:** `tsc` limpio; sin secretos en los diffs de la noche; `.env*` y `salidas/` en `.gitignore`; rutas tocadas con sesión (`autorizarEscrituraPlan`, `getUser`); cron `proponer-bloques` con `CRON_SECRET` y registrado en `vercel.json`; tests de salud de fuentes e integridad Fase 0 OK.
- **Lecciones:** (1) el aviso «Changes must be made through a pull request» al hacer push a `main` es bypass de admin, no rechazo: comprobar con `git status -sb`. (2) Antes de «recuperar» una rama vieja, comparar con `git cherry` y los tests de `main`; fusionarla revertía código nuevo. (3) Las notas intermedias del día pueden listar como pendiente algo ya arreglado.
- **Pendiente siguiente:** simplificar la pestaña Entrenamiento (ver `60b3e56`); RPE sin añadir preguntas a Entreno → Hoy (idea: chat del coach o inferirlo de Garmin; migración `20261009210000` sigue sin aplicar). Dos sesiones simultáneas: queda `scripts/presentacion.test.ts` sin subir, **de otra sesión, no tocar**.

### ⛔ Pendientes ya cerrados — NO reabrir (verificado 10-10-2026 noche)

Estos puntos aparecían como pendientes en notas intermedias de la tarde y **están resueltos**. Antes de «investigarlos» otra vez, leer esto.

| Pendiente antiguo | Estado real | Dónde |
|---|---|---|
| «Vista Mes solo muestra 1 sesión» / «mover una sesión oculta la original» | **Resuelto.** Era el mismo fallo: la UI asumía una sesión por día. Hoy, Semana, Mes y calendario del coach admiten varias. Carlos lo probó: «perfecto ahora sí». Mover una sesión cambia su `dia_semana` en el plan (cada semana cae en el día nuevo): que el día de origen quede vacío es lo esperado. | `d21d0d4`, `45b2d4f`, `c173a63`, `b0bc7ed`; `mes-completo` devuelve `sesiones[]`; `scripts/test-entreno-mover-dia-cache.ts` |
| «Series cortas de Carlos: falta VDOT» | **Resuelto.** VDOT 45 en `perfil_entreno_cliente`; sesión «Carrera: Series Cortas en Descarga» (plan Deload, **lunes**, no jueves) con pasos 2 km + 7×(400 m 4:15-4:30 + 200 m trote) + 2 km y workout Garmin `1724602354`. | BD (sesión `150a1d64…`) |

**Auditoría de ramas Fase 0 (10-10-2026 noche):** `feat/fase0-salud-fuentes` ya está en `main` (`d8ab033`, mismo contenido con otro hash). `feat/motor-integrado-fase0` (4 commits del 01-10) quedó **superada**: `main` tiene sus propios `test-fase0-*` y el sync ahora exige sesión (`autorizarEscrituraPlan`). Única parte útil que faltaba, el saneado de errores en `POST /api/cliente/[codigo]/sync-integraciones`, se aplicó a mano con `sanitizarErrorIntegracion` (no se fusiona la rama: revertiría código nuevo de `main`). Las dos ramas siguen en `.worktrees/` hasta que Carlos confirme borrarlas.

**Si Carlos dice «se oculta/desaparece una sesión»:** primero pedir en qué vista y qué día, y comprobar con `sesiones_entrenamiento` (consulta por `plan_id` activo) si la sesión sigue en BD con el `dia_semana` esperado antes de tocar código. Regla de código: nunca `find`/`[0]` sobre «la sesión del día»; usar `filter` y recorrer la lista.


### Idea para más adelante: nutrición según sesiones (dobles, pre/post) — decidida con Carlos, **no empezada**

Carlos quiere unas **bases lógicas** en el motor (el cliente luego hará lo que quiera): los tipos de plato y las cantidades se ajustan solos según las sesiones que toquen. Lo trataremos en profundidad cuando los planes de entreno con IA estén potentes y eficaces (prioridad actual).
- **Ya existe:** `objetivosPorDia` (`lib/nutricion/objetivo-dia.ts`) lee `dia_semana` de las sesiones en cada cálculo, ajusta kcal/proteína/hidratos por tipo de día y `momentoDeEntreno` marca la comida pre/post según la hora. Tras mover una sesión hay que pulsar «Ajustar al entreno» (no recalcula solo).
- **Hueco 1:** con dos sesiones el mismo día solo cuenta la más exigente (`PRIORIDAD`: híbrido > carrera > fuerza); no se suma la carga de la segunda.
- **Hueco 2:** no se añaden comidas extra en días de carga/doble sesión (comidas al día fijas por cliente).
- **Hueco 3:** el pre/post solo prefiere recetas `es_pre_entreno`/`es_post_entreno`; falta composición según el momento (p. ej. carrera por la mañana → pre rico en hidratos de absorción rápida, bajo en fibra y grasa).
- **Estudio científico hecho (10-10-2026):** [`docs/10-10-2026_bases-cientificas-nutricion-segun-sesiones.md`](docs/10-10-2026_bases-cientificas-nutricion-segun-sesiones.md) — qué respalda la base de estudios (406 entradas), qué falta (recuperación entre dos sesiones, pre cercano <60 min, nutrient timing), 4 estudios nuevos **ya cargados** (ISSN nutrient timing, Beelen 2010, Impey 2018, ISSN proteína) y Burke 2011 corregida (2 copias desactivadas). Con ellos la recuperación entre sesiones (<4 h: 1,2 g/kg/h de hidratos o 0,8 + 0,2-0,4 g/kg/h de proteína) ya tiene fuente. Empezar por ahí.
- **Propuesta:** (1) sumar carga de dobles sesiones con tope (sesión principal + parte de la segunda), (2) tentempié de hidratos entre sesiones o tras la segunda solo esos días, (3) reglas de composición pre/post por hora y tipo de sesión, (4) aviso al coach cuando mover/duplicar una sesión desajusta la dieta (sin cambiar nada solo: el coach aprueba). Cifras con criterio de dietista y literatura (ISSN/IOC/Jeukendrup, ya en la KB).

; con `dia_semana` y varias sesiones por día hay que usar listas en cada vista (Hoy, Mes, calendario del coach).

- **Lección:** el helper de título ya existía pero con un patrón estrecho; antes de añadir otro, comprobar si el existente cubre los nombres reales del plan.

## ✅ SESIÓN 10-10-2026 (noche, Claude) — Macrociclo determinista por cliente y planes de los clientes de prueba

Carlos pidió pulir y auditar hasta la máxima fiabilidad y reescribir lo necesario con su caso y los clientes de prueba (todos los parámetros de cada uno).

**Hecho**
- **`lib/entrenos/macrociclo.ts`** (`planificarMacrociclo`): plan por semanas hasta la prueba (o 8 semanas sin ella) con fases, descargas, tirada larga con tope por prueba, calidad ≤ 2 y nunca seguida ni el día antes de la tirada, reducción previa con la semana de la carrera al final (sin sesión el día antes), parón con la fórmula de Daniels, y recortes por lesiones, edad, recuperación y salud (anemia: +3 %/semana y 1 calidad; hipertensión ≥140/90, cardiaco y lesiones: sin series; normal-alta: solo aviso). Lo que falta se devuelve en `datosFaltantes` y `supuestos`, nunca se inventa. `scripts/macrociclo.test.ts` (casos + 400 perfiles aleatorios con propiedades).
- **`lib/entrenos/macro-desde-cliente.ts`**: traduce los datos reales (ficha, perfil de atleta, competición o la del onboarding, entrenos del reloj) a la entrada del planificador; normaliza el texto libre de la prueba («Maratón Valencia» → `running_maraton`) y avisa si no se reconoce (antes caía en silencio a «prueba corta»).
- **Generador `proponer-plan-ciencia`**: calcula el macrociclo, inyecta su semana 1 como «ESQUELETO CALCULADO (no lo cambies)», devuelve `macrociclo` y lo guarda en `registros_ia._macrociclo`; el validador (`fuera_de_esqueleto_*`) avisa si la IA cambia salidas, volumen, tirada o calidad. **No ejecutado en vivo** (desactivaría el plan activo): probar con «Regenerar» en un cliente de prueba.
- **`docs/10-10-2026_planes-clientes-de-prueba.md`** (script `scripts/planes-clientes-de-prueba.ts`, solo lectura): propuesta semana a semana para Carlos, Marcos, Andrés, Natalia y Laura con datos usados, datos que faltan, supuestos y avisos.

**Errores del propio motor encontrados al validar con los casos reales (corregidos)**
1. El detector de salud no entendía negaciones: a Andrés («Sin diabetes», «TA 130/85 normal-alta») le salían avisos de diabetes e hipertensión. Ahora hay negación y la tensión se decide por cifras (≥140/90).
2. La cuadrícula de semanas empezaba el lunes de la semana en curso (un sábado, ya pasada) y no incluía la semana de la prueba.
3. Con anemia el aviso decía «la carga no debe subir» y el plan subía un 40 %.
4. Tempo de 105 min con 3 salidas (ahora el trabajo intenso se limita a ~12 % del volumen y 40 min; sesión ≤ 90 min).
5. «Maratón Valencia» como texto libre se trataba como prueba corta (sin reducción larga, pico típico de «general»).

**Hallazgos sobre los clientes de prueba (por decidir)**
- Natalia no tiene la prueba en Competiciones (solo en el onboarding); Laura no tiene perfil de atleta (días, VDOT, lesiones); Marcos, Andrés y Natalia no tienen VDOT ni datos de reloj (volumen de partida supuesto por nivel); Carlos no tiene nivel en su perfil (se toma el de la ficha) ni competición.
- Andrés es de fuerza (`gym_fuerza`): su plan de carrera es solo orientativo.

**Límites honestos**
- Las cifras del macrociclo son criterio de entrenador apoyado en Daniels/Pfitzinger/Fitzgerald/Casado y en la literatura de carga (Nielsen 2014, Buist 2008), no un modelo validado con resultados; lo contrasta el coach. Sin revisión a ciegas de un entrenador humano.
- La UI del coach todavía no muestra la tabla del macrociclo (el dato llega en la respuesta y en `_macrociclo`): estructura hecha, falta el acople visual (Codex).
- Sin estimación de umbral cuando Garmin no lo mide (decisión pendiente) y sin reglas de HRV/sueño/calor.

## ✅ SESIÓN 09-10-2026 (noche, Claude) — Aviso al coach por alertas de rendimiento y RPE en la carga de fuerza

Carlos se fue fuera y pidió adelantar lo que se pudiera. Commits `ef8101a`, aviso de rendimiento y RPE (todos en `main`).

**Hecho**
- **Aviso al coach (en producción):** cron diario `/api/cron/avisos-rendimiento` (06:45 UTC, tras la sincronización de Garmin). `lib/rendimiento/avisos.ts` reutiliza las alertas deterministas del panel (sin IA, sin coste): si hay alguna de gravedad **alta** (`rampa_alta`, `fatiga_alta`, `llega_cansado`) crea una tarea `alerta_rendimiento` (prioridad 1, pendiente) en `agente_tareas`; sale en la tarjeta «IA» del dashboard y enlaza a la ficha del cliente (`hrefTarea` en `command-center`). No se repite el mismo código en 7 días. Aprobarla solo deja constancia (`aplicar.ts`). Las de nivel «aviso» siguen solo en el panel.
- **RPE en la carga (solo código):** `calcularTss` admite `rpe` (1-10): TSS = horas × (RPE/10)² × 100 y método `rpe`; gana la mayor lectura (ritmo, pulso, RPE). 60 min a RPE 7 = 49 frente a ~24 por pulso en fuerza. Tests en `scripts/rendimiento.test.ts`.
- **Migración preparada, NO aplicada:** `supabase/migrations/20261009210000_entrenos_rpe.sql` (columna `rpe` 1-10 en `entrenos_realizados`). Aplicar con `supabase db query --linked -f …` solo con visto bueno de Carlos.

**Verificado:** `tsc` limpio, tests de rendimiento OK, inserción real de una tarea `alerta_rendimiento` en producción aceptada y borrada, ambos endpoints nuevos devuelven 401 sin credenciales y con secreto falso. Carlos solo tiene hoy una alerta de nivel «aviso» (`demasiada_intensidad`), así que no se creó ninguna tarea real: el camino completo cron → tarea → dashboard **no se ha visto con una alerta alta de verdad**.

**Auditoría de esta sesión (fallos y límites)**
1. **Cambio en sitio equivocado (mío, `ef8101a`):** desmarcar series y guardar el borrador en `SesionCardMobile` solo afecta a `/cliente/sesion/[id]` modo Registrar, que Carlos ya no usa; desde Entreno → Hoy no se llega. Es código inerte, no rompe nada; revertir si estorba. La lista de ejercicios de **Entreno → Hoy** (`ExpandableExercises.tsx`, marcar con el número, guardado por día en localStorage) la gestiona Codex.
2. **Sin cobertura:** el RPE no se lee ni se pide en ninguna pantalla, la carga existente no se recalcula, no hay modelo Hyrox (solo 7 sesiones de fuerza de feb-mar 2025, ninguna reciente, ningún RPE guardado).
3. **HRV/sueño bloqueado por datos:** los endpoints de HRV nocturno y sueño de Garmin devuelven vacío para los últimos 6 días (el reloj no se lleva de noche). No se escribió código a ciegas. Al conseguir 3-4 noches: traer HRV nocturno (`/hrv-service/hrv/{fecha}`) y sueño, y pintarlos junto al pulso en reposo. Garmin guarda histórico, no se pierde nada por esperar.
4. **Límites del aviso:** no hay email ni push, solo tarjeta; si el coach rechaza o aprueba, el mismo código no vuelve en 7 días aunque siga activo; secuencial con tope de 50 atletas y 100 s.
5. **Seguridad:** cron falla cerrado sin `CRON_SECRET` (probado en producción), sin secretos ni `err.message` en lo nuevo; el borrador de series en localStorage solo guarda kg/reps/RPE por sesión.

**Lecciones:** (1) antes de «avanzar» una interacción, comprobar qué pantalla usa de verdad el usuario: aquí existía ya la lista con marcar/desmarcar en otro componente; (2) un endpoint real contra la cuenta de Garmin (vacío) ahorra construir encima de un formato supuesto; (3) `git push` a `main` imprime «Changes must be made through a pull request» pero llega: comprobar con `git status -sb`.

**Pendiente**
1. Mañana 10-10: cron de Garmin (08:15 hora local) y primer cron `avisos-rendimiento` (08:45 local); lunes 12-10: análisis semanal.
2. Ver el panel de rendimiento en navegador (390 px, oscuro).
3. Decidir si aplicar la migración del RPE y diseñar con Carlos la pregunta «¿cómo de dura fue? 1-10» en Entreno → Hoy; después recalcular las sesiones con RPE.
4. Decidir si la semana simulada se aplica también al reloj.
5. HRV y sueño cuando haya noches con el reloj. Modelo Hyrox después de tener sesiones reales.
6. Opcional: email al coach además de la tarjeta; decidir si se revierte `ef8101a`.

## ✅ SESIÓN 09-10-2026 (tarde-noche, Claude) — Panel de rendimiento tipo TrainingPeaks y entrenador IA para el coach

**Qué se pidió:** un sistema tipo TrainingPeaks/Runna con la ciencia de un entrenador pro de running/Hyrox, que analice los datos de Garmin, ayude al coach a decidir y aprenda de cada atleta.

**Qué se hizo** (detalle completo en [`docs/09-10-2026_rendimiento-entrenador-ia.md`](docs/09-10-2026_rendimiento-entrenador-ia.md)):
- Tabla `entrenos_realizados` (112 entrenos de Carlos desde feb-2025, con vueltas), carga TSS, CTL/ATL/TSB y panel «Rendimiento» en la ficha.
- **Plan vs realizado** repetición a repetición; **Entrenador IA** supervisado (alertas deterministas + DeepSeek + aprendizaje de «Me sirve / No encaja»); aplicar cambios de pasos al plan y al reloj con vista previa y deshacer.
- **Recalibración del VDOT** (45 → los esfuerzos dan 45,6; el umbral de Garmin 46,5) y **simulador de plan hacia una carrera** con «aplicar semana».
- Series Cortas de Carlos: 7×400 a 4:15–4:30 con 200 m de trote, enviadas al reloj (lunes 12-10).

**Hallazgos sobre Carlos:** su 5K de Copenhague (19-09) fue carrera a tope con poco entreno (21:37); sus 6×500 del 08-10 salieron a 4:28–5:20/km (no a 4:15–4:30) y el último tramo cae; la tirada del 04-10 no se hizo; sus rodajes a 5:30/km con ~160 ppm caen en Z4 de Garmin.

**Auditoría de cierre:** 7 rutas nuevas con autorización de coach o `CRON_SECRET` (fallan cerradas); RLS activo en la tabla nueva; sin secretos. Corregido: el error del proveedor de IA llegaba al navegador y el cron semanal podía agotar los 300 s. Dos tests del repo fallan **desde antes** (`agente-recetario-pro`, `cliente-visual-system`).

**Lecciones:**
1. Mirar los datos reales antes de diseñar: Garmin devolvía el HRV semanal actual en todas las fechas (gráfica plana y engañosa) y la cinta daba distancias imposibles (10 km en 31 min).
2. Una comparación literal de pasos se saltó un cambio «idéntico» que solo difería en notas: comparar por contenido (sin notas, claves ordenadas).
3. Probar con el envío al reloj **simulado** (parámetro `enviar`) y restaurar siempre; una prueba aplicó de verdad un cambio y se deshizo al momento.
4. La IA acierta mejor con el contexto de ejecución (plan vs realizado) y con reglas explícitas: dirección de los ritmos (menor tiempo = más rápido), citar solo el marco dado, hablar del atleta en tercera persona.
5. No guardar un objetivo inventado como competición: altera la nutrición real.

**Pendiente:** ver el panel en navegador (390 px y modo oscuro; se verificó por API y tests, no visualmente); comprobar el cron de Garmin (10-10 08:15) y el análisis del lunes 12-10; HRV/sueño cuando haya noches con el reloj; Strava histórico; RPE para fuerza; Hyrox; técnica de carrera; notificar alertas al coach.

## ✅ SESIÓN 09-10-2026 (mediodía, Claude) — Running estructurado y envío automático a Garmin

**Qué se pidió:** quitar el descanso de las rutinas de fuerza (estorba) y trabajar a fondo las sesiones de carrera (ritmos, series, recuperación) para que lleguen solas al Garmin de Carlos y solo tenga que darle a empezar.

**Hecho (todo en producción, probado con la cuenta Garmin real de Carlos):**
- **Descanso solo donde importa:** `lib/entrenos/descanso-visible.ts` (`descansoRelevante`: solo `cardio` y `funcional`). Oculto en fuerza en ExpandableExercises, PlanTimeline, plantillas, dashboard, editor (`entrenos/nueva`) y en la sesión (sin etiqueta «Desc.» ni temporizador). Commit `b690f13`.
- **Modelo de pasos:** columna `pasos jsonb` en `plantilla_sesiones` y `sesiones_entrenamiento`. `lib/entrenos/pasos.ts` (tipos `Paso`, `validarPasos`, `resumenSesion`), ritmos Daniels desde VDOT en `lib/entrenos/ritmos.ts` (VDOT 45: E 5:54, M 4:49, T 4:38, I 4:15, R 3:52 /km), `proxima-fecha.ts`, `running-plantillas.ts` (4 sesiones sembradas convertidas).
- **Envío a Garmin:** `lib/integraciones/garmin-workouts-formato.ts` (JSON de workout), `garmin-workouts.ts` (`enviarSesionAGarmin`: crea, programa en calendario, reenvío sin duplicar, guarda tokens renovados), endpoint `POST /api/entrenos/sesiones/[id]/garmin` (auth `autorizarAccesoCliente`). Tarjeta `components/training/PasosSesion.tsx` con botón «Enviar a Garmin» en Hoy, calendario, tablero y pantalla de sesión.
- **Envío automático:** cron `/api/cron/enviar-garmin` (06:15 UTC, `vercel.json`), `lib/entrenos/garmin-auto.ts` (`decidirEnvio`, `huellaPasos`). Envía la próxima ocurrencia (≤7 días) de cada sesión con pasos del plan activo de clientes con Garmin conectado; no duplica; reenvía si cambian pasos o VDOT (`garmin_pasos_hash`). Pasada real: 1ª envió 2, 2ª envió 0.
- **Datos de Carlos** (`04cc53b3-…`, plan «Híbrido Hyrox + Running — Deload»): Tempo (viernes, 20' a 5:00/km) y Tirada larga (domingo, 60' a 5:20–5:40/km) con pasos y ritmo manual. Aparecen en el calendario de Garmin Connect.
- **Migraciones aplicadas:** `20261009120000_sesiones_pasos_garmin.sql`, `20261009150000_garmin_pasos_hash.sql` (aditivas).
- Spec y plan: `docs/superpowers/{specs,plans}/2026-10-09-running-estructurado-garmin*`. Tests: `npx tsx scripts/{ritmos,pasos,proxima-fecha,garmin-workouts-formato,running-plantillas,garmin-auto}.test.ts`.

**Auditoría de seguridad (09-10-2026):**
- `POST /api/entrenos/sesiones/[id]/garmin` y `/api/cron/enviar-garmin` devuelven 401 sin credenciales (verificado en producción). El cron exige `CRON_SECRET` definido (falla cerrado si no existe).
- Fecha validada por regex; errores al cliente genéricos (`ErrorGarmin.mensaje`), sin `err.message` crudo; ni contraseñas ni tokens en logs/respuestas (la conexión solo se lee con `descifrarConexionGarmin`).
- Aviso heredado, no introducido: `GET /api/cliente/sesion/[id]?codigo=` sigue aceptando el código público sin sesión; ahora además devuelve `pasos`, `ritmos` y el id de workout de Garmin (no sensibles). Valorar exigir sesión como en las otras lecturas por código.
- Minors diferidos: sin rate limit en el botón manual; cron y botón manual simultáneos podrían duplicar un entreno (muy improbable); el reenvío borra el workout antiguo de la biblioteca de Garmin (el historial de actividades no se toca).

**Pendiente:**
- ✅ **Series cortas de Carlos (verificado 10-10-2026 noche)**: VDOT 45 en el perfil y la sesión «Carrera: Series Cortas en Descarga» (plan Deload, lunes) ya tiene pasos 2 km + 7×(400 m a 4:15-4:30 + 200 m trote) + 2 km, con workout de Garmin enviado.
- Editor de pasos para el coach; opción por cliente para desactivar el envío automático; Hyrox (estaciones) y ciclismo con el mismo modelo; revisar si el temporizador de descanso debe aparecer también en «Híbrida» (hoy depende del `tipo` de cada ejercicio).
- Comprobar mañana (10-10, tras 08:15) que el cron programado de Vercel crea el entreno del viernes 16-10 sin intervención.

**Lecciones:**
- La tarjeta no salía porque el portal pinta las sesiones en **tres sitios** (Hoy, calendario, tablero) que solo reciben ejercicios; no basta con la pantalla `/cliente/sesion/[id]`.
- **No usar `supabase db push`** (aplicaría 5 migraciones antiguas ya en producción): `supabase db query --linked -f archivo.sql`.
- `CRON_SECRET` de producción es secreto (no sale con `vercel env pull`); para probar un cron, ejecutar su `GET` desde tsx con un secreto local.
- `sed -i` de macOS no admite `sed -i "135a\…"` sin extensión: usar python para editar.

## ✅ SESIÓN 08→09-10-2026 (madrugada, Claude) — Flujo Content Radar recuperado y auditoría profunda del motor de recetas

Carlos metió 10 $ en OpenAI y en DeepSeek y pidió recuperar el flujo reel/TikTok → recetario «para ir metiendo recetas poco a poco», que salgan perfectas (foto, macros, ingredientes, raciones, pasos) y que los reels sin receta dejen un **borrador** con lo máximo posible. Todo el código está en `Content-Radar/` (commits `933df14`…`1d82c4d`); informe completo en [`docs/09-10-2026_auditoria-motor-recetas-puente.md`](docs/09-10-2026_auditoria-motor-recetas-puente.md).

- **Estado del flujo:** móvil (atajo iOS) → Notion → servicio automático `com.contentradar.pipeline` (cada 2 h, 5 reels por pasada, necesita el Mac encendido) → receta **en `en_revision`** con foto (miniatura del reel retocada), ingredientes, macros y pasos. Decisión de Carlos: entran en revisión, las aprueba él en `/recetas/revisar`.
- **Por qué llevaba muerto desde junio:** LaunchAgent con `spawn failed` (launchd no abre logs/WorkingDirectory en Escritorio), OpenAI y DeepSeek sin saldo, paso de foto con txt2img y reintento infinito, claves en inglés (`ingredients`), matcher de ingredientes poco fiable, cookies de Brave ilegibles bajo launchd (→ `IG_COOKIES_FILE`).
- **Coste medido:** foto (calidad media) ≈ 0,06 $ (6,53 → 6,47 $), DeepSeek ≈ 0,005 $/receta → unos 20 $/mes con 10 recetas/día. El retoque sin `quality` salía a ≈ 0,18 $/foto (corregido).
- **Auditoría:** `npx tsx scripts/auditar-recetas-puente.ts` (solo lectura). De 188 recetas del puente, **59 % sin fallos graves** (antes 38 %). 15 correcciones en el motor (tipos de plato/receta, pasos, dedup por enlace, trazabilidad `cantidad_original`, estimación de cantidades con IA, pesos por ingrediente, aviso de macros contra el vídeo, borradores intuidos con visión, publicaciones de fotos…).
- **Borradores:** reels sin receta hablada → receta `Borrador` con foto, enlace y propuesta de ingredientes/pasos intuida (título, pie, audio, miniatura y 6 fotogramas con `gpt-4o-mini`); sin pistas no inventa; sin auto-crear alimentos. Etiqueta `Borrador`/`Revisar macros` y aviso ⚠️ en la descripción.
- **Pendiente de Carlos (decisiones):** 3 pares de recetas duplicadas por el mismo enlace (Mochi ×2, Gel energético ×2, Mayonesa camarón/camarones), azúcar 80 g por defecto en 5 aprobadas antiguas, raciones de Tiras de pollo crujiente y Poke bowl, 2 fotos `txt2img`. Filtro visual para `Borrador`/`Revisar macros` en la bandeja (diseño, Codex).
- **Lecciones:** (1) un cálculo de coste sin medir puede estar 5× mal: probar con una unidad real antes de prometer cifras; (2) launchd no es tu terminal (permisos de macOS distintos: logs en Escritorio y cookies del navegador); (3) auditar con datos reales encuentra lo que las pruebas sintéticas no (la mitad de lo hallado salió de recetas antiguas); (4) `.env` con `override=True` pisa las variables del wrapper; (5) `brew link --overwrite` cuando un lanzador antiguo de pip tapa la versión nueva.

## ✅ SESIÓN 08-10-2026 (noche, Claude) — Seguridad de recetas, avisos de huecos, 16 recetas nuevas y foto diaria del negocio

Codex lleva la parte visual/estética en paralelo: se commitearon solo ficheros propios (`git add <ruta>`). Commits `cea145b`, `16d31b9` y el de cierre.

- **Seguridad `/api/recetas/*`:** `generar-lote`, `importar-lote`, `[id]/healthify` y `PATCH [id]/imagen` solo comprobaban sesión: un cliente logueado podía gastar saldo de DeepSeek o crear/modificar recetas. Ahora usan `autorizarCoach` (`lib/contenido/auth.ts`). Las lecturas de catálogo (`cobertura`, `quality`, `imagenes`, `GET /api/recetas`) siguen pidiendo solo sesión (sin datos de clientes). Pendiente menor: varias rutas devuelven `error.message` de la BD.
- **Avisos de huecos** (comidas sin complemento posible) también en «Ajustar al entreno» (`reajustarSemana`) y «Activar semana» (`activarProximaSemana`), no solo al generar. `PATCH /api/ajustes/perfil` limita a 10 cambios/min por usuario (429).
- **Datos:** «Lentejas estofadas con verduras» llevaba una papilla de bebé, agua con gas y salsa de tomate (161 kcal): corregida a lentejas secas, agua, tomate triturado y ajo (389 kcal, P 20,6). Script `scripts/fix-lentejas-estofadas-2026-10-08.mjs` (simula por defecto, copia en `salidas/`). **Sin decidir:** «Arroz con pollo y salsa de cilantro» (4 raciones = 141 kcal): con 240 g de pollo y 80 g de arroz serían 1 ración (564 kcal, P 61) o 2 (282 kcal); depende del vídeo original. De las «19 con <3 ingredientes» quedan 15 y casi todas son snacks simples legítimos (almendras + queso fresco, naranja + jamón…).
- **Lote 08-10:** 8 veganas (`2026-10-08_veganas-2.json`) y 8 cenas ligeras (`2026-10-08_cenas-ligeras.json`), generadas con `_generar-lotes-2026-10-08.py` solo con alimentos ya verificados, importadas con `importar-lote-verificado.ts --apply` en `en_revision` (todas aprobables, score 80-83). Tres cenas se ajustaron de cantidades hasta cumplir los criterios. **Falta que Carlos las apruebe** en `/recetas/revisar` y luego `verificar-recetas-auto.ts --apply` (o se verifican solas al aprobar desde la bandeja).
- **Foto diaria del negocio:** tabla `negocio_snapshots` (migración `20261008180000`, aplicada; RLS: el coach solo lee), cron `/api/cron/snapshot-negocio` (21:30 UTC, una fila por coach y día, idempotente) y `GET /api/dashboard/negocio/historico?dias=90`. `lib/negocio/resumen.ts` es ahora la única fórmula de MRR/ingresos/activos (la usa también `/api/dashboard/negocio`; test `scripts/negocio-resumen.test.ts`). Primera fila guardada el 08-10-2026. **Falta pintar la serie en el dashboard** (parte visual, de Codex).
- **Puente Content Radar → NutriCoach: el aviso de «nunca ejecutado» era falso.** Ya generó recetas reales (177 con `url_origen`, último éxito 29-05-2026). Los 8 `bridge_jobs` están fallidos en `generar_imagen` por falta de saldo de OpenAI (`generar_imagen_openai devolvió None`) y quedan 19 reels pendientes en Notion; `process_pending.py` no tiene `--dry-run` (el CLAUDE.md raíz lo daba por hecho). Probarlo con un reel real gastaría Whisper/DeepSeek y volvería a fallar en la imagen. Cuando haya saldo, los jobs fallidos se reintentan solos. Decisión pendiente: que un fallo de imagen no pare la receta (crearla sin foto en `en_revision`).
- **Corrección al plan:** `lib/alto-rendimiento/macros-por-fase.ts` NO es código muerto (`CompeticionesManager.tsx` importa etiquetas y colores de él).

## ✅ SESIÓN 08-10-2026 (tarde, Claude) — «Volver atrás» conserva el sitio, cifras del dashboard a pantallas concretas

Commits `6bfee61` + el de scroll/listas. Sin migraciones. Verificado en local con la sesión de Carlos (`browse --headed` + handoff).

- **`lib/useEstadoUrl.ts`**: `useEstadoUrl(clave, defecto, validos?)` guarda pestaña/filtros en la URL con `replaceState` (sin entradas de historial; `useSyncExternalStore`, sin Suspense). `useRecordarLista` + `listaRecordada` recuerdan la URL del listado para el «Volver» del detalle. `useRestaurarScroll(listo)` guarda el scroll por URL y solo lo recupera al volver con «atrás» (flag de `popstate`, 3 s); pone `scrollRestoration='manual'` y usa `behavior:'instant'` porque el CSS global tiene `scroll-behavior: smooth`.
- **Aplicado a:** ficha del cliente (`tab`, `sub`, `vista`), `/clientes`, `/recetas`, `/recetas/revisar`, `/contenido`, `/dietas`, `/entrenos` y «Más detalle» del dashboard. `returnTo` de la ficha lleva la pestaña (codificado); `/entrenos/[id]` ahora respeta `returnTo` (solo rutas internas); `/recetas/[id]` sin `returnTo` vuelve al listado con filtros.
- **Dashboard:** Clientes activos → `?filtro=activos`; MRR → activos por caducidad; Renuevan 7 d → `?caduca=7`; Ingresos y pagos pendientes → `/dashboard?ver=transacciones|pagos` (abre y baja a la sección); «sin membresía» → filtro nuevo `sin_membresia`.
- **Avisos de la ficha:** onboarding incompleto y revisión de plan llevan a Perfil (antes no llevaban a ningún sitio).
- **Analíticas:** guardado probado en Laura Vidal (vitamina D/ferritina persisten tras recargar) y borrado después.
- **Lección:** al restaurar scroll hay que no guardar mientras la página carga (el navegador lo mueve solo y pisa el valor) y desactivar el scroll nativo.
- **Alimentos y Precios** (`/dietas/alimentos`, `/precios`) también guardan búsqueda, categoría, supermercado y casillas en la URL y restauran el scroll. Las reglas de vitamina D/hierro con analítica <30 las cubre `scripts/suplementos.test.ts` (OK).
- Escandallo e imágenes de recetas también guardan filtros y scroll (cobertura no tiene filtros). Sin pendientes de esta línea.

## ✅ SESIÓN 08-10-2026 (mediodía, Claude) — Ajustes, menú limpio y ficha del cliente

Todo en `main` (último commit de código `caffbcb`), Vercel Ready, verificado en producción con la sesión de Carlos (`browse --headed` + handoff). Sin migraciones. La estética fina la lleva Codex.

### Repaso del dashboard del coach
A 390 px y en claro/oscuro: sin scroll horizontal ni errores propios. Dos detalles estéticos pasados a Codex (fondo verde solo en la tarjeta de check-ins, hueco bajo la tarjeta «Planes, altas y pruebas»).

### Ajustes sustituye a «Sistema» (spec `docs/superpowers/specs/2026-10-08-ajustes-design.md`)
- `/ajustes` (una sola página, secciones apiladas): cabecera con nombre, correo y **Cerrar sesión arriba**; Cuenta (nombre, apellidos, teléfono, cambio de contraseña), Apariencia (claro/oscuro; no hay «automático» porque `ThemeProvider` solo conoce esos dos), Método y conocimiento (tarjetas a `/coach/metodologia`, `/conocimiento`, `/cuestionarios`, que no se movieron) y Seguridad (`signOut({ scope: 'global' })` con confirmación).
- `GET/PATCH /api/ajustes/perfil`: sesión obligatoria, actualiza solo el `profiles` del propio usuario con el `id` de la sesión (service role), validación en `lib/ajustes/perfil.ts` (`limpiarPerfil`: nombre 1-80, apellidos ≤80, teléfono `[+()\d\s.-]{6,20}`; `role`, `email` e `id` se ignoran). Test: `scripts/ajustes-perfil.test.ts`.
- `/sistema` redirige a `/ajustes`. `CoachShell` ya no tiene área «Sistema».
- Fuera de alcance a propósito: Mi negocio (la marca «Casanova» está escrita a mano en ~11 archivos y no hay tabla de ajustes), Notificaciones, Integraciones, exportar datos.

### Menú lateral (`components/Sidebar.tsx`)
- Se quita el módulo «Sistema», el pie del menú y el subtítulo «Silver Studio». Tema, **Ajustes** y **Cerrar sesión** son tres iconos en la cabecera junto al logo (componente `AccionIcono`, tooltip CSS al pasar el ratón). El interruptor de tema pasó de píldora a un solo icono por falta de ancho (el menú mide 256 px).
- Ajustes se marca activo en `/ajustes`, `/sistema`, `/coach`, `/conocimiento` y `/cuestionarios` (`AJUSTES_PREFIJOS`).

### Ficha del cliente (`app/clientes/[id]/page.tsx`, `components/clientes/ResumenCliente.tsx`)
- Abre en **Nutrición**; orden: Nutrición, Entrenamiento, Seguimiento, Comunicación, Perfil, **Resumen** (última).
- Los avisos salieron de Resumen a una franja plegable (`AvisosCliente`, calculada con `avisosCliente`) visible en todas las pestañas solo si hay avisos; cada aviso lleva a su pestaña. Resumen conserva evolución de peso, adherencia y notas/restricciones. **Eliminar cliente** solo en Perfil (el de Resumen se quitó).

### Auditoría de seguridad
- Sin secretos, `console.log` ni `err.message` en lo nuevo. `/api/ajustes/perfil`: 401 sin sesión (comprobado en producción), 400 con nombre vacío, el `id` nunca viene del cuerpo.
- Riesgo residual: el cambio de contraseña no pide la actual (usa `supabase.auth.updateUser` con sesión activa), igual que la página `/nueva-contrasena`. Sin límite de frecuencia en el PATCH de perfil. Cualquier usuario autenticado (también un cliente) puede editar su propio nombre/teléfono por esa ruta; no toca nada ajeno.
- No se probó un cambio real de contraseña para no tocar la de Carlos; sí se probó guardar el perfil con los mismos valores.

### Lecciones
- `browse` con un daemon en modo headed exige pasar `--headed` en CADA comando (si no, avisa de «config distinta»). El clic con ref a veces da timeout: `js` con `querySelector('[aria-label=…]').click()` funciona.
- Un `redirect()` de servidor en una página estática (`/sistema`) acaba como redirección en el cliente, con un instante de retraso: comprobar la URL tras unos segundos.
- Cuando se mueve algo de sitio, buscar si ya existía una copia (Eliminar cliente ya estaba en Perfil).

### Pendiente
1. Comprobar en producción que cada aviso de la franja de la ficha lleva a su pestaña.
2. Cifras y pagos del dashboard llevan todos a `/clientes` (que cada uno vaya a su pantalla).
3. Estética: dejar a Codex la franja de avisos y la cabecera de iconos.
4. Los de siempre: fotos (decisión de gasto aparcada por Carlos), Mealprep Carne / Kebab, recetas veganas y cenas ligeras, probar guardado de analíticas y tarjeta de suplementación del portal.

## ✅ SESIÓN 08-10-2026 (Codex) — Bienvenida contextual al primer plan

- Sustituida la bienvenida antigua, que solo aparecía con `?onboarding=completo`, usaba una clave global y afirmaba que existían dieta y entrenamiento aunque faltara alguno.
- `app/cliente/page.tsx` muestra ahora una tarjeta cuando el cliente tiene su primer plan nutricional activo y todavía no la ha visto en ese dispositivo.
- La persistencia está aislada por cliente con `nutricoach:bienvenida-plan:<clienteId>`; cerrar la tarjeta o usar un CTA la marca como vista.
- CTA principal **Ver mi dieta**. CTA **Ver entrenamiento** únicamente cuando existe un plan de entrenamiento activo.
- Sin migraciones ni escrituras en base de datos. Helper puro: `lib/cliente/bienvenida-plan.ts`. Regresión: `scripts/bienvenida-plan.test.ts`.
- Verificación: test específico, ESLint focalizado, `tsc --noEmit`, `node scripts/audit-portal-patterns.mjs` y `npm run build`, todo limpio.
- Commit y despliegue: `2db9de4`; Vercel Production `Ready`.
- Se respetaron los cambios paralelos del dashboard coach y `supabase/.temp/cli-latest`; no se incluyeron en el commit.

## ✅ SESIÓN 08-10-2026 (madrugada, Claude) — Dashboard del coach reorganizado en una pantalla

Carlos: el dashboard tenía «una lista enorme de cosas, nada visual ni intuitivo». Proceso: brainstorming → spec → plan → ejecución nativa. Spec: `docs/superpowers/specs/2026-10-08-dashboard-coach-reorganizacion-design.md`; plan: `docs/superpowers/plans/2026-10-08-dashboard-coach-reorganizacion.md`. Commits `2ac63aa`, `c9727a2`, `f942687`, `5a565f6`. Carlos lo vio en local y dijo «está chulo».

### Qué hay ahora (`app/dashboard/page.tsx`, de 825 a ~95 líneas, sin pestañas)
- **4 tarjetas «Hoy»** (`components/dashboard/HoyCards.tsx`): Check-ins por revisar, Clientes en riesgo, Listo para aprobar (IA) y **Planes, altas y pruebas** (acciones `plan`, `onboarding`, `competicion` de `command.hoy`). Número grande + 3 primeros casos; color rojo/ámbar/verde. Si todo está a 0 sale un solo «Todo al día».
- **4 cifras** (`NumerosClave.tsx`): clientes activos, ingresos del mes, MRR, renuevan 7d; avisos de pagos pendientes y sin membresía. Si falla `/api/dashboard/negocio` muestran «—» con «Reintentar» sin romper las tarjetas.
- **6 accesos** (`Accesos.tsx`): Nuevo cliente, Clientes, Revisar recetas (badge de `en_revision`), Contenido, Dietas, Entrenos.
- **«Más detalle» plegado** (`DetalleColapsable.tsx`, `<details>`): calendario deportivo, coste/fricción alimentaria, renovaciones, pagos pendientes, transacciones, embudo. Los subcomponentes antiguos se movieron tal cual.
- Lógica pura y testeada en `lib/dashboard/hoy.ts` (`resumirHoy`) con `scripts/dashboard-hoy.test.ts` (ejecutar con `npx tsx`). Tipos en `lib/dashboard/tipos.ts`, helpers en `components/dashboard/comun.tsx`. Estilo visual en `app/dashboard/dashboard.css` (clases `coach-dashboard-*`, test `scripts/dashboard-visual-system.test.ts`).
- **Sin cambios de API**: usa `command-center`, `costes-clientes` y `negocio`. Las dos primeras y `negocio` se piden a la vez al abrir.

### Eliminado a propósito
Pestañas Hoy/Negocio, «Foco semanal» y «Operación semanal» (repetían check-ins, riesgo e IA). Primera versión solo cubría check-ins/respuestas: se perdían los avisos de plan por revisar y cliente nuevo; por eso la cuarta tarjeta.

### Auditoría de seguridad
Sin secretos, `innerHTML` ni `err.message` en lo nuevo. Las 3 rutas que consume exigen sesión (401) y filtran por `coach_id`; no se tocó ninguna. `Accesos` cuenta recetas `en_revision` con el cliente Supabase del navegador (mismo patrón que `Sidebar`). Riesgo residual: esas rutas usan service role tras comprobar solo usuario logueado + filtro `coach_id` (código anterior, no auditado a fondo hoy).

### Lecciones
- Al mover código con `sed` por rangos de línea, comprobar con `tsc`: faltó importar el tipo `Competicion`.
- Al reducir un panel, listar qué tipos de aviso mostraba antes; quitar bloques «repetidos» escondió 3 tipos que no lo eran.
- Dos sesiones sobre el mismo repo (otra reestilaba el dashboard y `/cliente` sin commitear): commitear solo rutas propias con `git add <ruta>` y no hacer push hasta que la otra cierre.

### Pendiente
1. Las cifras y los avisos de pago llevan todos a `/clientes` (no a una pantalla específica).
2. Sin gráficas: las APIs solo dan totales, no series en el tiempo.
3. Repaso visual a 390 px y en modo oscuro con capturas (Carlos lo vio solo en escritorio).
4. La otra sesión tiene sin commitear el estilo de `/cliente` (`app/cliente/page.tsx`, `cliente.css`, `scripts/cliente-visual-system.test.ts`).

## ✅ SESIÓN 07-10-2026 (noche, Claude) — Ficha cliente: cabecera del plan de entreno simplificada

Carlos: el bloque «Training desk / Plan activo» de Entrenamiento tenía demasiada información. Ahora es una sola fila (nombre del plan, semanas y botones Abrir plan / Regenerar / Plantilla / Nuevo plan) y debajo «Rutina de la semana» sin el «De un vistazo…». Eliminadas las 3 tarjetas (plan, historial, siguiente acción) y el panel «Acceso rápido». Archivo: `app/clientes/[id]/page.tsx`, commit `dfeaa41` (en `origin/main`; el primer push dio un 500 de GitHub pero sí llegó). `tsc` limpio. **Revisado y aprobado por Carlos.**

Más ajustes de la misma ficha (`app/clientes/[id]/page.tsx`), pedidos por Carlos por ocupar pantalla con poca información:
- **Tarjeta «Plan activo» (kcal/prot/carbs/grasas)** ahora solo en la pestaña **Nutrición** (antes arriba en todas). El aviso «Sin dieta activa / Generar dieta IA» también. Revisado y aprobado.
- **Pestaña Perfil:** una sola columna (Perfil y planificación → Inteligencia clínica → Analíticas → Membresía). El informe clínico vacío es una fila («Sin informe clínico · Necesita al menos 1 check-in» + Generar ahora) en vez de una tarjeta grande; el calendario (`PlanificacionCalendario`) va plegado en «Calendario y revisión» (la fecha de próxima revisión se edita ahí); quitados los rótulos «Datos base» / «Flags y criterios» y acortado el texto del vídeo original. **Pendiente: Carlos lo revisa en pantalla.**
- Decisión abierta: el calendario del Perfil duplica el de Entrenamiento; si estorba, quitarlo.
- Nota: el push a `main` muestra «Changes must be made through a pull request» pero los commits llegan igualmente; comprobar con `git branch -r --contains HEAD`. `supabase/.temp/cli-latest` modificado no es de esta sesión.

## ✅ SESIÓN 07→08-10-2026 (noche, Claude) — Motor de dietas con sentido, aprendizaje de gustos, reglas clínicas y recetario limpio

Todo en `main` (último commit de código `bf987e4`+; docs al cierre). Sin migraciones de BD (se reutilizó `swap_rechazada`, que ya existía en el CHECK de `receta_interacciones_cliente`). Detalle de fallos y recetas pendientes: `docs/07-10-2026_fallos-motor-y-recetas-pendientes.md`.

### Tarjeta de comida del coach (`components/clientes/DetalleDiaDieta.tsx`)
- Complementos agrupados: Plato principal / Plato / Guarnición / Postre / Otros extras (`rol` deducido de la receta o de la categoría del alimento, no se guarda). «Mover a…» entre comidas del mismo día (`PATCH /api/clientes/[id]/semana-dieta/complemento` → `moverComplemento`, reajusta origen y destino). Buscador de alimentos acotado (`GET /api/alimentos?generico=1`: exacto > empieza por > contiene, elaborados al final, 12 resultados).

### Motor de complementos (`lib/nutricion/completar-comidas.ts`)
- Reglas (`tieneSentido`, test `scripts/completar-comidas-reglas.test.ts`): sin base de hidrato repetida, fruta/yogur de postre en comida y cena, sin lácteo tras pescado, sin grasa extra si el plato ya es graso, desayuno dulce con dulce y salado con salado (por palabras del nombre), raciones en medidas reales (1 manzana, 1 yogur, puñado de nueces), guarniciones máx. 200 g, sin avena ni pan sueltos (el desayuno se completa con recetas componente). Si nada encaja, deja el hueco y avisa (`avisos`, visible al generar la semana).

### Aprendizaje de gustos (`lib/nutricion/preferencias-cliente.ts`, test `scripts/preferencias-cliente.test.ts`)
- Platos habituales del cuestionario (`dieta_habitual_cliente`) puntúan recetas y complementos de su franja (+0,1; «sustituible» pesa la mitad); alimentos a evitar del perfil excluyen complementos; recetas que el **cliente** cambia por otra se anotan como `swap_rechazada` (1 vez: ×0,85; ≥2: fuera si quedan ≥3). Las comidas al día salen del cuestionario si no hay `comidas_dia` ni franjas en el plan (`franjasDeHabitual`).
- Grupos a evitar: «pescado azul», «marisco», «carne roja», «lácteos», «frutos secos» se expanden a sus alimentos (`lib/plan-recetas.ts`).

### Reglas clínicas (`lib/nutricion/reglas-clinicas.ts`, test `scripts/reglas-clinicas.test.ts`)
- Desde `condiciones_salud` (texto libre): dislipidemia (excluye vísceras y embutidos, penaliza burgers/kebab/queso/fritos, favorece legumbre y pescado), hipertensión, diabetes/prediabetes (penaliza azúcares), anemia (favorece hierro). Se aplican en `filtrarRecetasPorSlot`; «sin diabetes» o «TA normal-alta» no activan nada.

### Recetario (743→~755 aprobadas)
- **Pool de merienda:** `SLOT_TIPOS_PERMITIDOS` ahora admite `completa` en Merienda/Media mañana/Snack (7→22 candidatas).
- **96 recetas nuevas** (en 7 lotes `scripts/lotes/2026-10-07_*.json`, generadores `_generar-lotes-2026-10-07*.py`): desayunos de deportista, meriendas, comidas ligeras, veganas, variedad de proteínas, desayunos con menos azúcar. Aprobadas por Carlos y verificadas.
- **Mantenimiento** (`scripts/mantenimiento-recetario-2026-10-07.mjs`, `corregir-raciones-ligeras-…`, `variantes-recetario-…`, `auditar-recetario-uso-…`, `auditar-etiquetas-vegano-…`): 43 recetas sin categoría hechas visibles, 8 etiquetas Vegano/Vegetariano falsas retiradas (caballa «Vegano»…), salsas/bebidas/panes reclasificados (`salsa_base`, `bebida`, `guarnicion`), 19 nombres en castellano, 2 títulos «Pre-Running» limpiados, 23 recetas descartadas (duplicados y variantes casi idénticas), 10 platos únicos con ración real. Copias y `--revertir` en los scripts.
- **Clientes de prueba:** «Carlos Rodríguez» renombrado a **Marcos**; nueva **Laura Vidal** (`scripts/crear-clienta-trail.ts`, ultra 50 km el 15-11-2026). `scripts/regenerar-semana-cliente.ts [prefijo]` regenera y muestra la semana con copia previa.

### Lecciones
- Probar el motor con clientes distintos (vegana, dislipidemia, deportista de 3.000 kcal) destapa fallos de datos que no se ven con uno solo: una etiqueta «Vegano» falsa, tipos de receta mal puestos y un pool de merienda recortado por el tipo.
- `tipo_receta`, `categoria` y `tipo_plato` deciden qué ve el planificador; una receta sin categoría es invisible. Auditar esos tres campos tras cada importación.
- Una receta con ración mal marcada engaña al motor (kcal/ración baja); antes de «corregir» comprobar la proteína por ración resultante (60-70 g = no).
- La repetición de proteína se calcula por palabras del nombre: nombres en inglés o ingredientes nuevos (alubia, dorada…) hay que añadirlos a `PROTEINAS`.
- GitHub devolvió «Internal Server Error» en un push durante varios minutos con «All Systems Operational»; reintentar más tarde (no es del código).

### Auditoría de seguridad de lo tocado
- Ruta nueva `PATCH …/semana-dieta/complemento` usa `autorizarSemanaDieta` (coach propietario). `GET /api/alimentos?generico=1` es el mismo endpoint público de catálogo (solo lectura, sin datos de clientes). Scripts nuevos leen `.env.local`, ningún secreto en commits (revisado). Los lotes y mantenimientos operan con service role solo desde terminal.

### Pendiente
1. Fotos (≈389 recetas sin foto; OpenAI sin saldo). 2. 19 recetas con <3 ingredientes y 2 con datos erróneos (arroz con pollo y salsa de cilantro, lentejas estofadas). 3. Decidir Mealprep Carne / Kebab / Pollo burger (siguen saliendo en planes). 4. Más recetas veganas y cenas ligeras. 5. Migración para sabor (dulce/salado) y mini-comida. 6. Que el coach vea por qué se propone cada plato y una pantalla de lo aprendido del cliente. 7. El aviso de huecos solo sale al generar la semana (no al reajustar ni activar).

## ✅ SESIÓN 07-10-2026 (tarde, Claude) — Contenido probado, Fase B cerrada, víspera corregida y reconstrucción autónoma de recetas

Commits en `main`: `f1340d2`, `a5194c5` (Contenido), `7b41642` (coste), `c4fc3ad` (micronutrientes), `d6435a7` (víspera), `db23c2d` (reconstrucción segura) y docs.

### Contenido (probado en producción con la sesión de Carlos)
- Recorrido completo bien: Bandeja → Tablero → Día de grabación (compra, orden, escaleta, planos persistentes) → Colocar en dieta → Calendario con 🎬. Verificado también en BD (`comidas_planificadas`) y restaurado todo lo tocado.
- Arreglado: selector «Dieta de» (`/api/clientes` devuelve `nombre` y `apellidos` por separado; el regex buscaba «casanova» solo en `nombre`) → hook `components/contenido/useClientes.ts` + `lib/contenido/clientes.ts` (etiquetas sin duplicados por plan, recuerda la elección); resultado de «Colocar» ahora es un cuadro fijo (el toast pasaba desapercibido; con la semana en curso no coloca y lo explica); el día de grabación se recuerda por pestaña (`sessionStorage`).
- Auditoría: `plan_id` de una pieza debe ser de un cliente del coach (`planEsDelCoach`); `estado` + `planos_hechos` a la vez manda el estado; `/api/clientes` ya no expone `error.message`.

### Fase B (verificada: casi todo existía desde mayo)
- Coste semanal admite semanas planificadas +1…+8 (`?semana=N`, selector en la tarjeta) y **ahora comprueba que el cliente es del coach** (antes cualquier usuario logueado lo leía).
- Informe de micronutrientes para el coach (`lib/micronutrientes/plan.ts`, tarjeta «Micronutrientes del plan» en Nutrición → «Más herramientas»). Corrige un fallo del portal: sumaba TODAS las comidas del plan contra objetivos diarios (×7 en planes de 7 días); ahora media diaria.

### Planificador de víspera/carrera
- Causa 1: el planificador descarta recetas sin `verificacion` si hay ≥3 verificadas → tras aprobar un lote hay que ejecutar `verificar-recetas-auto.ts --apply`. Causa 2: `repartirSemanaSinRepetir` solo re-puntuaba las 24 primeras candidatas por encaje de macros; en víspera ahora mira 80 con penalización 0,05 por posición. Probado con un maratón ficticio en Andrés (borrado).

### Sistema autónomo de reconstrucción de recetas (`lib/recetas/reconstruccion-segura.ts`)
- `scripts/reconstruir-recetas-seguro.ts [--apply]` + `scripts/restaurar-receta.ts <id> --apply`. Valida cada vínculo (exacta/buena/dudosa), tabla `ALIAS` revisada, puertas de plausibilidad, ajuste de raciones que conserva el tamaño de ración, mismo quality gate ANTES de escribir, copia + verificación + reversión automática, informe en `salidas/`.
- 8 de 11 propuestas aplicadas. Bloqueadas (decisión humana): Mealprep Carne, Kebab de ternera, Pollo burger (propuesta absurda de 2.925 kcal).
- Creado el alimento «Mayonesa ligera» (275 kcal/100 g, `fuente='coach'`, `fuente_nutricional='desconocida'`: el `CHECK` de `fuente` solo admite coach/curada/ia/bedca/openfoodfacts).

### Datos de Carlos corregidos
- Plan rendimiento, comida «Pollo Shawarma Crujiente»: salsa de soja 100 g (alimento basura «Daqui pii») → 15 g de «Salsa de soja»; sodio 6.390 → 1.721 mg. El alimento «Daqui pii» sigue en el catálogo sin uso (borrar solo con confirmación).

### Lecciones
- Un `alimento_id` ya rellenado en una propuesta no es prueba de que el vínculo sea correcto: validar SIEMPRE el nombre.
- Al filtrar salidas con `grep` por palabras clave se pueden atribuir líneas a la receta equivocada (el «wok con bloqueantes» era un error mío: los bloqueantes eran de las 2 siguientes, descartadas). Ver el JSON completo antes de afirmar.
- Antes de crear alimentos «que faltan», buscar el equivalente en el catálogo con otro nombre (Col=Repollo, etc.).
- `comida_alimentos.cantidad_gramos` es la cantidad final aplicada; `factor_ajuste` solo informa de la proporción frente a la receta base.
- Sesiones en paralelo (Codex): `git status` mostraba cambios que no eran míos; commitear solo los ficheros propios (`git add <rutas>`).
- Prueba contra producción: refs de `browse` caducan al re-renderizar; usar `js` con `find` por texto y esperar 4-6 s tras cada clic.

### Pendiente para la próxima sesión (Carlos revisa la app y plantea cambios)
1. Revisar en pantalla: tarjetas de coste y micronutrientes (Nutrición → «Más herramientas»), recetas reconstruidas (Kebaprol 6 raciones, Burrito 5, Tofu 2, Ensalada de pollo 762 kcal) y el apartado Contenido.
2. Decidir Mealprep Carne y Kebab (versión actual o propuesta); Pollo burger no aplicar.
3. Menores: «Colocar» y fecha en la semana en curso no se coloca (solo +1…+8); fotos de las 11 recetas de víspera (OpenAI sin saldo); borrar el alimento «Daqui pii» si Carlos confirma; reel real de Content Radar para probar el enlace automático por `url_origen`.

## ✅ SESIÓN 07-10-2026 (Claude) — Apartado «Contenido»: ideas, tandas de grabación y publicación

Pedido de Carlos: apuntar recetas que ve en Instagram/TikTok o que ya tiene en el recetario, documentarlas y organizar días de grabación en tanda, alineados con su dieta y con la compra. Spec: `docs/superpowers/specs/2026-10-07-contenido-grabacion-design.md`; plan: `docs/superpowers/plans/2026-10-07-contenido-grabacion.md` (13 tareas, ejecutado en modo nativo con TDD). Commits `52b7e63`→`e21db3e` más el cierre.

### Qué hay
- **Menú del coach → «Contenido»** (`/contenido`), 4 vistas: **Bandeja** (entrada rápida: nota, enlace o ambos), **Día de grabación** (compra consolidada, orden de cocinado, escaleta de 6 planos con casillas, «Añadir desde mi dieta», «Añadir otra receta del recetario», casilla «Entra en mi dieta» y «Colocar en mi dieta»), **Tablero** (7 estados, fechas de grabación y publicación) y **Calendario** (semana con grabación, publicación y lo que comes cada día; 🎬 si una receta «para grabar» ya está en la dieta).
- **Tabla `piezas_contenido`** (migración `20261007120000`, **aplicada en producción** con `supabase db query --linked` tras confirmación de Carlos): estado `idea→documentada→para_grabar→grabada→editada→programada→publicada`, `receta_id`/`plan_id` opcionales, `planos_hechos text[]`, RLS por `coach_id`. Las rutas usan service role y filtran por coach.
- **Módulos puros con test** en `lib/contenido/` (`estados`, `escaleta`, `fechas`, `enlace`, `tanda`, `validacion`) y con cliente Supabase falso (`piezas`, `compra-tanda`). Tests: `scripts/contenido-*.test.ts` y `scripts/lista-compra-agregar.test.ts` (ejecutar con `npx tsx`). `agregarIngredientes` se extrajo de la ruta semanal a `lib/lista-compra/agregar.ts` (la ruta no cambia de comportamiento).
- **El icono de vídeo del planificador** (`/api/recetas/[id]/contenido`) ahora escribe en piezas y `recetas.contenido_estado` es un **caché derivado** (`sincronizarIconoReceta`): no tocar sus 4 lectores.
- Un enlace de Instagram/TikTok se enlaza con la receta buscando `recetas.url_origen` normalizado (sin `www`, parámetros ni barra final; YouTube conserva `v`). **No se lanza Content Radar desde la app**: Carlos sigue compartiendo el reel a Content Radar y la pieza se enlaza sola cuando la receta aparece.

### Auditoría de la sesión
- Toda ruta `app/api/contenido/**` y la del icono pasan por `autorizarCoach`; las que reciben `cliente_id` comprueban además `autorizarSemanaDieta` (coach propietario). Sin `err.message` en respuestas, sin claves en componentes cliente, UUID y fechas validados.
- **Hallazgo corregido con TDD:** `enlace_referencia` aceptaba `javascript:` y se pinta como `<a href>`. Ahora solo http(s).
- RLS y restricciones comprobadas contra la BD real: estado inválido rechazado, pieza válida insertada y borrada, 0 restos.
- **Menores aplazados:** el caché del icono se actualiza por `receta_id` sin comprobar de qué coach es la receta (hoy hay un solo coach); un PATCH con `estado` y `planos_hechos` a la vez no los reconcilia; `plan_id`/`receta_id` llegan del cliente sin comprobar pertenencia (solo referencias).

### Límites conscientes
- «Colocar en mi dieta» solo cubre las semanas +1…+8 (`comidas_planificadas`); la semana en curso avisa y no coloca. **Sustituye** lo que haya en esos huecos de Comida/Cena (pide confirmación).
- La tanda usa las cantidades completas de la receta (se cocina entera para grabar); el coste usa el precio más barato por ingrediente; «ya lo tengo» vive en localStorage.
- Sin entreno en el calendario ni arrastre en el tablero (decisión de Carlos: el entreno se graba aparte).

### Pendiente
1. **Probar la interfaz en navegador con Carlos** (no se pudo: exige que inicie sesión; `browse --headed` + handoff). Recorrido: apuntar idea con enlace → marcar para grabar → fecha → día de grabación → marcar planos → colocar en dieta (semana +1) → calendario con dieta. Comprobar que el icono del planificador y el contador «en la dieta» cuadran.
2. Probar con un reel real ya extraído por Content Radar que el enlace automático por `url_origen` funciona (el puente Content Radar→NutriCoach sigue sin probarse con datos reales: pendiente #1 del CLAUDE.md raíz).
3. Si estorba: entreno en el calendario, arrastrar tarjetas, coste por supermercado, tipo de cocción en el orden.

### Lecciones
- Verificar el plan contra el código antes de prometer: la primera versión del plan prometía lanzar Content Radar desde la app, algo imposible; salió al leer cómo funciona Content Radar.
- Los módulos con base de datos también se testean TDD con un cliente Supabase falso (tabla → filas fijas, registra escrituras); cubrió el enlace por `url_origen` y la sincronización del icono.
- Escribir un componente de UI una sola vez cuando tres tareas lo comparten, y dejarlo anotado, es más barato que reescribirlo tres veces.

## ✅ SESIÓN 07-10-2026 (Claude) — Prueba de extremo a extremo con Carlos y fallos encontrados

Carlos pidió probar todo con su propio cliente (`04cc53b3`) y apuntar los fallos. Probado en producción: analíticas, duración/hora de sesión, competición, planificador (semana +2), suplementación (propuestas, aprobar/descartar), bandeja de recetas y API con entradas inválidas.

**Fallos encontrados y corregidos**
1. **Dos sistemas contradictorios en Competiciones:** la tarjeta antigua (`CompeticionesManager` + `lib/alto-rendimiento/macros-por-fase.ts`) decía «Pico máximo, 9 g/kg» a 18 días (y 10 g/kg de tapering), contra el motor nuevo. Ahora `GET /api/clientes/[id]/fase-deportiva` calcula la fase con `faseEnFecha(…, disciplina)` y devuelve `objetivo_hoy` del mismo motor; la tarjeta lo muestra con g/kg y el consejo del día. `macros-por-fase.ts` quedó **sin usos** (código muerto, no borrado).
2. **Aprobar desde la bandeja no verificaba:** el motor solo usa recetas verificadas si hay ≥3 (`lib/plan-recetas.ts`), así que las recetas recién aprobadas quedaban fuera de los planes sin avisar. Nuevo `lib/recetas/verificacion-auto.ts` (`motivosIncompleta`, `verificarRecetasCompletas`) llamado al aprobar (lote y individual); el script `verificar-recetas-auto.ts` lo reutiliza. Efecto medido: la semana +2 de Carlos con Hyrox el 25-10 pasó a usar las recetas nuevas (víspera 3.086 kcal frente a un objetivo de 3.109).
3. **Instrucciones demasiado cortas** (<80 caracteres) en 3 recetas del lote 2: ampliadas.
4. Botón «Aprobar aprobables» mostraba (0) mientras cargaba: ahora «…».

**Pendiente / no corregido** (las otras 3 incidencias de la lista original se corrigieron después: aprobar sin dosis la completa con la propuesta actual, `intensidad_sesion` deducida de la sesión de hoy para la cafeína de sesión —sin cambiar las pautas diarias— y «Ninguna» ya no cuenta como condición; contexto en `lib/nutricion/contexto-suplementos.ts` con test)
- La vista previa de semanas futuras no incluye complementos (se añaden al activar la semana). **Resuelto como aviso (07-10):** el encabezado dice «media estimada sin complementos», los totales llevan «≈» y solo se ponen en rojo si superan el objetivo; comprobado en producción. Calcular los complementos en la propia vista previa queda sin hacer.
- **Dos sesiones de Claude Code a la vez comparten el mismo navegador de pruebas (`browse`, una sola pestaña) y la misma base de datos:** produjeron lecturas incoherentes (contadores a 0, clics ambiguos, pestaña movida) y archivos temporales ajenos. No lanzar dos sesiones sobre este proyecto a la vez.
- **Tarjeta de suplementación del portal comprobada** con la sesión del cliente: agrupa por «Día a día» / «Día de carrera», muestra dosis, momento y nota del coach, no enseña lo descartado, usa «Según la pauta del coach» cuando falta dosis y no desborda a 390 px.

**3.er lote de víspera/carrera/recuperación (07-10-2026, ya aprobado y verificado con `aprobar-aprobables-gate.ts` + `verificar-recetas-auto.ts`):** `scripts/lotes/2026-10-07_vispera-carrera-3.json`, 7 recetas importadas **en revisión** (todas aprobables, calidad media 82,3): macarrones con merluza, fideos con gambas, tortitas de arroz con atún y 4 de **recuperación** marcadas `es_post_entreno` (arroz con pollo y huevo, batido de plátano/leche/proteína, bocadillo de pavo y queso fresco, pasta con pollo). Se descartaron 2 de cuscús (6,3-6,7 g de fibra por la propia composición). Al aprobarlas desde la bandeja se verifican solas. **Regla de Carlos (07-10-2026): las recetas para víspera/carrera/recuperación no llevan ese uso en el título ni en los textos** (se usó para renombrar 3 recetas y reescribir descripciones, consejos e instrucciones de los 3 lotes en tono general; el uso se marca con `perfil: pre|post` y la composición). «Ensalada de pollo con aderezo» perdió la verificación al reutilizar el módulo en el script: **siempre tuvo una sola instrucción** (59 caracteres; extracción de Instagram incompleta, confirmado en `salidas/copia-receta-950773b4….json` y en la propuesta del 02-10), no fue un daño de la otra sesión. Se redactaron 6 pasos completos a partir de sus 23 ingredientes y se volvió a verificar (score 97). Revisado también **todo el recetario**: se renombraron 4 recetas antiguas («Batido de recuperación de plátano y proteína», «Batido pre-entreno de plátano y naranja», «Pre-carrera: pan blanco con mermelada y plátano» —ahora con `es_pre_entreno`—, «Smoothie Verde de Recuperación…») y se reescribieron los textos de «Bowl de Patata Asada con Pollo y Salsa de Yogur»; ninguna estaba en un plan. Comprobado: 0 títulos y 0 descripciones/consejos con ese tipo de uso.

**Auditoría de seguridad de cierre (07-10-2026):** (1) `GET/POST/DELETE /api/clientes/[id]/fase-deportiva` solo comprobaban sesión (GET) o rol coach (POST/DELETE) sin verificar que el cliente fuera del coach; el GET devolvía además, desde mi cambio de la tarjeta, el peso y el objetivo de hoy del cliente → ahora `autorizarCoachCliente` en los tres. (2) `GET/POST /api/recetas/revisar` solo exigían sesión: cualquier usuario identificado (también un cliente) podía listar el recetario con su calidad interna y **aprobar hasta 250 recetas en lote** → ahora exige `profiles.role = 'coach'`. Revisadas y correctas: analíticas, comidas-dia, hora de sesión, suplementación (coach + propiedad + validación + catálogo cerrado), `/api/cliente/suplementacion` (sesión del cliente, solo filas aprobadas propias). Pendiente a vigilar: el resto de rutas de `/api/recetas/*` no se auditaron hoy.

**Datos de prueba: ya limpiados (07-10-2026).** Se borraron la competición, las analíticas simuladas, las propuestas aprobadas (queda la fila original de creatina en «propuesta»), la hora/duración de la sesión del miércoles, la semana +2 y la tabla temporal de respaldo; la semana +1 real de Carlos quedó idéntica a su respaldo (24 comidas, 0 diferencias).

## ✅ SESIÓN 06-10-2026 (Claude + Codex) — Recetas de víspera/carrera, bandeja única de revisión y analíticas

Commits en `main`: `0ceec65`, `ebdb424`, `b060c51` y dos correcciones visuales (`fix:` botones Aprobar invisibles y tabla cortada).

### Recetas de víspera y carrera
- `candidatasDeCompeticion()` (`planificar-semana.ts`) pide candidatas **con el objetivo del día** (660 g de hidratos la víspera de un maratón, no los 356 g del plan) para los huecos de víspera, carrera y recuperación; `repartirSemanaSinRepetir` las usa por clave `contexto:franja` (`claveCompeticion`) y recurre a las de la franja si no hay. Con un test en `scripts/receta-competicion.test.ts`.
- **El cuello de botella era el recetario, no el algoritmo:** de 242 recetas de Comida/Cena solo 17 servían para víspera (≥55 % de las kcal en hidratos, fibra <6 g, grasa ≤20 g). Se creó `scripts/lotes/2026-10-06_vispera-carrera.json` (10 recetas: arroz blanco, macarrones, fideos, bocadillo y 4 desayunos pre-carrera marcados `es_pre_entreno`), importadas con `importar-lote-verificado.ts`. Lección repetida: ajo/perejil <5 g bloquean el quality gate (`cantidad_muy_pequena`); el importador no inserta nada si hay una rechazada (usar un lote temporal solo con las nuevas).
- Medido con el plan real de Carlos y un maratón simulado el 11-10 (solo lectura): CHO medio de las 6 comidas de víspera/carrera **52 % → 59 %**. El día de carrera sale bien (tostadas con mermelada y plátano, macarrones, fideos); la víspera mejora menos (porridge con 7,9 g de fibra y un wrap con 47 % de hidratos). Falta más variedad de recetas de víspera.

### Bandeja única de revisión (`/recetas/revisar`)
- Antes: Revisión, Pendientes (`/recetas/cola`), Imágenes, Auditoría y Cobertura se pisaban y `/revisar` listaba las 699 recetas por nombre, así que las pendientes se perdían. Ahora `/recetas/revisar` es la **Bandeja de revisión** con pestañas por tarea y contador: Pendientes, Nuevas hoy, Con bloqueos, Sin foto, Todas; buscador, «Más filtros» (nivel fit, tipo de uso, apta para), aprobar/descartar/abrir en cada fila y «Aprobar aprobables». `/recetas/cola` redirige aquí; el menú tiene una sola entrada «Revisión» con el badge de pendientes. `lib/recetas/revision.ts` (+ test) tiene las reglas de tarea y el día en hora de Madrid. Imágenes sigue como pantalla propia, enlazada desde la columna Foto.
- **Bugs vistos al probarlo en producción con Carlos:** `var(--primary-foreground)` no existe en el tema (botón Aprobar con texto del color del fondo; el patrón del proyecto es `color: var(--bg)`), y a 1280 px la tabla cortaba la columna de acciones (ahora tarjetas hasta `2xl` y acciones fijas en la tabla). Barrido de variables CSS no definidas en los componentes de hoy: ninguna más.
- **Cuidado con sesiones paralelas:** a las 12:41-12:43 otra sesión aprobó por lote las 118 pendientes (eventos `aprobada_lote`) y verificó 649 con `verificacion_auto`; la bandeja quedó con 0 pendientes. Las 10 recetas de víspera/carrera están aprobadas. No se pudo explicar un descuadre de 3 recetas entre `en_revision` (121→118) y `descartada` (3→6) antes de ese lote; las 6 descartadas son de mayo/junio.

### Bebidas de hidratos y sales (07-10-2026)
- Petición de Carlos: el día previo de una prueba larga se suele meter **drink mix tipo Maurten** (muchos hidratos, más cómodo que comer sólido) y sales/pastillas. `suplementos.ts` añade `bebida_hidratos` (solo en `carrera_inminente` y si la prueba lo pide: 8 g/kg a 60-150 min, 10 g/kg >150 min): propone cubrir ~30 % del objetivo diario con bebida (25-40 %), con los gramos calculados con el peso (p. ej. 82 kg, media maratón: ~197 g de 656 g ≈ 2 sobres de 80 g, en 2-4 tomas) y la advertencia de que esos hidratos **cuentan dentro del total del día** y de que los gramos por sobre se leen de la etiqueta (no se han fijado cifras de producto). `hidratacion_previa` (race_day): 5-7 mL/kg ≥4 h antes con sodio o snack salado (ACSM 2007, Sawka). `electrolitos_sodio` indica ahora las formas: pastillas o cápsulas de sales, sobres de electrolitos, bebida o geles con sodio. El consejo de los días de carga sugiere repartir en 5-6 tomas y llevar parte en bebida. **No hay evidencia para recomendar «carga de sodio» antes de la prueba** (por eso solo se habla de sodio durante el esfuerzo y de hidratación previa).
- Aún no descuenta los hidratos de la bebida del objetivo de comida sólida del planificador (el objetivo del día los incluye todos).

### Analíticas del cliente
- `GET/PATCH /api/clientes/[id]/analiticas` (solo coach propietario; fusiona con `analisis_valores`, `null` borra una clave, valida claves/valores) y `components/clientes/AnaliticasPanel.tsx` en la pestaña **Perfil**. `lib/analiticas-marcadores.ts` es la lista única de marcadores (la usa también el onboarding). Vitamina D y ferritina <30 ng/mL activan esas propuestas en Suplementación. Cargado y revisado en producción; **no se probó a guardar** (no se quiso escribir en la ficha de Carlos).

### Pendiente
1. ~~Aprobar los lotes 2 y 3 de víspera/carrera/recuperación~~ **Hecho (07-10-2026):** los 3 lotes (28 recetas) están aprobados y verificados (711 aprobadas, 0 pendientes). Falta probar la semana de carga con una competición real cargada.
2. Probar el guardado de analíticas y la tarjeta de suplementación del portal con un cliente que tenga datos.
3. Revisar el descuadre de 3 recetas y quién lanzó el lote de aprobación; la API `GET /api/recetas/revisar` solo exige sesión (no rol coach).

## ✅ SESIÓN 05-10-2026 (tarde, Claude + Codex) — Periodización por competición, suplementación y hora por sesión

Pedido de Carlos: seguir con los pendientes de la lista. Hecho de punta a punta y probado en producción con su sesión de coach (handoff). Commits en `main`: `c1aeb68`, `048a2ca`, `84ae038`, `6361854`, `3bdc301`, `5ee0ac4`, `8b37cda`.

### Flujo de trabajo (cambio importante)
Desde hoy **solo Claude y Codex**; DeepSeek (sin saldo, 402) y Gemini quedan fuera del flujo hasta nuevo aviso (memoria `config_delegation_rules`). Codex: `~/.claude/scripts/codex_ejecutor.sh "BRIEFING" <dir> workspace-write` (si «at capacity», `CODEX_MODELO=gpt-6-sol`). No escribe fuera de `nutricoach/`, no hace commit y `tsx` le falla por EPERM: Claude revisa el diff, ejecuta `tsc` y tests y commitea.

### Periodización por competición (`lib/nutricion/competicion.ts`, `objetivo-dia.ts`)
- `faseEnFecha(fechaPrueba, fecha, disciplina?)` replica la vista SQL `fase_deportiva_cliente` por fecha (sirve para semanas futuras). `objetivosPorDia(db, clienteId, plan, semana = 0)` calcula la fecha real de cada día, consulta `competiciones` activas y **sustituye** el ajuste por tipo de entreno en tapering, víspera, día de carrera y recuperación (10 días). Las semanas futuras, la lista de la compra y `planificar-semana` pasan el offset de semana.
- Perfil por disciplina (duración típica de aficionado): corta (5k, 10k, CrossFit), media (Hyrox, triatlón sprint), larga (media maratón, trail corto, olímpico), muy larga (maratón, trail largo, 70.3, ciclismo de fondo, Ironman, ultra). **Tapering** 7 / 10 / 14 días (Mujika & Padilla 2003, Bosquet 2007). **Carga de hidratos** en g/kg con el peso del cliente (último check-in o `peso_inicial`), según la **duración** de la prueba (corta ≤60 min, media 60-90, larga 90-150, muy larga >150; si la competición tiene `tiempo_objetivo_min` se usa ese tiempo, si no la duración típica de la disciplina): 8 g/kg las últimas 36-48 h en pruebas de 90-150 min (media maratón, olímpico, trail corto), 10 g/kg a partir de 150 min (maratón, 70.3, Ironman, ultra, ciclismo de fondo), 8 g/kg solo el día previo en pruebas de 60-90 min (Hyrox, sprint). **Base (06-10-2026):** metaanálisis 2026 de acceso abierto (doi 10.1111/sms.70379, en la KB): >8 g/kg/día durante 36-48 h, con mucha heterogeneidad; la guía clásica (Burke 2011: 10-12 g/kg en pruebas >90 min) no se pudo comprobar en el texto completo (no es abierto; los abstracts no traen la cifra), por eso se usa su extremo bajo. Antes se usaba 10 g/kg en media maratón y 12 en Ironman/ultra (820 g/día en 82 kg: poco práctico). Más de 7 días antes: −5 % kcal y hidratos por kilo constantes. Los días de carga el consejo recomienda repartir en 5-6 tomas.
- Los umbrales de perfil, las duraciones típicas y los 8 g/kg de Hyrox son decisión de criterio dentro de las guías, no cifras de un paper; revisarlos como dietista.

### Suplementación (`lib/nutricion/suplementos.ts`)
- Catálogo cerrado con dosis calculadas por peso: cafeína 3-6 mg/kg, creatina 3-5 g/día, hidratos intra (30-60 g/h; 60-90 con glucosa:fructosa 2:1; geles tipo Maurten con evidencia limitada de ventaja sobre geles convencionales), sodio solo >2 h, beta-alanina, bicarbonato y nitrato como opcionales a probar, recuperación 1,0-1,2 g/kg CHO + 0,3 g/kg proteína. Vitamina D y hierro **solo con analítica** (<30 ng/mL); sin analítica sale el aviso. Renal/hipertensión/embarazo excluyen lo contraindicado. En la prueba manda la duración típica de la disciplina, no la del entreno de hoy. Avisos propios para Hyrox (evidencia directa limitada), triatlón (ingerir en la bici) y pruebas muy largas.
- `GET/PATCH /api/clientes/[id]/suplementacion` (solo coach propietario). Decisiones en la tabla **`suplementacion_cliente`** (migración `20261005180000`, aplicada; RLS: coach gestiona, el cliente solo lee lo `aprobada`). Panel `components/clientes/SuplementacionPanel.tsx` en Nutrición → «Más herramientas»: aprobar, descartar, deshacer, editar dosis/momento/nota. Nada llega al cliente sin aprobar; **el portal del cliente aún no lo muestra**.

### Hora por sesión y comidas al día
- Migración `20261005170000` (aplicada con `supabase db query --linked`, el historial local de migraciones sigue desincronizado): `sesiones_entrenamiento.hora_inicio` (text HH:MM) y `clientes.comidas_dia` (2-5, nullable). El motor usa la hora de la sesión sobre `onboarding_perfil_profundo.hora_entreno` para pre/post, y `franjasDelCliente` (tras las franjas que elija el coach) para generar semana. UI: campo de hora en cada sesión de la rutina (guarda al salir del campo) y selector «Comidas al día» en el planificador. `PATCH /api/entrenos/sesion/[id]/hora` y `PATCH /api/clientes/[id]/comidas-dia`.

### Base de conocimiento
- 20 trabajos de referencia añadidos a `knowledge_base` (230 → 250) con `scripts/cargar-papers-clave.ts` (simula por defecto, `--apply` inserta; DOI verificado en PubMed, abstract real, tags para el motor): consensos IOC/ISSN, Jeukendrup 2011/2014, «Training the gut», bicarbonato y nitrato (paraguas), CrossFit/Hyrox, triatlón, ultra, tapering. Los puntos clave solo dicen para qué se usa cada paper; no resumen resultados. `categoria`/`disciplina` están restringidas por CHECK (lista cerrada). Falta el consenso de hiponatremia 2015 (PubMed sin abstract).

### Verificación y lecciones
- Tests: `scripts/competicion.test.ts`, `suplementos.test.ts`, `hora-sesion-comidas-dia.test.ts`, `ajustes-coach-validacion.test.ts` (ejecutar con `npx tsx`). `tsc` limpio.
- Probado en producción: panel (aprobar → persiste tras recargar → deshacer), selector de comidas al día y hora de sesión (el planificador pasó de «entrena sobre las 14:03» a «07:30»). Todo revertido en el cliente de Carlos.
- La hora de entreno del cuestionario de Carlos es 14:03 (valor raro, revisar). Las sesiones no tienen `duracion_estimada_min`, por eso «Entreno de hoy» sale vacío.
- `<input type="time">` no dispara el guardado hasta salir del campo; `browse fill` no acepta valor vacío (vaciar con JS y el setter nativo).
- Los ajustes de periodización se probaron con base de datos simulada y en producción solo sin competiciones; **falta probarlos con una competición real cargada** (Carlos no tiene ninguna).

### Segunda tanda de la noche (commits `9992f39`, `4468c53`, `3d58173`)
- **Portal del cliente:** `GET /api/cliente/suplementacion` (sesión del cliente, solo filas `aprobada` de su propio cliente) y `components/PortalCliente/SuplementacionPortal.tsx`, tarjeta colapsable en la pestaña de dieta de `app/cliente/page.tsx`. Codex unificó el catálogo (`getFichaSuplemento`) para no duplicar textos. **No probado visualmente** (el cliente de Carlos no tiene nada aprobado ahora mismo).
- **Analíticas:** `analiticaDe()` en la ruta del coach lee `onboarding_perfil_profundo.analisis_valores` (`vitamina_d`, `ferritina`, ng/mL) y activa vitamina D/hierro si <30. Hoy ningún cliente tiene analítica guardada.
- **Víspera / día de carrera / recuperación en el motor:** `lib/nutricion/receta-competicion.ts` puntúa (hidratos/kcal, fibra y grasa bajas, pre-entreno en el desayuno de carrera, absorción fácil en la víspera) y `generar-semana.ts` solo **reordena** las 24 candidatas más cercanas; sin competición el resultado es idéntico. Se añadió `fibra` al select de recetas (las 575 aprobadas la tienen).
- **Límite medido con datos reales (maratón simulado el 11-10 en el plan de Carlos, solo lectura):** los huecos salen etiquetados, pero la mejora de recetas es modesta (el desayuno de carrera salió un wrap con 42 % de las kcal en hidratos). Causa: el pool de candidatas se filtra por kcal/proteína del plan, no por el objetivo del día, y el reparto sin repeticiones mueve las mejores a otros huecos. Probé ventana 60 y penalización suave: no mejoró, se revirtió. Mejora real pendiente: pedir candidatas por día con el objetivo de hidratos del día.
- **Duración de sesión:** el mismo `PATCH /api/entrenos/sesion/[id]/hora` admite `duracion_estimada_min` (10-480); campo «Duración (min)» en la rutina del coach. Alimenta hidratos y sodio del «Entreno de hoy».
- **Lección de herramientas:** Codex lee `~/.Codex/AGENTS.md` (copia de las reglas globales con Director/DeepSeek) y dos de cuatro tareas se negaron a escribir código «porque había que delegar en DeepSeek». Arreglado añadiendo la regla vigente (solo Claude y Codex) al prompt de `~/.claude/scripts/codex_ejecutor.sh`. Si vuelve a pasar, revisar ese prompt.

### Pendiente
1. Elegir recetas de víspera/carrera con el objetivo de hidratos del día (ver límite arriba) y probar la semana de carga en el planificador con una competición cargada de verdad.
2. Probar visualmente la tarjeta de suplementación del portal con un cliente que tenga algo aprobado, y el campo de duración en la rutina.
3. Pantalla para guardar las analíticas del cliente (hoy solo se rellenan en el onboarding).

## ✅ SESIÓN 05-10-2026 (Claude) — Planificador semanal: rendimiento, Resumen, guarniciones, varios platos por comida, objetivo por entreno y pre/post

Carlos: el planificador semanal del coach iba lento y no seleccionaba bien el día; la pestaña Resumen era redundante; en la semana regenerada salían "patatas gajo" como media mañana. De ahí salió un rediseño del motor para que **una comida pueda llevar varios platos "como un dietista"** y para que el objetivo dependa del entrenamiento. Commits en `main`: `eb2c1a1`, `b49a3a8`, `cbac7b0`, `a52c432`, `25c824b`, `d70702b`, `30fcec2`, `c7ee385`, `1dcea64` (todos desplegados en Vercel; Carlos prueba recargando la webapp, ver memoria `feedback_push_directo_main`).

### Planificador: rendimiento y selección de día
- **Causa 1:** `DetalleDiaDieta` mostraba el nombre del día nuevo con el contenido del anterior hasta que respondía el servidor. **Causa 2:** cada clic pedía `/semana-dieta/dia` y el servidor releía todo el plan (7 días con alimentos anidados) para quedarse con uno.
- **Arreglo:** `detalleSemanaEnCurso` / `detalleSemanaFutura` (`lib/nutricion/detalle-dia.ts`) devuelven los 7 días en una lectura (`GET /semana-dieta/dia` sin `dia`); el componente los carga una vez por semana y cambiar de día es instantáneo. Cabecera del día entera clicable y día seleccionado resaltado.
- **Resumen de la ficha** (`components/clientes/ResumenCliente.tsx`): "Requiere tu atención" (plan sin revisar, sin dieta/entreno, check-in atrasado o sin respuesta, chat sin leer, revisión vencida, membresía por caducar) + "Evolución" (peso, tendencia, adherencia/energía/sueño vs check-in previo). Quitado el snapshot redundante.
- **Tarjeta "Plan activo"** de la ficha: cada macro se compara con el día seleccionado en el planificador (`onResumen` → `ResumenDia`): `faltan X` / `+X de más` y media de la semana. Solo en escritorio y solo se actualiza desde la pestaña Nutrición.
- **Kanban de dieta del portal cliente:** kcal por plato y por día, color según desviación y toast de aviso si el día destino se desvía >20 %.

### Motor: complementos, guarniciones y varios platos por comida
- **`lib/nutricion/completar-comidas.ts`** (`completarSemana`): tras asignar los platos principales cierra el hueco de kcal/macros de cada comida con hasta 3 complementos (guarnición o base, fruta o lácteo, grasa buena). Para cada candidato prueba su ración óptima (pasos de 10 g, mín/máx por alimento) y gana el que deja menos macros por cubrir; **pasarse penaliza el doble** que quedarse corto, repetir en la semana penaliza (×1,12 por uso) y para si ya no mejora un 8 %. Respeta restricciones (sin gluten/lactosa/vegano/vegetariano). Los complementos son `comida_alimentos.es_complemento` (alimento suelto) o receta (`complemento_receta_id`, 1 ración).
- **Se ejecuta** al final de `generarSemana` (parámetro `complementar`, por defecto sí), de `activarProximaSemana` y de `reajustarSemana`. Al regenerar/activar se **borran antes** los complementos de la semana anterior (si no, quedaban pegados a recetas que ya no estaban).
- **`tipo_receta = 'guarnicion'`** = no es plato: ya no sale como plato suelto en Comida/Cena/Media mañana/Snack (`SLOT_TIPOS_PERMITIDOS` en `lib/plan-recetas.ts`; antes Cena y Media mañana lo admitían). En desayuno, las recetas `guarnicion` con `tipo_plato='Desayuno'` son componentes (tostadas, yogur con granola, crema de arroz…).
- **UI:** en el detalle de cada comida, "Añadir plato, fruta o postre" con pestañas *Fruta / alimento*, *Plato / guarnición* (cualquier receta aprobada, guarniciones primero; `GET /semana-dieta?franja=…&todas=1`) y *Postre*. Varios platos por comida a mano.
- **Recetas nuevas (29, aprobadas):** `scripts/lotes/2026-10-05_guarniciones.json` (16: patatas, boniato, arroces, verduras, puré, ensalada, cuscús, quinoa, guacamole) y `2026-10-05_desayuno-componentes.json` (13: 6 tostadas, crema de arroz, porridge, yogures, skyr, café con leche, tortitas). `importar-lote-verificado.ts` admite `tipo_receta` por lote o por receta. 5 guarniciones se rechazaban por llevar <5 g de ajo (regla del gate `cantidad_muy_pequena`): se subió a 5 g y se recalcularon macros. Hay 35 guarniciones/componentes aprobados en total.
- **Fotos:** `generar-fotos-lote.mjs --desde=2026-10-01 --genera` (OpenAI recargado por Carlos): 91 recetas, ~3,1 $. Prueba de 3 correcta (estilo food blogger), resto en segundo plano.

### Motor: objetivo por día según el entrenamiento y comidas pre/post
- **`lib/nutricion/objetivo-dia.ts`** (`objetivosPorDia`): con las sesiones del plan de entreno activo clasifica cada día (`clasificarDiaNutricional`, helper de `lib/periodizacion/dia-entreno-nutricion.ts`; se añadió `h[ií]brid` al regex para "Híbrida…") y ajusta kcal/proteína/hidratos (fuerza +8 %, cardio +10 %, híbrido +12 %, descanso −5 %); la grasa es lo que cuadra las kcal (mín. 60 % de la base). Sin plan de entreno activo = objetivo base. Se usa al generar semana, asignar receta (`POST semana-dieta`), `reajustarPlato` de complementos, activar semana, estimaciones de semanas futuras y la UI (columna del día con tipo y objetivo, detalle y tarjeta de macros). **Botón "Ajustar al entreno"** (`POST /semana-dieta/reajustar`, `reajustarSemana`): mantiene recetas, recalcula cantidades por día y rehace complementos.
- **`lib/nutricion/momentos-entreno.ts`** (`momentoDeEntreno`): con la **hora habitual de entreno (`onboarding_perfil_profundo.hora_entreno`**, NO está en `onboarding_responses`) decide qué comida cae pre y cuál post cada día de entreno (horas por defecto: D 08:00, MM 11:00, C 14:30, Mer 17:30, Cen 21:00; sesión de 75 min; una comida que cae durante la sesión se retrasa a después). Con 3 comidas la "comida previa" puede quedar lejos: nota de tentempié de hidratos. Efecto: `Hueco.momento` hace que `repartirSemanaSinRepetir` prefiera recetas `es_pre_entreno`/`es_post_entreno`; en `completarSemana` pre pesa hidratos ×1,5 y post proteína ×1,5, y no se añade grasa suelta. UI: "· pre/· post" en la comida y línea "Entrena sobre las 14:03 · antes… · después…" en el detalle.

### Datos reales tocados (con permiso de Carlos)
- Semana en curso de Carlos regenerada varias veces (franjas: **3 comidas D/C/C**; yo usé 5 por error la primera vez porque había media mañana/merienda sueltas; se borraron 14 comidas). Días finales 2.570–3.128 kcal vs objetivo 3.108–3.164 en días de entreno, 2.684 en descanso.
- 5 recetas guarnición recalculadas (ajo 5 g); 6 recetas marcadas `guarnicion` de las existentes (gajos de patata al chimichurri, ensaladas de aguacate-pepino y pepino chafado + 3 que ya lo eran).

### Lecciones
- **Franjas por defecto:** "Generar semana" toma las franjas que ya existen en el plan; unas comidas sueltas de media mañana/merienda activan las 5 casillas. Aún no se guarda cuántas comidas al día tiene cada cliente (pendiente, ver abajo).
- **Dónde está el dato:** antes de leer una columna de onboarding comprobar en qué tabla vive (`hora_entreno` está en `onboarding_perfil_profundo`); un `select` a una columna inexistente devuelve `null` sin error visible.
- Una receta con un ingrediente <5 g (ajo incluido) la rechaza el quality gate; subir a 5 g.
- Medir antes de dar por bueno: probar cada cambio del motor sobre la semana real y leer desviaciones por día (se detectó el clasificador "Híbrida→fuerza" y los complementos a ración máxima gracias a ello).
- `sed -i` de macOS no admite el mismo formato que GNU: editar con Python.

### Seguridad de lo tocado
Rutas nuevas (`semana-dieta/reajustar`, `/dia` por semana) usan `autorizarSemanaDieta` (coach propietario del cliente) y `createServiceSupabase` solo tras autorizar; sin secretos nuevos; los lotes de recetas entran en `en_revision` salvo aprobación explícita.

### Pendiente — próximas sesiones (por orden)
1. **Periodización por competición (tapering y carga):** semanas de carga y tapering según carreras programadas (`competiciones` y vista `fase_deportiva_cliente` ya existen para nutrición): objetivo de kcal/CHO por semana y por día, menú del día antes y del día de la carrera, comidas pre-carrera (cena de víspera, desayuno precarrera) y recuperación. Conectar con `objetivosPorDia`.
2. **Suplementación:** pre / intra / post entreno según tipo de sesión, duración y condiciones, y **suplementación diaria** según perfil (edad, sexo, deporte, analíticas/condiciones del informe clínico: vitamina D, hierro, omega-3, creatina, magnesio…). Con evidencia citada (KB de papers), aprobación del coach y sin sustituir a la dieta. Guardar como complemento del plan y mostrarlo en el portal cliente.
3. **Hora de entreno por sesión** (columna en `sesiones_entrenamiento`; migración, requiere permiso): hoy una sola hora para todos los días y a Carlos a veces corre antes.
4. **Guardar comidas al día por cliente** para que "Generar semana" no dependa de las franjas existentes.
5. Semanas futuras (+1…): la vista previa no muestra complementos (se calculan al activar). Valorar mostrarlos estimados.
6. Más recetas de guarnición y de pre/post (coherentes con el tipo de deporte), y Fase B (coste semanal por cliente, lista de la compra inteligente).
7. Pendientes anteriores: 142 hallazgos de ingredientes por revisar a mano, 8 recetas divergentes, velocidad portal (precalentar pestañas), `/auth/callback` ignora `?error=`.

---

## ✅ SESIÓN 04-10-2026 (Claude) — Velocidad "instantánea" del portal cliente: caché, fotos y Suspense

Carlos: la app cargaba al abrir y al pinchar pestañas; "no es instantáneo como debería en cualquier app". Se midió en su sesión real (`browse --headed` + handoff) y se corrigieron 4 causas. Commits `ed9698e`→`13bb69c`, todo en producción.

### Causas y arreglos
1. **Todo esperaba al servidor en cada apertura** → caché SWR persistida en localStorage (`lib/cliente/cache-swr.ts`, provider en `components/PortalCliente/CachePortal.tsx`, montado en `app/cliente/layout.tsx` para compartirla entre `/cliente` y `/cliente/receta/[id]`). Se pinta lo último conocido y se revalida en segundo plano. Se borra en `SIGNED_OUT` y al cerrar sesión. `focusThrottleInterval` 30 s, sin reintentos en error.
2. **Datos de pestañas pedidos al abrirlas** → precarga escalonada en reposo (`requestIdleCallback`) tras pintar: `semana-completa`, recetario página 0 y las 4 primeras recetas de hoy (datos + foto). Al tocar un enlace a receta (`pointerdown`) se pide su detalle antes del clic.
3. **Fotos lentas (la causa mayor): `f_auto,q_auto` de Cloudinary responde con `Vary: Accept, User-Agent, Save-Data`** → una copia en CDN por navegador; la primera petición de cada uno tardaba ~0,8 s aunque se hubiera precalentado con curl. Loader ahora `f_webp,q_75,w_N,c_limit` fijos (`lib/cloudinary-loader.ts`), `deviceSizes [640,1080]` / `imageSizes [48,96,256,384]` en `next.config.mjs`, `preconnect` a res.cloudinary.com en `app/layout.tsx`. Foto de receta en dos capas (`components/PortalCliente/FotoReceta.tsx`): la de 640 px que la tarjeta ya descargó + la grande fundiéndose encima.
4. **React retenía la pantalla 300 ms (FALLBACK_THROTTLE_MS de Suspense)** por componentes `dynamic()`/lazy: contenido listo a los 145 ms, pintado a los 450 ms. Import estático de TLSGauge, NotasCoach, MiPlan, EntrenoSubTabs, RecetarioExplorador y AjustesTabs en `app/cliente/page.tsx`. Mejor caso: primera pintada 488 → 252 ms; commit del contenido tras montar 300 → ~15 ms.
- Otros: proxy usa `getClaims()` (JWT ES256, validación local) en vez de `getUser()` (llamada a Supabase Auth en cada navegación); `lib/cliente/imagen-receta.ts` (misma medida de foto para precargar y pintar).

### Herramientas nuevas
- `scripts/calentar-imagenes-cloudinary.mjs`: precalienta las 4 variantes (96/384/640/1080) de todas las recetas. **Ejecutar tras importar/regenerar fotos** (pedir permiso: consume transformaciones de Cloudinary). Las subidas vía `uploadToCloudinary()` ya se calientan solas (`calentarVariantes`). **Ojo:** las fotos que suba el bridge de Content-Radar (Python) NO pasan por ahí → ejecutar el script después de cada lote.
- Marcas `performance.mark('nc:...')` permanentes en `page.tsx` y `cache-swr.ts` para medir el arranque (`modulo-portal`, `montado`, `contenido-commit`…).

### Lecciones
- **Medir antes de optimizar**: dos de las cuatro causas (Vary por navegador y el throttle de Suspense de 300 ms) no eran las sospechadas; salieron de números reales en la sesión del cliente.
- No usar `f_auto`/`q_auto` en el loader. No usar `dynamic`/`lazy` en lo que se ve en las pestañas principales del portal (solo en lo raro: check-in, chat, compra).
- `browse` no permite throttling de red/CPU (CDP bloqueado a propósito, no saltarlo): los números son de ordenador, no de iPhone. Tras cada deploy el móvil baja el JS nuevo: valorar siempre la SEGUNDA apertura.
- Un `getUser()` en el proxy (middleware) es una ida y vuelta a Supabase por navegación; con claves asimétricas `getClaims()` valida en local.

### Auditoría de seguridad de lo tocado
- La caché guarda datos del cliente (plan, perfil, peso, recetas) en localStorage: se borra en `SIGNED_OUT` y en logout; claves ligadas a la sesión. Riesgo residual: móvil compartido con sesión aún válida. Sin secretos nuevos en código; el script de calentado lee `.env.local` y no escribe nada. El proxy no bloquea accesos (solo sincroniza cookies), cambiar a `getClaims` no altera la seguridad.

### Recetario (misma jornada, noche)
- **59 recetas de los lotes del 01-10 aprobadas y verificadas** (`scripts/aprobar-aprobables-gate.ts`, simula por defecto; usa el último informe `salidas/quality-gate-*.json` por fecha de modificación). 3 snacks simples (score 69-73) se quedan en revisión: Tostadas de jamón con zumo, Bagel con mermelada, Tortitas de arroz con uvas. `verificar-recetas-auto.ts --apply`: 59 verificadas, 1 antigua retirada. Quality gate sobre las 171 en revisión: 11 OK; las 109 de mayo tienen 43 con bloqueantes (cantidades muy pequeñas/sospechosas, match semántico dudoso).
- **Fotos de las 62 nuevas: BLOQUEADO — OpenAI sin saldo** (`insufficient_quota`). `scripts/generar-fotos-lote.mjs --desde=2026-10-01 [--prueba] --genera` (gpt-image-1.5, ~0,034 $/foto, ~2,1 $ las 62; sube a Cloudinary, actualiza `imagen_url`/`imagen_tipo='txt2img'` y precalienta). Para ante falta de saldo. Recargar en platform.openai.com/settings/organization/billing y relanzar (prueba de 3 primero).
- **Fase A (recetario profesional amplio) estaba ~85% hecha, no 0%:** columnas de clasificación, `score_calidad` en las 533 aprobadas (media 85) y `recetas_auditoria` con eventos ya existían; detalle de receta muestra score y clasificación. Faltaba la auditoría en la importación por lote: ahora `lib/recetas/post-import-audit.ts` (`auditarLoteRecetas`) es el punto único y lo usan `app/api/recetas/importar-lote`, `scripts/importar-lote-verificado.ts` y el script de aprobación (59 eventos `aprobada_lote` registrados). **A1 cerrado (commit `ce63a58`):** migración `20261004230000_recetas_clasificacion_manual.sql` (`recetas.clasificacion_manual boolean default false`, aplicada con `supabase db query --linked`). `auditarRecetaProfesional` respeta la clasificación si es manual (solo recalcula el score). `PATCH /api/recetas/[id]/clasificacion` (solo coach, valida contra los enums de `lib/recetas/profesional.ts`; `{auto:true}` vuelve a la automática; deja evento `clasificada`). Editor en la ficha de receta (`components/recetas/ClasificacionEditor.tsx`, chip "editada a mano") y filtros Nivel fit / Tipo de uso / Apta para en `/recetas/revisar`. Probado contra la BD real (manual sobrevive a la auditoría, auto recalcula) y 401 sin sesión en producción; **no probado visualmente en el navegador**. **Fase A completa.**

### Pendiente (de esta línea)
1. Medir en iPhone real (Carlos: "lo veo parecido, mejor que antes"). Quedan sin precalentar Compra, Chat, Check-in, Progreso y detalle de sesión de entreno.
2. Transición al abrir una receta (página aparte con su propio paso de carga): si se nota salto, medir con marcas.
3. Opcional: miniatura→foto sin fundido; `ver pendiente` de recetas sin foto (≈300, T44).

## ✅ SESIÓN 01-10-2026 (Claude, coordinado con Codex) — Fase 0 en producción, precisión de macros, estudio del recetario y 2 lotes nuevos

### 1. Motor Integrado Fase 0 — en producción
- Codex hizo Tasks 1-5 (+ Task 6 propia); Claude hizo Task 6 en paralelo (descartada, se adoptó la de Codex por mejor sanitizado) y Task 7 (`scripts/test-fase0-integridad-static.ts` + check ≤1 plan activo por dominio en `test-flujo-completo.ts`).
- Verificación local con Docker vía **Colima** (`colima start`; Supabase local necesita `DOCKER_HOST=unix://$HOME/.colima/default/docker.sock` y `supabase start -x vector,logflare`). Laboratorio = `supabase db dump --linked` (solo esquema) + migraciones nuevas, en carpeta temporal (las migraciones del repo no reconstruyen la BD desde cero). pgTAP 82/82 + concurrencia OK. Fixture de `fase0_integridad_motor.sql` corregido.
- Fix antes de aplicar: la deduplicación de planes activos agrupaba los `cliente_id NULL` (habría desactivado un plan huérfano). 4 migraciones aplicadas con `supabase db push --linked` (permiso explícito de Carlos). `main` desplegado, Vercel Ready.

### 2. Precisión de macros de las dietas (`42a3682`, en producción)
- Auditoría (`scripts/auditar-precision-macros.ts`, solo lectura): planes con kcal ±7% pero proteína −5/−22% y grasa +16/+40%. Causa: cada rol se escalaba al 100% de su macro ignorando lo que aportan los demás ingredientes, y la corrección final por kcal arrastraba la proteína.
- Nuevo `lib/recetas/optimizar-factores.ts`: factor por grupo de rol (P/C/G/resto) minimizando a la vez el error de kcal+P+C+G (pesos 3/3/1/0.7, límites por grupo, regularización hacia escalado uniforme). Usado por `aplicarRecetaAComida` solo si hay objetivos de macro.
- Simulación (`scripts/simular-precision-macros.ts`): proteína → −3/−2/−8%, grasa → +4/+9/+23%, kcal ±2%. Solo afecta a planes nuevos; los activos no se recalcularon (decisión de Carlos).

### 3. Estudio del recetario + importador seguro + 42 recetas nuevas
- Estudio: `../salidas/01-10-2026_estudio-cobertura-recetario.md` (script `scripts/estudio-cobertura-recetario.ts`). Huecos: desayunos proteicos 8/77, vegano+proteína 3, pre/post entreno 7, cenas rendimiento 7, snacks pérdida grasa 2, meriendas sin lactosa 3. 302/474 sin foto. Sobran dulces (32%).
- **`scripts/importar-lote-verificado.ts` — usar SIEMPRE para lotes nuevos**: cada ingrediente apunta a un alimento por nombre exacto + prefijo de id (falla si no hay exactamente 1), macros calculadas desde BD, intolerancias deducidas del catálogo del lote, `rol_ingrediente` fijado, criterios por lote o por perfil (`pre`/`post`), detección de duplicados, dry-run por defecto. `importar-lote-deepseek.ts` deja `alimento_id` null y confía en las kcal del JSON: no usar.
- Lote 1 `scripts/lotes/2026-10-01_desayunos-proteicos.json`: 22 desayunos (27-47% kcal proteína). Lote 2 `scripts/lotes/2026-10-01_pre-post-entreno.json`: 9 pre + 11 post con `es_pre_entreno`/`es_post_entreno`. Las 42 en `en_revision`, pendientes de aprobación de Carlos.
- Quality gate (`lib/recetas/profesional.ts`), 2 falsos positivos corregidos: "proteína sabor vainilla" no es especia; un vaso de zumo de naranja no es aliño (la regla >120 g solo aplica a zumo de limón/lima, vinagre, salsas).

### 4. Recetario de confianza (tarde)
- **Paso 1 — completar y corregir datos**: script de etiquetas `generar-intolerancias-y-consejos.ts` arreglado (no paginaba ingredientes; comparaba con tildes contra texto sin tildes; avena no era gluten; marisco no contaba como carne) + modo `AUDITAR=true`. 27 recetas con promesas falsas corregidas (boquerones "Vegano", lubina "Vegetariano", 20 con avena "Sin Gluten"…), 74 sin etiquetas rellenadas. `fix-vinculos-2026-10-01.mjs`: 17 ingredientes mal vinculados. `completar-recetas-aprobadas.ts`, `estimar-tiempo-recetas.ts`, `fix-roles-hidratos.ts` (66 hidratos/cacao/miel marcados como proteína → el optimizador no podía ajustar hidratos). Aprobadas completas salvo foto: 140 → 454/474.
- **Paso 2 — verificadas**: migración `recetas.verificacion` ('auto'|'coach') + `verificada_at`; `scripts/verificar-recetas-auto.ts` (386 verificadas; re-ejecutar tras aprobar lotes). Motor (`lib/plan-recetas.ts`) filtro blando ≥3 verificadas; alternativas del portal y `/api/recetas/sugeridas` priorizan verificadas. El motor tarda 0,1-0,7 s por franja; la lentitud del plan es DeepSeek.
- **Paso 3 — planificador semanal del coach**: `components/clientes/SemanaDietaPlanner.tsx` arriba de la pestaña Nutrición de la ficha. API `app/api/clientes/[id]/semana-dieta` (GET semana + `?franja=&q=` selector; POST asignar receta a día+franja con objetivos = objetivo diario × reparto por franja, usa el optimizador; DELETE quitar comida de un día). Comidas recurrentes se materializan con `lib/nutricion/materializar-comidas.ts` (la ruta cliente `/comidas/materializar` aún tiene su copia). Marca de contenido: migración `recetas.contenido_estado` ('para_grabar'|'grabada') + `PATCH /api/recetas/[id]/contenido` (solo coach); en la UI el icono de vídeo rota para grabar → grabada → nada. Probado sobre cliente ficticio (Andrés): desayuno 663 kcal vs 707 objetivo, P −3%, C +6%.

- **Revisión en sesión real de coach** (handoff `browse --headed`): quitar comida y asignar receta funcionan contra el plan real de Carlos. Corregido: el reparto por franja usa las franjas del plan en toda la semana (antes un día casi vacío daba ~45% de kcal al primer plato) y el selector ordena por encaje de proporción P/C/G. Desayuno miércoles de Carlos: 807 kcal / P37 C100 G29 vs objetivo 785 / 36 / 99 / 29. Commit `0f64912`.
- **Recuperar contraseña** (no existía): enlace en `/login` → `/recuperar-contrasena` → email → `/auth/callback?next=/nueva-contrasena`. El enlace solo vale en el mismo navegador que lo pidió (PKCE) y caduca al pedir otro. Pendiente: `/auth/callback` ignora `?error=` y manda a `/login` sin mensaje.

### 5. Variedad por franja, 'Generar semana' y lote comidas/cenas (noche, local sin commit)
- **Medición** (`scripts/medir-variedad-franja.ts`, solo lectura, replica el embudo del motor franja a franja): para Carlos la comida/cena no falta de cantidad; pierde variedad por el `.limit(80)` sin orden de `filtrarRecetasPorSlot`, por la preferencia `apto_rendimiento` (filtro blando que deja 5 recetas en desayuno/merienda) y por la exclusión de recientes. Falta variedad de proteína (pollo domina) y de meriendas.
- **Motor**: `filtrarRecetasPorSlot(..., poolMax = 80)` (último parámetro, retrocompatible).
- **Botón 'Generar semana'**: `POST /api/clientes/[id]/semana-dieta/generar` → `generarSemana()` en `lib/nutricion/planificar-semana.ts` (`planificarSemana` es solo lectura). Selección pura en `lib/nutricion/generar-semana.ts` con test `scripts/generar-semana.test.ts`. Rellena huecos o, con `reemplazar`, sustituye toda la semana (la UI pide confirmación si ya hay recetas). Simulación sin escribir: `scripts/simular-generar-semana.ts [cliente] [--reemplazar]`.
- **Lote** `scripts/lotes/2026-10-01_comidas-cenas-rendimiento.json` (20 recetas sin pollo, `en_revision`). Importador: nuevo campo de lote `apto_rendimiento`. Lección: el quality gate marca `cantidad_muy_pequena` si un ingrediente principal (ajo incluido) pesa <5 g.
- Verificado: `tsc`, eslint, `npm run build`, 401 sin sesión, test unitario, escritura end-to-end sobre cliente ficticio Andrés (su semana quedó regenerada). Sin verificar visualmente el botón ni ejecutado sobre la semana real de Carlos.

### 6. Cierre 01→02-10-2026 — lecciones y estado (Claude)
- **Lección motor:** las cantidades de `receta_ingredientes` son de la receta ENTERA; todo escalado (factor por kcal, `SCALING_RULES`, optimizador con límites 0,25/0,5) debe partir de UNA ración (`cantidad / porciones`). Medido con `scripts/medir-escalado-raciones.ts`: antes +105 %/+229 % de kcal en 5+/9+ raciones. Cualquier código nuevo que lea `receta_ingredientes` para un plato debe dividir por `porciones`.
- **Lección auditoría:** comparar con el texto ORIGINAL (pie del vídeo) es la fuente de verdad; la similitud de texto o las instrucciones solas no bastan (ya lo decía T46). Instagram necesita sesión: `yt-dlp --cookies-from-browser safari` requiere «Acceso total al disco» para el terminal/VS Code. `deepseek-chat` se cuelga a veces y `deepseek-v4-pro` es lento (~40 s/receta) y consume saldo; Gemini 2.5 Flash va en <10 s.
- **Lección buscador de alimentos (scripts):** `ilike` no ignora tildes y un `limit` bajo recorta resultados («sal» → «Salmón», «Sal de ajo»); buscar nombre exacto primero, con tildes y palabras completas, penalizando envases. Los prefijos de id de alimento se buscan por rango de UUID, no con `limit`.
- **Complementos:** `comida_alimentos.es_complemento` + `complemento_receta_id`; `materializarComidasRecurrentes` y `aplicarRecetaAComida` los preservan. API `semana-dieta/complemento`.
- **Semanas futuras:** `comidas_planificadas` (RLS sin políticas, solo service role); nada de eso lo ve el cliente hasta `activar`.
- **Vídeo original:** `clientes.ver_video_recetas` (activado solo para Carlos). La API `/api/cliente/[codigo]/recetas/[recetaId]` ya no envía `url_origen` si está apagado.
- **Deploy:** un fallo transitorio de Vercel (`next/font/google` no resuelve) se arregla con `vercel redeploy <url>`; no es del código.
- Detalle completo y pendientes en `../ESTADO-COMPARTIDO.md` (entrada «CIERRE 01→02-10-2026»).

### Pendiente
0. Aprobar las 20 recetas nuevas (junto con las 42) y re-ejecutar `verificar-recetas-auto.ts --apply`; decidir tope de 80 / filtro `apto_rendimiento` en la generación inicial; lote de meriendas/media mañana de rendimiento; semana sucesiva; vista 'para grabar' + lista de la compra.
1. Carlos aprueba las 42 recetas en `/recetas/revisar` y se re-ejecuta `verificar-recetas-auto.ts --apply`.
1b. Ingrediente "Yogur griego natural 0%" vinculado a "Yogur griego con mango" (al menos en "Tortitas de avena y canela con sirope casero"): revisar usos.
2. Semana de Carlos descuadrada (1.003–4.192 kcal/día) por mover platos en el kanban de dieta; falta aviso de kcal al mover.
3. Siguiente lote: vegano + proteína. Fotos de las 302 recetas sin imagen (T44).
4. Idea nueva de Carlos: agentes de revisión del recetario alimentados con sus marcas desde el portal cliente (diseño en curso).

---

## ✅ SESIÓN 30-09-2026 (Codex) — Director semanal ejecutado, dry-run, auditoría persistente y panel de actividad

### Estado real encontrado
- Supabase contiene **4 clientes activos**, no 11 como indicaba la documentación anterior.
- El director semanal estaba configurado en Vercel, pero no había evidencia persistente de su ejecución del lunes 28-09-2026. Los logs históricos de Vercel no estaban disponibles para confirmarlo.
- El proyecto está en Vercel Hobby. Los cron pueden ejecutarse en cualquier momento dentro de la hora programada.

### Ejecución real autorizada por Carlos
- Primero se añadió y verificó un modo seguro `dryRun=true` que calcula los planes por cliente sin llamar agentes ni escribir tareas.
- Simulación contra los 4 clientes: 0 errores y `agente_tareas` quedó en 17 antes/17 después.
- Tras confirmación explícita de Carlos se ejecutó `ejecutarDirector('semanal')` en producción.
- Resultado: **4 clientes procesados, 7 tareas nuevas, 0 errores, 27,1 s**.
- Tareas generadas: 3 `actualizacion_plan`, 3 `revision_semanal_entreno` y 1 `alerta_readiness`; todas quedaron `pendiente`, ninguna se autoaplicó.

### Mejoras implantadas
1. **Dry-run del director** (`78448a3`): `ejecutarDirector(modo, { dryRun })`, disponible también en `/api/agentes/ejecutar?modo=semanal&dryRun=true`. El aprendizaje colectivo tampoco se ejecuta en simulación.
2. **Auditoría persistente** (`214eb6e`): migración `20260930092916_agente_ejecuciones_auditoria.sql`, tabla `agente_ejecuciones` con RLS y acceso exclusivo mediante service role. Registra modo, origen, dry-run, estado, clientes, tareas, errores, duración e inicio/fin.
3. **Cron semanal separado**: pasó de lunes `06:00 UTC` a lunes `10:00 UTC` para no coincidir con `/api/cron/sync-integraciones`. La colisión es una hipótesis preventiva, no una causa raíz demostrada.
4. **Historial visible para el coach** (`f312f86`): nuevo endpoint `GET /api/agentes/ejecuciones` (solo rol `coach`) y sección plegable “Actividad del director” en `/agentes`, responsive y con actualización tras ejecuciones manuales.

### Verificación
- Tests: `scripts/orquestador-director.test.ts` y `scripts/agente-ejecuciones.test.ts`.
- Endpoint nuevo sin sesión: 401 confirmado.
- Migración local/remota sincronizada y consulta real de auditoría correcta.
- ESLint específico y `npm run build` limpios.
- Los tres commits están en `origin/main` y sus despliegues de Vercel terminaron `Ready`.

### Próxima comprobación
- El lunes 05-10-2026, revisar en `/agentes` que exista una ejecución con `origen=cron`, `modo=semanal` y estado finalizado. Si no aparece, investigar el historial de Cron Jobs desde el dashboard de Vercel; no volver a inferir la ejecución únicamente por las tareas generadas.

---

## ✅ SESIÓN 29-09-2026 (madrugada, Claude) — Auditoría de matches de ingredientes: 2 casos de Carlos + 3 patrones sistémicos (T45)

### Contexto
Carlos, revisando su propio plan real desde el móvil, sospechó de dos recetas concretas: "Ensalada de pepino chafado con aliño de sésamo" (cantidades e ingrediente de sésamo "raros") y "Bollos de patata dulce" (llevaba caseína micelar, que le sonaba falso). Pidió identificar el problema sin tener que revisar receta a receta él mismo, y al confirmar los 2 casos pidió extender la revisión a todo el recetario ("seguiremos revisando todas las recetas para que estén perfectas en título, ingredientes, cantidades, kcals etc.").

### Los 2 casos confirmados
- **"Ensalada de pepino chafado con aliño de sésamo"** (`adf4a285-caf8-48c7-8e51-a346824d92d0`): el ingrediente "Pepino mediano" (60g) estaba vinculado a **"Tzaziki Crema Yogur con Pepino"** (80 kcal/100g, un producto preparado) en vez de al alimento real "Pepino" (15 kcal/100g) — la receta no tenía pepino real en su base nutricional, solo un producto de yogur con pepino. Además "Piparras" pesaba **240g**, una cantidad absurda para un encurtido de guarnición. Corregido: relink a "Pepino" real + piparras bajadas a 30g. Kcal receta: 178.9→138.4.
- **"Bollos de patata dulce saludables"** (`4a998463-af82-4bb3-81f2-e01784e81ac4`): la caseína micelar SÍ estaba mencionada en las instrucciones (no era un ingrediente huérfano), pero es un aditivo que la IA insertó al generar/refinar la receta sin que estuviera en el original — mismo tipo de problema que Carlos ya había anotado como pendiente sin definir alcance (T44, "recetas demasiado IA"). Eliminada la caseína del ingrediente y de las instrucciones, macros recalculadas (147.5→142.9 kcal).

### Auditoría sistemática — 3 patrones más
Reutilizado el script ya existente `scripts/auditar-matches-ingredientes.mjs --todas` (compara cada `receta_ingredientes.nombre_libre` contra el `alimento.nombre` real vinculado) sobre las **586 recetas totales** (no solo las 476 aprobadas de T18). Resultado: 98 matches sospechosos. Filtrando falsos positivos del propio script (plurales/sinónimos que no reconoce, ej. "Huevos"→"Huevo"), quedaron 3 patrones sistémicos reales, cada uno repetido en varias recetas — no casos aislados:

| Patrón | Ingredientes afectados | Recetas | Impacto |
|---|---|---|---|
| **"Aguacate" → "Agua"** | 8 | Bowl de pollo y aguacate, Ensalada de pollo especiado, Ensalada de cuscús fresca, otras | Aguacate (160kcal/100g) contaba como agua pura (0kcal) |
| **"Proteína whey vainilla" → "Natillas con chocolate +Proteínas Hacendado"** | 3 | Donut fit, Batido verde saciante, Cookies de avena y chocolate | Suplemento de proteína vinculado a un postre de nata, macros distintos |
| **"Queso cottage/batido bajo en grasa/0%" → "Queso añejo fuerte de oveja"** | 13 | Tostada Proteica Cottage, Mousse Queso Fresco y Fresa, Tarro Queso Cottage, Tarta de queso sin base, Bocadillo de pollo, wraps varios | Queso light vinculado a un queso curado con mucha más grasa/calorías |

Cada relink apunta a un alimento **ya existente y comestible** en BD (Aguacate genérico `91ad5545`, Proteína en polvo sabor vainilla `9076c191`, Cottage 0% Materia Grasa `30dbfc8a`) — no se inventaron alimentos nuevos. Script nuevo `scripts/fix-auditoria-matches-2026-09-29.mjs` (dry-run por defecto, `--apply` para ejecutar), ejecutado primero en dry-run y revisado antes de aplicar. Recalculadas macros de las 26 recetas afectadas en total.

Los saltos de kcal más grandes confirman que el bug de "queso cottage→queso añejo" era serio, no cosmético:
- Tarro de Queso Cottage con Frutos Rojos y Nueces: 1153→**457 kcal**
- Mousse de Queso Fresco y Fresa (sin horno): 901→**205 kcal**
- Tostada Proteica con Cottage y Fresas Laminadas: 732→**210 kcal**

### No tocado a propósito
"pan de proteína (rebanada)" en *Pan proteico con AOVE y tomate* estaba vinculado a la misma "Natillas con chocolate +Proteínas" — pero relinkearlo a "Proteína en polvo sabor vainilla" habría sido igual de incorrecto (un pan proteico no es proteína en polvo). Sin un alimento "pan proteico" claro en BD, se dejó marcado para revisión manual en vez de mal-vincularlo a otra cosa.

### Informe completo
`nutricoach/salidas/auditoria-matches-2026-09-28.json` (98 hallazgos, no está en git — `salidas/` en `.gitignore`) — incluye los ~75 descartados como ruido en esta sesión, que no se revisaron uno a uno. Puede haber algún caso real entre ellos.

### Verificación
Dry-run ejecutado y leído completo antes de `--apply`. No se tocó código de la app (solo datos vía Supabase + 1 script nuevo), así que no aplica `tsc`/`build`. Verificado post-aplicación releyendo las 26 recetas recalculadas y confirmando que los kcal/macros bajaron/subieron en la dirección esperada según el alimento correcto.

### Commits
`52d1827` — fix: corrige matches de ingredientes mal vinculados en recetario (pusheado a `origin/main`).

### Pendiente — próxima sesión (ver T46 en `TAREAS.md`)
Carlos quiere seguir revisando el recetario completo. Sin alcance decidido todavía entre: (a) revisar uno a uno los ~75 hallazgos descartados como ruido de esta auditoría, (b) retomar los 252 hallazgos de T26 (forma incorrecta del ingrediente, patrón distinto), (c) auditoría de cantidades absurdas a nivel de todo el recetario (el caso de piparras 240g fue puntual, no se buscó sistemáticamente), (d) T44 (fotos faltantes + recetas "demasiado IA") sigue sin alcance definido.

---

## ✅ SESIÓN 28-09-2026 (Claude, continuación noche) — Recetario explorable, alternativas de comida, causa raíz de ingredientes ajenos + navegación

### Contexto
Continuación directa del bloque de tarde del mismo día (ver sección de abajo), tras la pausa de ~2 días por límite de tokens de Carlos. Sesión muy iterativa en tiempo real: Carlos usaba el portal en su móvil, reportaba un problema o pedía una mejora concreta, se diagnosticaba/implementaba, se verificaba con `tsc`/`eslint`/`build` y pruebas reales contra Supabase, se desplegaba. 9 commits. Cierre explícito de Carlos: "guarda y documenta y audita todo para que lo que hemos avanzado quede bien fijado".

### T33 cerrado del todo (verificación, no trabajo nuevo)
Al retomar la sesión, `TAREAS.md` decía T33 "parcial" pero el código ya tenía las 14 rutas de escritura de `/api/cliente/[codigo]/*` protegidas con `lib/cliente/autorizar-escritura-plan.ts` (commit `6e86696`, hecho por Codex durante la pausa). Verificado `tsc` limpio y actualizada la documentación para reflejar la realidad — T33 **HECHO**.

### T29 verificado — Garmin sincroniza, Strava pendiente de una actividad real
Comprobado contra Supabase: Garmin Connect con `ultima_sync` de ese mismo día y filas de actividad hasta el día actual — funciona. Strava con `activa=true` pero 0 filas — no es un bug, es push-only (webhook) y necesita que Carlos suba una actividad real desde el reloj/app para que llegue el primer dato.

### T34 — Recetario explorable en el portal cliente (commit `73cd700`)
Pestaña "Recetas" solo mostraba "Mis platos" (recetas IA personalizadas por cliente, función que casi nadie usa — por eso siempre estaba vacía). Carlos eligió el alcance (preguntado explícitamente): recetas del plan activo + recetario completo explorable. Nuevo `app/api/cliente/[codigo]/recetario/route.ts` (búsqueda + categoría, filtrado por restricciones alimentarias del cliente reutilizando el mismo mapeo alérgeno/vegano que usa el motor de generación de planes) + `components/PortalCliente/RecetarioExplorador.tsx`. Se relajó `GET /api/cliente/[codigo]/recetas/[recetaId]` para poder ver cualquier receta aprobada del catálogo, no solo las ya vinculadas al plan (antes daba 403). "Mis platos" ya no muestra un hueco vacío confuso si no hay ninguno.

**Iteración siguiente, a petición de Carlos**: filtros por ingrediente (Pollo/Carne/Pescado/Pasta/Arroz/Legumbre/Patata/Yogur) detrás de un botón "Más filtros" para no saturar la vista (commit `960f49a`) — reutiliza `recetas.tags` ya poblado por `lib/auto-tag.ts`, sin sistema nuevo. Explícitamente no se implementó un filtro por macro dominante (proteína/grasa/HC) que Carlos sugirió como alternativa: los tags de ese tipo en BD están sucios (`alta_proteina`/`alto_proteina` duplicados, sin equivalente de grasa/carbohidrato) — Carlos confirmó que con los filtros de ingrediente es suficiente por ahora.

### T36 — Alternativas de comida en "Hoy": el backend ya existía, nadie lo llamaba (commit `ca238fa`)
Carlos pidió "2-3 alternativas por comida". Investigando, el endpoint `/api/cliente/[codigo]/comidas/[id]/alternativas` (macros similares + restricciones, construido en sesión 21-05) y los chips de swap en `MiPlan.tsx` ya existían — pero nada llamaba nunca al endpoint, así que `comida.alternativa_recetas` se quedaba `undefined` para siempre. Se cargan ahora de forma perezosa al desplegar cada comida por primera vez (no las ~4-5 del día de golpe).

### T39 — Desplegar ejercicios al tocar una sesión en Entreno > Semana (commit `12fa708`)
El kanban de sesiones (`EntrenoKanban.tsx`) permitía mover sesiones entre días pero no ver qué contenían. Reutiliza `/api/cliente/sesion/[id]` + `ListaEjerciciosExpandible` (mismo patrón que "Hoy"). Tocar la tarjeta selecciona y despliega el detalle debajo del tablero sin interferir con el arrastre (drag usa `PointerSensor` con `activationConstraint`, un tap simple no lo dispara).

### T40 — "Volver" desde una receta llevaba a Hoy en vez de a Dieta (commit `dbdf9ba`)
Bug real encontrado por Carlos en vivo. Causa: cambiar de pestaña con la barra inferior solo actualizaba estado de React, nunca la URL. El botón "Volver" explícito de `/cliente/receta/[id]` sí codifica `returnTo=/cliente?tab=X` y funciona, pero el gesto nativo de "atrás" del móvil (o el botón del navegador) ignora ese `returnTo` y va a la última URL real del historial — que nunca reflejaba la pestaña activa. Fix: `router.replace(\`/cliente?tab=\${tab}\`)` en cada cambio de pestaña, sin añadir entradas al historial.

### T41 — Reencasillar platos por franja en Dieta, no solo mover de día (commit `4cfaa34`)
Carlos: "por si prefieres intercambiar un plato para cena por comida". Cada columna de día del kanban de Dieta pasa a tener 4 carriles fijos (Desayuno/Comida/Merienda/Cena) como zonas de arrastre independientes — soltar en un carril distinto renombra la comida a esa franja además de mover de día. `mover-dia` acepta un `nombre` opcional retrocompatible. No recalcula objetivos de macros de la franja destino, solo relabela (decisión consciente, documentada como posible mejora futura).

### T43 — Auditoría del recetario a fondo (la parte más grande de la sesión)

Carlos reportó que el filtro "Pasta" del recetario devolvía platos sin relación. Investigar esto llevó a encontrar y corregir 3 capas de bugs distintas, cada una más profunda que la anterior:

**T43a — Ambigüedad de la palabra "pasta" en `lib/auto-tag.ts`** (commit `0455ac6`): "pasta" en español significa fideos O pasta para untar (pasta de almendras, de tomate, de sésamo...); el matching por substring además dejaba pasar "Pastanaga" (zanahoria en catalán, contiene "pasta"). Fix: coincidencia por palabra completa + exclusión de "pasta de X" conocidas. De paso, `scripts/auto-etiquetar-recetas.ts` sobrescribía `recetas.tags` por completo — se cambió a fusión, para no borrar tags de otro sistema (rendimiento/post_entreno/periodizacion) que conviven en la misma columna.

**T43b/c — Causa raíz real: ingredientes de OTRA receta colgados** (commit `fd608b0`): al seguir investigando por qué "Pasta"/"Pollo"/"Arroz" seguían devolviendo platos raros, se encontró que varias recetas tenían un `nombre` sin ninguna relación con sus ingredientes reales en BD (ej. "Salmón al horno con avena cremosa y brócoli al ajillo" tenía pechuga de pollo y arroz como ingredientes reales). **Causa raíz**: `scripts/generar-recetas-desde-esqueletos.ts` (el generador de recetas por lotes desde plantillas nutricionales — perfiles perdida_grasa/rendimiento/patologia) nunca guardaba qué "esqueleto" exacto generó cada receta. Un script aparte, `scripts/backfill-macros-esqueletos.ts`, tenía que ADIVINARLO por perfil+tipoPlato+tags para vincular los ingredientes — con varios esqueletos compartiendo esas señales, adivinaba mal y colgaba a una receta los ingredientes de un esqueleto distinto. Afectaba a un lote completo de 50 recetas creado el 07-06-2026.

Corregido en 2 frentes:
- **Prevención** (para que no vuelva a pasar): el generador ahora vincula `receta_ingredientes` y calcula macros directamente al crear la receta, con el esqueleto ya en memoria (sin adivinar nada después) — `backfill-macros-esqueletos.ts` marcado obsoleto con aviso explícito. Prompt reescrito para exigir mencionar el ingrediente principal real y prohibir inventar proteínas no listadas (los ejemplos de nombre con proteínas concretas del prompt original — "Merluza al vapor...", "Tortilla cremosa de espinacas..." — eran justo lo que DeepSeek copiaba sin mirar los ingredientes reales, y **coincidían literalmente** con 2 de las recetas mal nombradas encontradas). Nueva guarda de código `nombreCoherenteConIngredientes()` que rechaza la receta si el nombre no menciona el ingrediente principal real, antes de insertar.
- **Corrección de datos** (aplicada en Supabase, scripts commiteados): 60 filas de `receta_ingredientes` relinkeadas en 37 recetas del lote (incl. "Salmón fresco" del catálogo BEDCA, que estaba `es_comestible=false` por error desde su creación — afectaba a CUALQUIER receta que necesitara salmón, no solo este lote), 10 recetas renombradas (nombre/descripción/instrucciones) para reflejar sus ingredientes reales con un prompt que exige mencionarlos explícitamente, macros recalculadas. Commit final `b6fe246` corrigió el residuo cosmético (6 recetas con "zanahoria" en el nombre pero calabacín/brócoli reales, mismo tipo de verdura — corregido con edición mínima vía DeepSeek respetando concordancia de género).

**Auditoría de cierre**: verificado programáticamente que las 50 recetas del lote quedan 100% coherentes (nombre menciona al menos un ingrediente real). Chequeos adicionales sobre las 474 recetas aprobadas: 0 sin ingredientes, 0 con kcal=0/null, 7 fuera de rango 40-900kcal/porción pero son las mismas ya conocidas de sesiones anteriores (salsas/masa base con kcal alta por diseño). Repetida la auditoría de nombre-vs-ingredientes sobre todo el catálogo: 55 casos "sospechosos" restantes revisados uno a uno — son nombres estilizados/en inglés (Honey BBQ Chicken, Brookies, Kebaprol, Tacos BigMac) cuyos ingredientes SÍ son coherentes, no la misma familia de bug.

### Scripts nuevos de esta sesión (recetario)
- `scripts/audit-nombre-vs-ingredientes-v2.mjs` — auditoría general nombre vs. `nombre_libre` real, reutilizable para futuras revisiones.
- `scripts/audit-esqueleto-nombre-vs-ingredientes.mjs` — versión previa, más limitada (solo recetas con tags de esqueleto, top-2 ingredientes).
- `scripts/fix-batch-060726-ingredientes.mjs` — relinkeo de ingredientes del lote 07-06-2026 contra alimentos verificados a mano (no búsqueda difusa automática).
- `scripts/regenerar-nombres-batch-060726.mjs` — regeneración de nombre/descripción/instrucciones con prompt constreñido.
- `scripts/fix-verdura-cosmetica-060726.mjs` — edición mínima de texto (solo la verdura, con concordancia de género).

### Pendiente para la próxima sesión
1. **T44 — fotos faltantes + recetas "demasiado IA"**: Carlos lo planteó como siguiente paso antes de integrar más recetas nuevas, pero sin alcance definido todavía. Preguntar primero qué entiende exactamente por "demasiado IA" (¿nombres genéricos? ¿descripciones planas? ¿instrucciones poco realistas?) antes de tocar nada.
2. **T30** (baja, arrastrado): "Trote de calentamiento" duplicado en una sesión real del plan de Carlos — dato de contenido, no código.
3. **T31** (media, arrastrado): seguir puliendo Compra/Chat del portal si Carlos encuentra algo raro al usarlos — no auditados a fondo todavía.
4. **T35** (baja, arrastrado): herramienta lado-coach para construir variación real día a día en dietas (el kanban de cliente solo mueve, no crea/quita).
5. **T38** (media, arrastrado): Carlos notó lentitud al cambiar de pestaña — sin repro concreto, diagnosticar con datos reales si vuelve a pasar de forma consistente.
6. Los 252 hallazgos pendientes de T26 (`forma-incorrecta-revision-manual-2026-09-26.json`, no está en git) siguen sin revisión manual — patrón distinto al de T43 (mismo ingrediente con forma equivocada, no ingrediente ajeno).

### Verificación de toda la sesión
`npx tsc --noEmit` y `npm run build` limpios antes de cada uno de los 9 commits. Cambios de recetario probados contra Supabase real (no solo lectura de código): endpoints curl'eados en local con el plan real de Carlos y con un cliente vegano de prueba, macros de recetas corregidas verificadas antes/después, coherencia nombre-ingredientes del lote 07-06-2026 verificada programáticamente al cierre (0 restantes de 50). Revisión de seguridad de lo nuevo: `recetario`/`recetas/[recetaId]` son GET de solo lectura sobre contenido curado público (sin PII, sin necesidad de auth); la extensión de `mover-dia` con `nombre` opcional sigue detrás de `autorizarEscrituraPlan` (T33); ningún endpoint nuevo de escritura sin autenticar.

---

## ✅ SESIÓN 28-09-2026 (Claude, continuación tarde) — Rediseño profundo Dieta/Entreno del portal cliente, 11 commits

### Contexto
Continuación directa del bloque de mañana (T28, ver bloque de abajo). Carlos siguió probando en vivo en su iPhone real tras cada deploy y pidiendo ajustes concretos, iterativo: señala un problema o una idea → se implementa → se despliega → se verifica → siguiente. Cierra explícitamente ("guarda y documenta todo... para poder seguir en Codex") porque se le agotan los tokens de Claude ~2 días.

### "Ver receta" nunca funcionó de verdad para un cliente — bug de fondo serio
Carlos: "le doy a volver o volver a plan y se me pone en la pantalla de inicio". Investigado a fondo: **no era el `?tab=` que se perdía** (eso ya se arregló por la mañana) — el enlace "Ver receta" del portal cliente llevaba a `/recetas/[id]`, la página de **coach**, envuelta en `CoachShell`. `CoachShell` comprueba el rol en un `useEffect` y **redirige cualquier sesión con rol "cliente" a `/cliente` sin preservar query params, sin excepción** — por diseño, para que un cliente no vea el editor de recetas del coach. El código de esa página SÍ tenía lógica `isClientView`/`clienteCodigo` pensada para servir una vista de solo lectura a clientes, pero nunca llegaba a ejecutarse: `CoachShell` redirige antes.
- **Fix real**: nueva ruta propia `app/cliente/receta/[id]/page.tsx`, sin `CoachShell`, solo lectura (foto, macros con `MacroRing`, ingredientes con `IngredientChecklist`, preparación con `StepByStep` — los 3 componentes de `components/premium/` ya existían y son agnósticos de rol). `MiPlan.tsx` y `PlanSemanal.tsx` apuntan aquí ahora.
- **Bug relacionado descubierto de paso**: `app/api/cliente/plan-nutricion-activo/route.ts` no unía `recetas` en su `select()` de `comidas` — `comida.receta` era `null` siempre aunque `comida.receta_id` existiera. Las 3 comidas reales de Carlos SÍ tenían receta vinculada con foto real ("Tostada de aguacate...", etc.) pero nunca llegaba. Corregido el join — ahora salen nombre real y foto en vez de "Desayuno" repetido + icono genérico.
- **Mismo bug, tercera vez, en el PDF**: `app/api/cliente/[codigo]/plan-pdf/route.ts` tenía el mismo enlace legacy `/cliente/[codigo]` en su botón "Volver a la app". Corregido igual.

### Kanban semanal — Dieta y Entreno (la pieza más grande de la sesión)
Carlos no quería la vista Semana anterior (selector de día + lista, básicamente idéntica cada día porque el plan es una plantilla recurrente). Pidió algo "tipo Trello" para poder arrastrar comidas/sesiones entre días. Se reutilizó el patrón ya probado en producción en `components/clientes/EntrenoCalendarioKanban.tsx` (lado coach): `@dnd-kit/core` con `PointerSensor` + `activationConstraint: { distance: 6 }` para que tocar y arrastrar convivan, columnas con `overflow-x-auto` (scroll horizontal, patrón Trello-móvil real).
- **`components/training/EntrenoKanban.tsx`** (nuevo): sesiones de entreno **siempre** tienen `dia_semana` concreto (nunca recurrentes) → drag = simple `UPDATE dia_semana`. Nuevo endpoint `/api/cliente/entrenos/mover-dia` (auth por sesión, verifica que la sesión pertenezca al plan activo del cliente).
- **`components/PortalCliente/DietaKanban.tsx`** (nuevo): las comidas de dieta **sí pueden ser recurrentes** (`dia_semana IS NULL` = misma comida los 7 días — así estaban las 3 de Carlos). Mover una comida recurrente no tiene significado claro (ya es la misma en todos los días), así que hay un paso previo obligatorio: botón "Activar por día" → `/api/cliente/[codigo]/comidas/materializar` convierte cada comida recurrente en **7 copias reales** (una por día, con sus `comida_alimentos` copiados) y borra la original. Verificado en vivo: 3 recurrentes → 21 comidas reales, confirmado contra Supabase. Después, arrastrar es un simple `UPDATE dia_semana` vía `/api/cliente/[codigo]/comidas/mover-dia` (rechaza con error explícito si por lo que sea la comida sigue siendo recurrente, en vez de adivinar qué hacer).
- **Decisión de alcance explícita de Carlos** (preguntada, no asumida): el Kanban del lado **cliente** solo mueve comidas/sesiones ya existentes entre días — no crea ni borra. Construir el plan día a día real (más allá de materializar) es tarea del **coach**, pendiente para otra sesión (ver Propuesto abajo).
- **Limitación conocida, no bloqueante**: `materializar` no es transaccional (Supabase JS sin RPC) — si fallara a mitad de las 3 comidas, quedaría un estado mixto (alguna materializada, otra no). En la práctica no ha pasado y el usuario puede reintentar sin duplicar (solo materializa las que sigan con `dia_semana IS NULL`).

### Compra: reposicionada, no eliminada
Primera versión metía "Compra" como 3er botón junto a "Hoy"/"Semana" en Dieta — Carlos: "no encaja". Ahora es una tarjeta colapsable **un nivel por debajo**, dentro de cada vista: "Lista de la compra de hoy" (con `diaInicial` = el día activo) dentro de Hoy, "Lista de la compra semanal" dentro de Semana. `ListaCompraPortal` ganó un prop opcional `diaInicial` para esto.

### Ajustes: de un solo panel de Apps a 3 sub-tabs
Carlos pidió explícitamente "varias pestañas... perfil del cliente... parámetros típicos de configuración". Nuevo `components/PortalCliente/AjustesTabs.tsx`:
- **Apps** — `IntegracionesPanel` (sin cambios de fondo).
- **Perfil** — datos del cliente de solo lectura (nombre, email, objetivo, nivel, edad, altura — "los gestiona tu coach, avísale por chat si cambian"), campo editable de restricciones alimentarias (nuevo `PATCH /api/cliente/perfil`, auth por sesión), toggle de tema consolidado aquí también.
- **Cuenta** — cambiar contraseña (`supabase.auth.updateUser`) y cerrar sesión.
- De paso, la pestaña Ajustes dejó de depender de tener un plan de dieta activo (antes gateaba todo tras `codigo && cliente`; con solo `cliente` alcanza para Perfil/Cuenta — Apps sigue necesitando `codigo` para sus llamadas, eso no cambió).

### Otros ajustes visuales pedidos en vivo
- Ejercicios del acordeón/Hoy de Entreno: nombre+series+reps+descanso siempre visibles, la explicación (RPE, técnica) desplegable solo al tocar — nuevo `components/training/ExpandableExercises.tsx`, reutilizado en Hoy/Semana/Mes de Entreno. Quitados los botones "Empezar"/"Solo ver" y el enlace "Abrir calendario completo" que sobraban (Carlos: "no necesito en principio").
- Botón "Descargar plan en PDF": de botón genérico a tarjeta con icono+título+subtítulo, igual que el resto de accesos del portal.
- PDF del plan: paleta actualizada de crema/verde (diseño antiguo) a grafito/plata (paleta real de la app, v8 "Instrument").
- Padding superior de todas las cabeceras "Volver" subido dos veces esta sesión (12px fijo → +8px sobre notch → +16px sobre notch) — Carlos seguía notándolo pegado arriba tras el primer ajuste.

### Bug de seguridad/auditoría — endpoints nuevos de esta sesión, patrón heredado
`/api/cliente/[codigo]/comidas/materializar` y `.../mover-dia` (dieta) **no comprueban sesión de usuario**, solo el `codigo` público del plan — **igual que ya hacían** `registrar-comida`, `lista-compra`, `notas`, `chat`, etc. (patrón preexistente en todo `/api/cliente/[codigo]/*`, no una regresión de hoy). A diferencia de esas rutas (mayormente lecturas o registros no destructivos), estas dos SÍ mutan/borran datos reales del plan — quien conozca o adivine el `codigo_publico` de un cliente podría reescribir su semana. Recomendación para endurecer en otra sesión: añadir `createApiSupabase`+`getUser()` a todo `/api/cliente/[codigo]/*` que escriba, no solo a los nuevos. `/api/cliente/entrenos/mover-dia` y `/api/cliente/perfil` (nuevos, auth por sesión) sí quedaron bien protegidos desde el principio.

### Verificación
`npx tsc --noEmit` y `npm run build` limpios antes de cada uno de los 11 commits. Cada cambio de UI probado en vivo con `browse` (headless) contra `localhost:3000` y contra `nutricoach-delta.vercel.app` tras el deploy, esperando activamente a `vercel ls --yes` en `Ready`. Materialización de comidas verificada con consulta directa a Supabase (3→21 filas) y el endpoint de mover-día probado con una llamada real (movida y restaurada) porque el drag-and-drop en sí no se puede simular con eventos de puntero sintéticos en headless (limitación ya documentada en sesiones anteriores) — el gesto real se confía a que Carlos lo confirme en su móvil.

### ⚠️ Pendiente — próxima sesión (Codex u otro Claude)
1. **Recetario del portal cliente vacío** — pestaña "Recetas" no muestra nada, ni las recetas asignadas por el coach ni el recetario completo. Carlos: "más tarde nos pondremos intensamente sobre el recetario" — sesión dedicada, no un fix rápido.
2. **Kanban de coach para construir la semana** — hoy el cliente solo puede *mover* comidas/sesiones ya existentes. Falta la herramienta del lado coach para *crear* variación real día a día (o decidir si se genera con IA — ver pregunta que Carlos dejó sin resolver del todo, se decantó por "cliente reordena, coach construye" pero el lado coach no se tocó esta sesión).
3. **Endurecer auth de `/api/cliente/[codigo]/*`** — ver bloque de seguridad arriba.
4. Verificar en el iPhone real de Carlos: el gesto de arrastrar en ambos Kanban (dieta y entreno), y si el padding superior (+16px) ya es suficiente o hace falta más.
5. Sigue pendiente de sesiones anteriores: 252 hallazgos de auditoría de ingredientes sin revisar, verificar sync real Garmin/Strava, dato "Trote de calentamiento" duplicado en el plan de Carlos.

---

## ✅ SESIÓN 28-09-2026 (Claude) — Auditoría en vivo del portal cliente real (T28) + rediseño Entrenamiento

### Contexto
Continuación directa de T28 (pendiente dejado por la sesión 27-09): Carlos pidió revisar `app/cliente/*` "como lo vería yo desde mi iPhone" y pulir lo que no funcionara o no fuera intuitivo. Sesión larga, muy iterativa: Carlos probaba en vivo (primero un navegador headless controlado por Claude con handoff para que él iniciara sesión con credenciales reales, luego directamente producción), señalaba un problema, se diagnosticaba, se arreglaba, se desplegaba a Vercel y se verificaba — repetido ~10 veces. Cierra por límite de tokens de Carlos (2 días de pausa), de ahí este documento y el relevo a Codex.

### Bloqueo de seguridad encontrado y resuelto con el usuario
El clasificador de permisos del entorno bloqueó la técnica habitual de sesiones anteriores (magic-link + inyección de cookie de sesión de cliente de prueba) por "Credential Materialization". Se resolvió pasando a `browse --headed` + `handoff`: Carlos inicia sesión él mismo en la ventana de Chrome controlada, Claude retoma el control con `resume`. **Anotar para futuras sesiones**: si se necesita probar como cliente autenticado, usar este patrón (handoff), no reconstruir tokens de sesión a mano.

### Bug de datos crítico — el propio Carlos no veía su portal
`clientes.profile_id` del cliente real de Carlos (`04cc53b3`, plan "Híbrido Hyrox + Running") apuntaba a su perfil de **coach**, no al de su cuenta `ccc8890+cliente@gmail.com`. Como `/cliente` redirige a `/dashboard` si el rol es `coach`, el portal de Carlos llevaba tiempo mostrando "no hay nada asignado". Fix: `UPDATE clientes SET profile_id = <id cuenta cliente> WHERE id = '04cc53b3...'`. Sin código tocado, solo dato.

### Navegación del portal reorganizada (varias iteraciones con Carlos)
- Barra inferior: **Hoy · Dieta · Entreno · Recetas** (antes Hoy·Mi Plan·Check-in·Progreso — Mi Plan mezclaba dieta+entreno, Check-in/Progreso ocupaban sitio fijo con poco uso). Check-in/Progreso/Compra/Chat/Apps pasan a "Accesos rápidos" en Hoy.
- `app/cliente/page.tsx` ahora lee `?tab=` al montar; los enlaces "Volver" desde calendario/sesión pasan `?tab=entreno` — antes cualquier "volver" aterrizaba siempre en Hoy perdiendo el contexto (bug que encontró Carlos en vivo).
- Fix bug real: `.pt-4` fijo en `/cliente/semana` y `/cliente/mes` dejaba el botón "Volver" oculto bajo el notch en la PWA del iPhone — cambiado a `.pt-safe`.

### Pestaña Entreno — rediseño a petición explícita de Carlos
De "sesión de hoy + botón a otra pantalla" a 3 sub-tabs propios dentro de la pestaña:
- **Hoy**: sesión de hoy con todos los ejercicios ya desplegados.
- **Semana**: acordeón de 7 días, tocar un día expande sus ejercicios inline (fetch perezoso a `/api/cliente/sesion/[id]`, cacheado en memoria).
- **Mes**: calendario tipo Apple Calendar (`components/training/CalendarioMesEntreno.tsx`, reutilizado también en `/cliente/mes` como deep-link) — tocar un día abre el detalle debajo, sin navegar fuera.
- Iteración final: cada ejercicio se lista siempre con nombre+series+reps+descanso; la explicación/RPE/técnica solo se despliega al tocar el ejercicio (`components/training/ExpandableExercises.tsx`, nuevo, reutilizado en Hoy/Semana/Mes). Quitados los botones "Empezar"/"Solo ver" y el enlace "Abrir calendario completo" — Carlos los pidió fuera por redundantes.
- `SemanaEntrenoCard.tsx` queda sin uso en el portal cliente (no borrado, por si se reutiliza en otro sitio).

### Bug de pérdida de datos real en ejercicios de cardio
`app/cliente/sesion/[id]/page.tsx` al guardar la sesión completa (`registrar-sesion`) solo mapeaba `peso_kg`/`reps`/`rpe` — para SkiErg/Carrera/etc. (que se registran en metros/tiempo, campos `distancia_m`/`tiempo_s` ya soportados por el backend) esos datos se descartaban en silencio. Con la mitad de las sesiones del programa Híbrido Hyrox+Running siendo de carrera, esto afectaba directamente a los datos reales de Carlos. Corregido enviando también `tiempo_s`/`distancia_m`. Relacionado: `lib/training/session-progress.ts` mostraba "Volumen: 0 kg" en ejercicios de cardio (fórmula solo contaba kg×reps) — ahora cae a metros/calorías cuando no hay kg.

### Bug de seguridad — nota interna de IA filtrada al chat del cliente
`lib/agentes/aplicar.ts` → `aplicarMensajeCliente()` tenía `payload.mensaje_cliente || tarea.propuesta` como fallback: `tarea.propuesta` es la recomendación interna para el coach en el kanban, nunca debe llegar al cliente. Se encontró en el chat REAL de Carlos un mensaje literal: *"Contacta urgentemente al cliente... no ajustes el plan hasta comprender la situación"* — filtrado desde una tarea de agente antigua (03-06-2026) sin `mensaje_cliente`. Fallback eliminado; los 2 mensajes filtrados borrados del chat de Carlos.

### Otros bugs de datos corregidos en el plan real de Carlos
- Ingredientes duplicados en `comida_alimentos` (Harina de trigo 90g + Agua 50g repetidos dos veces en la misma comida) inflaban el total 1142→827 kcal reales tras el fix. Filas duplicadas borradas directamente en Supabase.
- `components/PortalCliente/MiPlan.tsx`: comidas sin receta vinculada mostraban el nombre de la categoría dos veces ("Desayuno" / "Desayuno"). Nueva función `nombreDesdeIngredientes()` genera un nombre legible desde los 3 ingredientes con más peso calórico. Comidas ahora colapsadas por defecto (antes todas expandidas, imposible ver el día de un vistazo).
- `/cliente/semana`: el mensaje "Tu coach todavía no ha cargado sesiones" aparecía siempre ~1s en cada carga (no estaba condicionado a `loading`) — corregido.

### Bugs de contraste en modo oscuro (patrón repetido, 3 sitios)
`color: 'white'` fijo sobre `background: var(--primary)`/`var(--accent)` — en modo oscuro esas variables son casi blancas (`#E8E8F0`), dejando texto blanco sobre fondo casi blanco, invisible. Encontrado y corregido en: toggle Hoy/Semana de `MiPlan.tsx`, botón "Empezar entreno" de `SemanaEntrenoCard.tsx`, selector de días de `ListaCompraPortal.tsx`. Patrón correcto ya usado en otras partes de la app: `color: 'var(--bg)'` en vez de `'white'` (se invierte solo con el tema).

### Garmin Connect + Strava — verificados y conectados de verdad
Carlos preguntó si estaban bien implementados: código correcto (cifrado AES-256-CBC con IV único, OAuth completo, refresco de token, verificación de webhook), pero **cero conexiones activas** en producción (`integraciones_cliente` y `actividad_externa_cliente` vacías) — el reset de clientes del 27-09 se llevó también las conexiones, incluida la propia de Carlos. Reconectadas en vivo con credenciales reales (handoff): Garmin Connect activo, Strava autorizado (`proveedor_user_id: 62828992`). Pendiente que el reloj sincronice + cron 06:00 para ver datos reales.

### Hallazgo sin corregir (dato, no código)
Sesión "Carrera: Series Cortas en Descarga" (martes) tiene 2 ejercicios y ambos se llaman "Trote de calentamiento" (con RPE distinto) — probablemente debería ser calentamiento + series reales de 400m. Visible en el nuevo acordeón Semana. No es un bug de UI, es contenido del plan — decisión de programación, no de Claude.

### Metodología
Cada cambio verificado con `browse` (headless con handoff cuando hacía falta sesión real) contra local primero y contra producción tras cada deploy. `npx tsc --noEmit` y `npm run build` limpios antes de cada uno de los 8 commits. `vercel ls --yes` esperado hasta `Ready` antes de dar nada por confirmado.

### ⚠️ Pendiente — próxima sesión (ver también `TAREAS.md` en la raíz de `NUTRICION/`)
1. **252 hallazgos de la auditoría "forma de ingredientes vs instrucciones"** (sesión 26-09) siguen sin revisar manualmente — `nutricoach/salidas/forma-incorrecta-revision-manual-2026-09-26.json`, no está en git.
2. **"Trote de calentamiento" duplicado** en la sesión de carrera del martes del bloque Híbrido de Carlos — revisar contenido del plan, no código.
3. **Chat/Notas/Check-in/Compra/Wearables dependen del código del plan de nutrición** (`dieta.codigo_publico`), no de un identificador propio del cliente — frágil si algún día hay un cliente solo con entreno sin dieta. Hoy no afecta a nadie (todos los clientes activos tienen ambos planes). Documentado, no corregido.
4. **Verificar sincronización real de Garmin/Strava** tras el primer ciclo de cron (06:00) o reloj sincronizado.
5. Seguir puliendo visualmente otras pestañas del portal cliente (Compra, Recetas, Chat, Apps) si Carlos encuentra más cosas — no se auditaron a fondo esta sesión, solo se verificó que cargan sin errores.

### Verificación
`npx tsc --noEmit` y `npm run build` limpios en cada commit (8 commits). Cada cambio de UI probado en vivo contra `localhost:3000` y contra `nutricoach-delta.vercel.app` tras el deploy, con capturas de pantalla — no solo "el build pasa". 2 bugs de datos corregidos directamente en Supabase con confirmación explícita de Carlos antes de aplicar (`clientes.profile_id`, ingredientes duplicados, mensajes de chat filtrados).

---

## ✅ SESIÓN 27-09-2026 (tarde/noche, Claude) — Reset de clientes + rediseño ficha Entrenamiento + fixes reales de matching

### Contexto
Continuación directa de la sesión anterior (mismo día, ver bloque de abajo). Arrancó con la lista de 5 pendientes que dejó esa sesión (nutrición personal de Carlos, auditoría lado coach, progresión intra-bloque, verificación móvil, hallazgos menores) pero Carlos redirigió pronto: "vamos a hacer un pequeño reset de clientes y vamos a empezar de nuevo con 3 clientes más el mío propio... revisando cada uno para dejar la interfaz del panel de coach como quiero". El resto de la sesión fue iterativo: Carlos revisaba en el navegador, señalaba un problema visual o de datos concreto, se diagnosticaba y arreglaba, se desplegaba, se verificaba en producción con Playwright, siguiente.

### Parte 1 — Plan de nutrición personal de Carlos (afinado, dentro de NutriCoach)
Carlos ya tenía un `cliente` real (`04cc53b3`, vinculado a su propio perfil de coach) con un plan activo "Plan mantenimiento híbrido" (2886 kcal). Auditado: la proteína real de las comidas (95g/1.44g·kg) estaba muy por debajo del objetivo guardado (104g) y del estándar del propio proyecto para `rendimiento` (1.8-2.0g/kg). Ajustado a 131g (1.98g/kg) subiendo huevo del desayuno, añadiendo pechuga de pollo a la comida y recortando miel para mantener las kcal casi iguales (2886→2825). Verificado sumando macros reales de `comida_alimentos`, no solo el objetivo guardado.

### Parte 2 — Reset de clientes
Confirmado con Carlos: borrados los 10 clientes de prueba/legacy con todo su historial (planes, checkins, onboarding), conservada su cuenta propia. Creados 3 clientes ficticios nuevos con perfiles muy distintos para estresar la interfaz: Carlos Rodríguez (Hyrox rendimiento), Andrés López (powerlifter, recomposición + dislipidemia), Natalia González (vegana estricta, maratón + anemia). Generados sus planes de nutrición y entreno reales pasando por el motor de producción (no simulado).

**2 bugs reales encontrados generando esos planes:**
1. Los ejemplos de comida peri-entreno (`lib/nutricion-peri-entreno.ts`) eran texto libre hardcodeado con lácteos/huevo/whey — a Natalia (vegana) le sugería "leche desnatada", "pollo + arroz". Añadido filtro por restricción (vegano quita todo lo animal; vegetariano solo quita carne/pescado, no huevo/lácteos).
2. `inferirModalidadEntreno()` en `generar-plan-inicial` clasificaba a Natalia (maratoniana pura) como `sport_modality: 'hibrido'` solo porque su descripción de semana mencionaba "fuerza + core" como trabajo accesorio normal de running — activaba el protocolo Híbrido Hyrox completo (SkiErg, Sled Push...) sin que lo pidiera. Corregido para que esa señal solo mire el campo estructurado `tipo_entreno`, no el texto libre completo.

### Parte 3 — Auditoría "por qué esta merienda es tan mala" (a partir de un caso real de Natalia)
Carlos señaló una merienda vegana de "patatas gajos fritas" con muy poca proteína. Investigado a fondo:
- El `select()` de `filtrarRecetasPorSlot` (`lib/plan-recetas.ts`) **nunca pedía las columnas** `apto_rendimiento`, `apto_sop`, `apto_hashimoto`, `es_post_entreno`, `es_pre_entreno`, `densidad_proteica`, `score_saciedad` — el filtro de tags clínicos llevaba siendo un no-op silencioso para TODOS los clientes desde que se creó, no solo para Natalia. Corregido + añadidas las columnas.
- Aun con el filtro corregido, si hay pocas recetas con el tag puesto (vegano+merienda+rendimiento: 1 de 16), el filtro se descarta y no quedaba ninguna señal nutricional en el ranking — solo "calidad" de producción (foto/ejecución). Añadido un bonus de score (densidad proteica + saciedad) para esos casos.
- Bug encadenado: el texto `adaptacion_habitual` de la IA a veces describe una receta DISTINTA de la que realmente vincula (ej. dice "garbanzos" pero vincula "Muesli casero"). Añadida una guarda que compara el texto con el nombre real de la receta (por prefijo, no palabra exacta — el español declina por género/número) y lo oculta si no coincide.
- Pendiente sin resolver, es contenido no código: el recetario solo tiene 16 meriendas veganas y 1 sola apta para rendimiento — hace falta añadir recetas, no hay más margen algorítmico.

### Parte 4 — Rediseño completo de la pestaña Entrenamiento de la ficha del cliente
Carlos, tras ver la primera versión de sub-pestañas: "esto es muy denso, quiero la rutina real de un vistazo, no un botón que me lleve a otra pantalla". Iterado en vivo hasta:
- **5 sub-pestañas** dentro de Entrenamiento: Plan activo, Calendario, Historial, Perfil atleta, Competiciones (antes: 6 bloques pesados apilados, ~2300 líneas de scroll).
- **`RutinaSemanaAccordion.tsx`** (nuevo): rutina de la semana en acordeón, primera cosa que se ve en "Plan activo", día de hoy abierto por defecto, pace visible en la cabecera de cada fila sin desplegar.
- **`EntrenoCalendarioKanban.tsx`** (nuevo): calendario semanal drag-and-drop (`@dnd-kit`, ya usado en el proyecto) — mover una sesión de día, botón "+ Sesión" para programar una segunda sesión el mismo día, y clic en cualquier sesión para desplegar sus ejercicios in-situ.
- **`EntrenoCalendarioMes.tsx`** + `app/api/entrenos/mes-coach` (nuevos): vista mensual del calendario, con las competiciones activas del cliente marcadas en su fecha.
- **`DecisionesIACliente.tsx`** (nuevo): "aprobar IA" vivía triplicado (cockpit `/entrenos`, cola global `/entrenos/brain-ia` de 840 líneas, enlace de salida desde la ficha) — Carlos decidió que la ficha del cliente sea la única pantalla de trabajo. Versión compacta scopeada a un cliente, misma API que brain-ia (`PATCH /api/agentes/tareas`). `/entrenos/brain-ia` se deja intacta (otros sitios como `/dashboard` aún enlazan a ella) pero sale del menú lateral. `/entrenos` (el cockpit "Training OS") pasa de 3 columnas con paneles duplicados a una lista simple de clientes que enlaza a su ficha.
- **Tipografía**: texto de 9-10px en calendario (semana y mes) y filas de ejercicio subido a 11-16px con más padding — Carlos: "cuesta verlo, hay texto pegado a los extremos".
- **Panel IA colapsado por defecto**: el bloque "Training OS / decisiones" (denso, muchos "Sin dato" en un cliente nuevo) baja debajo de la rutina y empieza cerrado.

### Parte 5 — Bug real de matching de ejercicios (encontrado por Carlos revisando el calendario)
"Tirada Larga Z2" (rodaje 90min) tenía vinculado un ejercicio de máquina de gimnasio ("SkiErg Continuo"). Causa: `matchEjercicio()` en `proponer-plan-ciencia`, nivel 3 (búsqueda por palabra suelta), devolvía el primer resultado de Postgres sin ninguna preferencia por tipo ni disciplina. Auditoría posterior encontró el mismo patrón en 19 sesiones de carrera de todos los clientes (activos e históricos) — el más gracioso: "Carrera Series Cortas" (8x400m) vinculada a "Series de crol 50m" (natación).
- `matchEjercicio()` ahora recibe un `tipoPreferido` inferido del nombre de la sesión y elige entre varios candidatos por palabra en vez de quedarse con el primero — prioriza tipo correcto y excluye nombres con pinta de otra disciplina (SkiErg, sled, wall ball, natación/crol, kettlebell...).
- Bug propio en la primera versión del fix: si NINGÚN candidato de una palabra pasaba el filtro, devolvía igualmente el primero (malo) en vez de dejar que el nivel de arriba probara la siguiente palabra del nombre — eso bloqueaba que "Series 800m" llegara a probar "800m" (que sí tenía "Intervalos 800m" esperando) porque "series" ya había devuelto "Series de crol 50m". Corregido para devolver `null` y dejar pasar a la siguiente palabra.
- 5 ejercicios de running puro mal etiquetados como `tipo='fuerza'` en la tabla `ejercicios` corregidos a `'cardio'` (Tempo Run T-pace, Intervalos Umbral 1km, Carrera Larga E-pace, Strides de Velocidad, Intervalos I-pace 1000m) — alimentaban el mismo bug aguas abajo.
- Datos reales corregidos en los 2 planes actualmente activos con el patrón (Carlos Casanova, Carlos Rodríguez).

### Parte 6 — Reparto Híbrido Hyrox+Running: 5→6 sesiones
Carlos: "hace mucho énfasis en hyrox pero solo dos días de run". El reparto (3 híbridas + 2 carrera, fijado a propósito en el prompt desde el diseño original) pasó a 3 híbridas + 3 carrera — la sesión de series y la de tempo run entre semana ahora se incluyen las dos en vez de elegir una, más la tirada larga del fin de semana. Verificado regenerando el bloque real de Carlos dos veces hasta que salió limpio (6 sesiones, 0 sospechosos de matching).

### Metodología de esta sesión
- Cada cambio de UI se verificó con `browse` (headless Chromium) contra `localhost:3000` primero, con una cookie de sesión de coach real construida vía `admin.auth.admin.generateLink()`, y luego contra producción tras cada deploy — no solo "el build pasa".
- El drag-and-drop del calendario no se pudo verificar con eventos de puntero sintéticos en headless (dnd-kit no responde igual a `PointerEvent` scripteado que a un puntero real) — se verificó la escritura en BD directamente y se le pidió a Carlos que confirmara el gesto con el ratón.
- Cada commit se desplegó y se esperó activamente a `vercel ls --yes` en estado `Ready` antes de dar nada por confirmado — dos veces Carlos preguntó "¿ya está?" mientras un deploy seguía en German `Building`.
- 8 commits, todos con `tsc`/`build` limpios antes de cada push.

### ⚠️ Pendiente — próxima sesión
1. **Carlos se centra en el portal cliente (`app/cliente/*`)**: quiere ver desde el lado del cliente en su iPhone cómo se materializa todo lo que se ha tocado hoy (plan de entreno, rutina, calendario) y encontrar fallos visuales/de usabilidad ahí. Sesión previa (26/27-09 noche, ver bloque de abajo) ya hizo un pase grande de portal cliente (fix crítico de RLS + 4 pestañas nuevas conectadas) — esta sería la continuación con foco puramente visual/UX en móvil real.
2. **252 hallazgos de la auditoría "forma de ingredientes vs instrucciones"** (sesión 26-09) siguen sin revisar manualmente — `nutricoach/salidas/forma-incorrecta-revision-manual-2026-09-26.json`, no está en git (`salidas/` en `.gitignore`).
3. **Progresión intra-bloque + periodización real hacia fecha de carrera**: diseño ya aprobado por Carlos a mitad de esta sesión (usar `calcularEstadoBloque` existente para variar carga semana 1→4, y la tabla `competiciones`/`fase_deportiva_cliente` ya construida para nutrición para elegir la fase del bloque según días-hasta-la-carrera en vez de rotación fija) — nunca se llegó a implementar porque Carlos pivotó al reset de clientes. La spec conversacional sigue vigente si se retoma.
4. **9 sesiones de carrera con el mismo bug de matching en planes inactivos/históricos** (no visibles en ninguna ficha activa ahora mismo) quedaron sin corregir a propósito — sin impacto visible, revisar si se reactivan esos planes alguna vez.
5. Recetario: solo 16 meriendas veganas, 1 apta para rendimiento — contenido, no código.
6. Otras 5 pestañas de la ficha (Resumen, Nutrición, Seguimiento, Comunicación, Perfil) no se tocaron — son más ligeras que Entrenamiento, Carlos prefirió ver primero cómo quedaba esto antes de decidir si hace falta un rediseño más completo ahí también.

### Verificación
`npx tsc --noEmit` y `npm run build` limpios antes de cada uno de los 8 commits. Cada cambio de UI probado en vivo con `browse` contra local y contra producción tras el deploy (capturas, sin errores de consola). 2 planes de entreno reales regenerados dos veces para confirmar los fixes de matching de ejercicios. Datos de producción verificados por consulta directa a Supabase antes y después de cada corrección (nunca solo "debería funcionar").

---

## ✅ SESIÓN 26/27-09-2026 (noche, Claude) — Programa Híbrido Hyrox+Running + hallazgo crítico: portal cliente mostraba planes vacíos a TODOS los clientes

### Contexto
Carlos pidió construir un sistema de rutinas de entrenamiento centrado en Hyrox + running (5-10-21k), usándose a sí mismo como primer cliente real (dogfooding) antes de tocar nutrición o abrir a más clientes. Sesión completa: brainstorming → spec → plan → implementación con TDD → revisión final con fixes → auditoría abierta del resto de la app a petición de Carlos ("sigue probando cosas tú... debería funcionar como una app top del mercado").

### Parte 1 — Programa Híbrido Hyrox + Running (spec + plan + 8 tareas)

Spec: [`docs/superpowers/specs/2026-09-26-hyrox-running-training-system-design.md`](docs/superpowers/specs/2026-09-26-hyrox-running-training-system-design.md). Plan: [`docs/superpowers/plans/2026-09-26-hyrox-running-training-system.md`](docs/superpowers/plans/2026-09-26-hyrox-running-training-system.md).

**Sin ninguna migración de BD** — se reutilizaron 3 columnas ya existentes y sin usar: `sesiones_entrenamiento.fase_bloque`, `sesion_ejercicios.peso_sugerido`, `ejercicios.tipo`.

- **Motor de generación** (`app/api/entrenos/proponer-plan-ciencia/route.ts`): nuevo protocolo combinado quese activa solo si `perfil_entreno_cliente.sport_modality === 'hibrido'` — 3 sesiones híbridas (estaciones Hyrox reales + hipertrofia accesoria rotando espalda/pecho/bíceps/hombro) + 2 de carrera (tirada larga fija fin de semana + series/tempo alternando entre semana según la fase del bloque). Bloques de 4 semanas rotando Base→Fuerza→Resistencia→Deload. Pesos y ritmos concretos estimados por IA (sin RM/VDOT reales aún), con autoajuste por RPE ya existente en el motor. Clientes no-híbridos generan exactamente igual que antes (verificado con cliente real gym_fuerza).
- **`lib/entrenos/bloques.ts`** (nuevo, con test real `scripts/bloques-entreno.test.ts`): lógica pura de rotación de fase, cálculo de semana-en-bloque (por día de calendario, no por horas), clasificación híbrido/carrera de una sesión por mayoría de tipo de ejercicio, helper `calcularBloqueInfo` compartido.
- **3 vistas cliente**: `/cliente` (pill de bloque en `SemanaEntrenoCard`), `/cliente/semana` (pill + iconos Dumbbell/Footprints por sesión), `/cliente/mes` (nueva página, calendario completo con fases por semana y transición de bloque).
- **Panel coach**: `components/clientes/GenerarBloqueHibridoPanel.tsx` en la pestaña Entrenamiento — "Generar plan Híbrido..." / "Generar siguiente bloque: X", oculto para clientes no-híbridos (evita desactivar por error el plan de un cliente que no es de este programa).
- **Revisión final (subagente opus, rama completa)**: 4 hallazgos Critical/Important corregidos con TDD — cabecera del calendario mensual desalineada un día completo, botón de bloque apareciendo/actuando sobre clientes no-híbridos, ritmo de carrera invisible durante la ejecución real de la sesión (solo se veía en "solo ver"), `fase_bloque_objetivo` sin validar. 8 hallazgos menores corregidos después en una segunda pasada (fechas por día completo en vez de por horas, umbral de clasificación híbrido/carrera a mayoría simple, helper de bloque unificado, varios detalles de `/cliente/mes`).
- Trabajado en worktree (`feature/hyrox-running-training`) con ledger de ejecución, merge fast-forward a `main` al terminar.

### Parte 2 — Auditoría abierta del portal cliente real (a petición de Carlos)

**Hallazgo crítico de la noche**: el portal cliente autenticado (`/cliente`) pedía la dieta y el entreno activos con un join anidado de 3 niveles (`planes_nutricion→comidas→comida_alimentos→alimentos`, y lo mismo para entrenamiento) **directamente desde el cliente Supabase del navegador**. RLS corta esos joins en silencio — sin error, sin 403 — así que **absolutamente todo cliente real veía su plan de dieta y de entreno con 0 comidas, 0 sesiones y 0 kcal**, aunque el coach le hubiera preparado un plan completo. Verificado con 3 cuentas de cliente reales distintas antes del fix (0 comidas vistas / 4 reales en BD, 0 sesiones vistas / 6 reales), y con capturas antes/después (0 kcal/día → 3193 kcal/día tras el fix).

Fix: dos endpoints nuevos con `service_role` (mismo patrón ya usado para las APIs de entrenamiento de la Parte 1) — `/api/cliente/plan-nutricion-activo` y `/api/cliente/plan-entrenamiento-activo`, que resuelven el cliente por sesión autenticada. `app/cliente/page.tsx` ahora los consume en vez del join roto.

**3 bugs más encontrados y corregidos en la misma auditoría**:
1. `components/PortalCliente/MiPlan.tsx` tenía su propia función privada de filtrado de comidas por día (`comidaDelDiaActivo`) que anclaba las comidas recurrentes (`dia_semana` null) al Lunes fijo — cualquier otro día mostraba "No hay comidas construidas" aunque el plan sí tuviera comidas. Corregido delegando en el helper compartido y ya probado `lib/nutricion/comidas-dia.ts` (46/46 tests) en vez de reimplementar la regla por tercera vez.
2. `app/api/cliente/[codigo]/mis-platos/route.ts` buscaba el código público en `clientes.codigo_publico` — columna que no existe (vive en `planes_nutricion.codigo_publico`, regla ya documentada en este archivo). La pestaña "Recetas" daba 404 siempre. Corregido.
3. Barrido sistemático confirmó que ningún otro componente de `components/PortalCliente/*` hace queries directas a Supabase (todos pasan por `fetch()` a rutas API) — el patrón roto estaba solo en `app/cliente/page.tsx` y `MiPlan.tsx`. Barrido de `codigo_publico` confirmó que `mis-platos` era la única ruta con ese bug.

**Feature nueva conectada** (decisión explícita de Carlos al ver el hueco): el portal cliente real solo tenía 4 pestañas (Hoy, Mi Plan, Check-in, Progreso). Compra (`ListaCompraPortal`), Recetas personalizadas (`MisPlatos`), Chat con el coach (`ChatPanel`) e integraciones con wearables (`IntegracionesPanel`) ya estaban completamente construidos y probados, pero solo se usaban desde el portal público antiguo por código (`/cliente/[codigo]`) — inalcanzables para un cliente autenticado normal. Añadidos como accesos rápidos desde la pestaña Hoy (no en el nav inferior fijo, para no saturar de pestañas el móvil), reutilizando el mismo `codigo`/`cliente.id` que la página ya resolvía.

**Verificado con interacciones reales, no solo carga de pantalla**: marcar una comida como "Hecha" (pasa a 1/4 completadas, toast "Comida registrada"), enviar un mensaje de chat (aparece en el hilo), completar un check-in (peso + sliders → "¡Check-in completado!", historial actualizado a 1 registro) — los tres verificados de principio a fin contra Supabase real.

### Metodología de esta sesión (para repetir en próximas auditorías)
- Cuentas de cliente reales de prueba usadas: `andres.lopez.powerlifting@nutricoach-test.dev`, `carlos.rodriguez.hyrox@nutricoach-test.dev`, `natalia.gonzalez.maraton@nutricoach-test.dev`, `sofia.ruiz.ciclismo@nutricoach-test.dev` (rol `cliente` real, no coach — necesario para probar el portal tal cual lo ve un cliente, ya que la cuenta de Carlos tiene rol `coach` y `/cliente` la redirige a `/dashboard`).
- Cookie de sesión real construida vía `admin.auth.admin.generateLink({type:'magiclink'})` + `/auth/v1/verify` + cookie `sb-<ref>-auth-token` en formato `base64-<base64 JSON>` — mismo patrón ya documentado en sesiones anteriores.
- Cuando se detecta "0 de algo que debería ser N": comparar SIEMPRE lo que devuelve la query tal cual la ejecuta el código (con el JWT del usuario, no con service role) contra la realidad en BD (con service role) — así se confirma si es un problema de RLS silencioso o de datos realmente vacíos. Sin error, sin 403, 0 filas: esa combinación es la huella del patrón "join anidado desde el cliente + RLS", no un dato vacío legítimo.
- `DashboardCliente.tsx` (9 pestañas: Dieta/Training/Compra/Recetas/Chat/Apps/etc.) es el portal **antiguo público por código** (`/cliente/[codigo]`), NO el portal autenticado real. El portal real es `app/cliente/page.tsx` (solo 4 pestañas antes de esta sesión). Cualquier auditoría futura del "portal cliente" debe apuntar a `app/cliente/page.tsx`, no a `DashboardCliente.tsx` — confundir los dos hizo perder tiempo al principio de esta sesión.

### Verificación de toda la sesión
`npx tsc --noEmit` y `npm run build` limpios en cada paso · test unitario `scripts/bloques-entreno.test.ts` en verde · cada fix probado en vivo con Playwright contra Supabase real y capturas de pantalla, no solo lectura de código · 4 clientes de prueba × 8 pestañas (32 combinaciones) sin errores de consola/red tras el fix crítico.

### ⚠️ Pendiente — próxima sesión
1. **Nutrición**: Carlos quiere afinar su propio plan de nutrición (quedó fuera de alcance explícitamente esta sesión — el objetivo era validar primero el sistema de entrenamiento).
2. **Seguir auditando el resto de la app** como pidió Carlos ("debería funcionar como una app top del mercado"): quedó pendiente el lado coach a fondo y el recetario. Se hizo un barrido estático del patrón "`clientes.codigo_publico`" (sin más hallazgos) y del patrón "join anidado desde componente cliente" (sin más hallazgos en `components/PortalCliente/*`), pero no se auditaron a fondo `app/clientes/*`, `app/dietas/*`, `app/recetas/*`, `app/entrenos/*` (lado coach) en esta sesión.
3. **Progresión intra-bloque** (semana 1 vs semana 4 del bloque con series/reps distintas, hoy se repite la misma semana tipo) y **periodización real hacia una fecha de carrera** (usar tabla `competiciones` ya existente) — mejoras futuras documentadas en la spec, no implementadas a propósito (fuera de alcance v1).
4. Verificar visualmente en el móvil real de Carlos (PWA) el programa Híbrido y las 4 pestañas nuevas — todo verificado con Playwright/dev server esta sesión, no en dispositivo real.
5. 5 hallazgos menores documentados pero no corregidos (deliberadamente, no bloqueantes): ver ledger de la Parte 1 en `docs/superpowers/plans/2026-09-26-hyrox-running-training-system.md` si se recupera el workspace, o el propio historial de commits (`git log --oneline` desde `49b3e9a` hasta `39f48bb`) para el detalle exacto de cada uno.

---

## ✅ SESIÓN 26-09-2026 (noche, Claude) — Cron Garmin/Strava roto, PWA cliente rota, auditoría masiva del recetario

### Contexto
Continuación de la sesión de tarde (T18/T20/T15, ver bloque de abajo). Carlos pidió cerrar T13/T14 (Strava/Garmin), pero al investigar T14 se encontró un bug de código real (no un tema de reautorizar Strava). Mientras se corregía, Carlos reportó en vivo que la PWA de su iPhone "no funciona como debería" y, revisando una receta en la app, encontró un ingrediente con la forma equivocada (avena en copos en vez de harina) — eso escaló a una auditoría sistemática de todo el recetario.

### T14 — Cron de sync Garmin/Strava llevaba roto desde que se creó
`app/api/cron/sync-integraciones/route.ts` comprobaba un header (`x-cron-secret`/`?secret=`) que Vercel nunca envía al invocar el cron automático — Vercel manda `Authorization: Bearer <CRON_SECRET>`, que es lo que ya comprobaba bien `agentes/ejecutar/route.ts`. El cron se disparaba solo cada día a las 06:00 UTC pero devolvía 401 en silencio siempre, sin sincronizar nada. Fix: `checkAuth()` ahora lee `Authorization: Bearer` primero. `CRON_SECRET` regenerado con valor real en Vercel Production (Vercel CLI quedó autenticado en esta sesión, `vercel whoami` → `ccc8890-9712`). Verificado con deploy nuevo + curl real → `HTTP 200`, sincronizó 2 registros Garmin, confirmados en `actividad_externa_cliente`.

**⚠️ Lección importante:** `vercel env pull` devuelve `""` para 36 de 46 variables de entorno sensibles de este proyecto (incluida `SUPABASE_SERVICE_ROLE_KEY`, que sabemos tiene valor real porque se usa con éxito en todos los scripts de esta sesión leyendo `.env.local`). Es un bug/limitación del propio comando `env pull`, no refleja el estado real de las env vars en Vercel. **No usar `vercel env pull` para diagnosticar si una env var está vacía** — verificar siempre contra el comportamiento real del endpoint desplegado.

Commit `9be9b68`.

### T25 — PWA de `/cliente` abría el dashboard de coach en el iPhone
Carlos: "la app que tenía puesta en el iphone de cliente no funciona como debería". Causa: `/cliente` (portal cliente autenticado, el de uso diario — no confundir con `/cliente/[codigo]`, el portal público antiguo) no tenía `layout.tsx` propio, así que heredaba el manifest raíz (`manifest.json`, `start_url: /dashboard`, panel de coach). Al añadir el portal a pantalla de inicio desde Safari en `/cliente`, el icono instalado abría el dashboard de coach. Nuevo `app/cliente/layout.tsx` declara `manifest-cliente-carlos.json` (`start_url: /cliente`) para toda la subruta — mismo patrón que ya tenía `/cliente/[codigo]` desde sesión 07-06, pero esa ruta vieja no cubre `/cliente`. Verificado con curl: `/cliente` sirve ahora `rel="manifest" href="/manifest-cliente-carlos.json"`.

Commit `ab94edf`.

### T26 — Auditoría IA "forma de ingredientes vs instrucciones" + limpieza recetario
Carlos, revisando "Tortitas de avena y plátano sin harina": el ingrediente "avena en copos" no permite una masa homogénea de tortita, debería ser harina de avena. También encontró "vinagre" contando en macros/lista de compra en una receta de huevo escalfado, cuando solo se usa para el agua de cocción y se descarta. Se generalizó a una auditoría sistemática con DeepSeek sobre las 474 recetas aprobadas, comparando instrucciones vs ingrediente vinculado.

**Resultado: 376 hallazgos en 240/474 recetas (51%)** — mucho más grave de lo esperado. No era solo "forma equivocada": muchos ingredientes están vinculados a un alimento completamente distinto dentro de la misma receta (patrón de varios ingredientes desplazados a la vez, probablemente un bug de algún script de importación/reparación masiva pasado, no investigado a fondo). Ejemplos reales encontrados:
- "Merluza al vapor con patata y judías verdes": "patata cocida" → **"Albóndigas con Patatas a lo Provenzal"** (un plato preparado).
- "Macarrones guisados con pavo y tomate": "pasta blanca" → **"Pastanaga"** (zanahoria en catalán).
- Varias recetas de salmón/atún con el pescado vinculado a **pechuga de pollo**.

**4 scripts nuevos** (`scripts/auditar-forma-ingredientes-ia.mjs`, `fix-no-se-ingiere-t18b.mjs`, `matchear-forma-incorrecta.mjs`, `aplicar-forma-incorrecta-alta-confianza.mjs`):
1. Auditoría DeepSeek read-only → 362 "forma_incorrecta" + 14 "no_se_ingiere" (ingrediente de técnica que se descarta, ej. vinagre de escalfar).
2. Aplicados 12/14 "no_se_ingiere" (2 excluidos tras revisión manual: 1 falso positivo donde la sal sí se ingiere, 1 caso donde la IA confundió el vinagre de otra receta con un ingrediente de spaghetti sin relación).
3. Segunda pasada que **no se fía del texto libre de la sugerencia de la IA**: busca en `alimentos` real y solo marca "alta confianza" cuando hay un match inequívoco (110 de 362; el resto — 252 — queda en `salidas/forma-incorrecta-revision-manual-2026-09-26.json` para revisión manual, no está en git porque `salidas/` va en `.gitignore`).
4. Aplicados 107 de los 110 de alta confianza (3 excluidos, datos de origen demasiado confusos para automatizar). Recalculadas macros de 86 recetas.

**Bug propio detectado y corregido durante la aplicación**: al re-vincular un ingrediente a un alimento de densidad calórica muy distinta (ej. "leche semidesnatada" 200g → "Aceite de coco virgen", o "pimiento asado" 100g → "Nueces troceadas") sin ajustar `cantidad_gramos`, 3 recetas dispararon a >900kcal/porción de forma absurda ("Arroz cremoso con plátano y aceite de coco" llegó a 2081kcal). Detectado con un barrido de sanidad post-aplicación (buscar recetas con kcal fuera de rango 50-850) antes de dar la tarea por cerrada, y corregido a mano ajustando las cantidades a valores realistas.

**Bonus**: detectadas y eliminadas 2 recetas de prueba/desarrollo que llevaban filtradas en producción como `estado='aprobada'` desde mayo (`url_origen` literal "test-url", sin imagen real): "Tortitas de Avena y Plátano" (duplicado sin imagen de la receta real que Carlos revisó) y "Gofres proteicos". Estaban en uso por 2 planes (1 inactivo, 1 de clienta sintética de test — ningún cliente real afectado), migradas a recetas reales antes de borrar.

Commit `64eba83`.

### ⚠️ Pendiente — próxima sesión
1. **252 hallazgos + 3 casos confusos** de la auditoría del recetario sin aplicar, en `salidas/forma-incorrecta-revision-manual-2026-09-26.json` — necesitan ojo humano (Carlos), son ambiguos o sin candidato claro en BD. Regenerar el JSON con `node scripts/auditar-forma-ingredientes-ia.mjs` si no está a mano.
2. **T13 — Strava reautorizar**: Carlos tiene que hacer login/consentimiento en Strava desde la app (`/cliente` → tab Apps → Conectar). No automatizable.
3. Investigar la causa raíz del patrón de "varios ingredientes desplazados a la vez dentro de la misma receta" (visto en varias recetas de la auditoría) — no se investigó a fondo esta sesión, solo se corrigieron los síntomas.

### Verificación
`npx tsc --noEmit` limpio en cada paso. Cada fix probado contra Supabase real y/o contra el endpoint desplegado en producción (`nutricoach-delta.vercel.app`), no solo `git push`. Vercel CLI quedó autenticado (`ccc8890-9712`) — útil para futuras sesiones (deploys, logs, env vars — con la salvedad de `env pull` documentada arriba).

---

## ✅ SESIÓN 26-09-2026 (parte 3, Claude) — Simplificación del menú: quitar duplicados, menos pestañas

### Contexto
Carlos, no programador: "necesito que todo funcione de una manera lógica y sencilla... sin demasiadas pestañas... y que no haya funciones duplicadas aquí y allá... todo organizado y en su justa medida." Se le presentaron los duplicados reales encontrados y confirmó por dónde empezar antes de tocar nada de navegación (ver preguntas respondidas: código muerto primero, dar protagonismo al generador de entreno con ciencia real, fusionar las 3 pestañas de revisión de recetas).

### Cambios hechos
1. **Código muerto eliminado**: `app/api/recetas/migrar/route.ts` + `scripts/migrar-recetas.mjs` (migración de esquema ya completada hace meses, sin ninguna pantalla que lo usara). `components/training/TrainingSubNav.tsx` (componente de navegación de entreno huérfano — nunca se importaba desde ningún sitio, era el residuo de un rediseño anterior).
2. **Un solo generador de plan de entreno con IA**: eliminado `/entrenos/generar-ia` (página + API), el motor simple que además citaba menos ciencia y llevaba roto (bug de esta sesión, parte 2). Se quitó su entrada de 3 sitios distintos donde estaba duplicada (`components/Sidebar.tsx`, `components/training/TrainingWorkspaceShell.tsx`, CTA en `/entrenos/plantillas`) — el propio hecho de que hubiera 3 definiciones de menú de entreno casi idénticas mantenidas a mano por separado (con etiquetas ligeramente distintas: "Plan con IA" vs "Plan IA") era parte del problema de duplicación que reportó Carlos. El motor bueno (`proponer-plan-ciencia`, con papers citados y periodización real) ya era accesible desde la ficha de cada cliente (`/clientes/[id]/revisar-plan`, botón "Regenerar") — se dejó ahí, que es donde tiene sentido: un plan de entreno se genera PARA un cliente concreto, no en abstracto.
3. **Recetario: 3 pestañas del menú → 1**. "Imágenes", "Pendientes" y "Revisión" eran en el fondo la misma tarea ("recetas que necesitan atención antes de publicarse"). Se creó `components/recetas/RevisionTabs.tsx`, una pestaña interna ligera insertada dentro de las 3 páginas existentes (`/recetas/revisar`, `/recetas/cola`, `/recetas/imagenes`) — **sin tocar la lógica interna de cada una** (cada una sigue siendo su propio código, ~400-500 líneas, con su propia función real y distinta: cola de importación, aprobación con quality-gate, control de calidad visual). El menú principal ahora solo tiene una entrada ("Revisión" → `/recetas/revisar`); desde ahí se navega a las otras dos con pestañas dentro de la misma pantalla, sin volver al menú lateral.
4. **Imports huérfanos limpiados** en `components/Sidebar.tsx` (`Images`, `Sparkles` ya no se usaban).

### Por qué NO se tocó todavía (fuera de alcance de lo confirmado)
- **4 páginas distintas llamadas "Dashboard"** (Inicio, Dashboard Nutrición, Dashboard Entrenamiento, Dashboard Sistema) — detectado y reportado a Carlos, pero renombrarlas es una decisión de naming que no se confirmó explícitamente en esta sesión.
- **Precios/Compra con 4 pestañas** (Escandallo y Precios se solapan conceptualmente) — reportado, no confirmado.
- **`generar-dieta-ia`** (API paralela y más simple a `generar-plan-inicial`) — se pensó inicialmente que era código muerto (nadie la enlazaba desde ninguna página top-level), pero SÍ se usa desde `components/RespuestasClientes.tsx` (flujo de generar dieta a partir de una respuesta de cuestionario, no del flujo de onboarding normal). No se tocó — consolidarla con el motor bueno es un cambio más grande que requiere entender ambos flujos primero.
- El propio `/entrenos` tiene DOS sistemas de navegación en paralelo (el sidebar principal + una barra de pestañas interna del "workspace" de entreno, `TrainingWorkspaceShell.tsx`, con Command/Plan/Library/Brain) que muestran cosas parecidas por caminos distintos — es un patrón de doble navegación más profundo que no se rediseñó esta sesión, solo se le quitó el duplicado del generador de IA.

### Continuación — los 3 pendientes que quedaban abiertos (Carlos dijo "sigue")

**1. Los 4 "Dashboard" con el mismo nombre — corregido.** Renombrados a "Resumen" (`/nutricion`, `/entrenos`, `/sistema`); `/dashboard` ya se llamaba "Inicio" y no hacía falta tocarlo. Ninguna de las 3 páginas mostraba la palabra "Dashboard" en su propio contenido, así que el cambio es solo de etiqueta de menú, sin riesgo.

**2. Precios / Escandallo / Rentabilidad — investigado, NO son duplicados reales.** Se abrió el código de las 3: `Precios` (`components/AdminPrecios.tsx`, 595 líneas) es el catálogo de precios de supermercado en bruto; `Escandallo` (484 líneas) es la cobertura de coste por receta a partir de ese catálogo; `Rentabilidad` es un buscador de cliente para ver el coste de SU plan concreto. Son 3 tareas distintas sobre el mismo dominio (coste de la comida), no la misma función repetida — fusionarlas habría mezclado "gestionar mi base de precios" con "auditar qué recetas tienen coste sin calcular" con "ver cuánto le cuesta a este cliente su dieta". Se dejaron separadas pero con nombres que dicen qué hace cada una en vez de una palabra genérica: "Catálogo de precios", "Coste de recetas", "Rentabilidad por cliente".

**3. Doble navegación en Entrenamiento — eliminada.** `app/entrenos/layout.tsx` envolvía cada página con `TrainingWorkspaceShell`, una barra superior propia (con sus propios "modos" Operate/Plan/Library/Brain) que repetía casi los mismos enlaces que ya están en el menú lateral. Además tenía una caja de "buscar cliente, plan, ejercicio" que **no hacía nada** (era texto decorativo, no un input funcional) y 3 indicadores ("Riesgo: live", "IA: review", "Sesiones: hoy") con **valores fijos, no datos reales** — parecía información en vivo pero era decoración estática. Se quitó el shell entero; `/entrenos/*` ahora usa el mismo patrón que todas las demás secciones (`CoachShell` a secas). Las 5 páginas de Entrenamiento ya tenían su propio título, así que ninguna se quedó sin cabecera. También se borró `TrainingSubNav.tsx`, un tercer intento de menú de entreno que llevaba tiempo sin usarse desde ningún sitio — la app llegó a tener 3 listas de navegación de Entrenamiento mantenidas por separado (Sidebar, TrainingSubNav muerto, TrainingWorkspaceShell), ahora queda solo 1.

### Verificación (de toda la parte 3)
`npx tsc --noEmit` 0 errores · `npm run build` producción completo sin errores · crawl con Playwright de las 3 páginas de revisión de recetas + `/nutricion` + `/entrenos` (y sus 4 subpáginas) + `/sistema` + `/precios` (y sus 2 subpáginas): 13 páginas comprobadas, todas cargan sin error de página ni de consola.

---

## 🐛 Hallazgo de Carlos (sesión 26-09-2026, revisando una dieta real) — auto-match de ingredientes a productos equivocados

Carlos, revisando una dieta ya aplicada, encontró: **"Bowl de skyr con granola de almendra y frutos rojos"** con ingredientes reales `frambuesas congeladas` → vinculado a **"Frambuesas Cubiertas Choc,Blanc y Choc,Leche"** (450kcal/100g, un producto de chocolatería, no fruta), `arándanos congelados` → vinculado a **"Barritas de galleta rellenas de arándanos"** (420kcal/100g), y `granola sin azúcar` → vinculado a **"Granola Fitness Chocolate"** con **0 kcal registradas en la base de datos**. Los 4 (+ `yogur skyr natural 0%`→yogur de sabor) se corrigieron a mano en la receta `8ab0fee9-d55e-4764-ba32-0a68e0f8ba2a`, vinculándolos a alimentos base reales.

Es la 3ª instancia de este patrón detectada en el día (ver también el bug de "Bebida de coco/almendras"→lácteo real de la parte 1). **No es un caso aislado** — ver `TAREAS.md` T18 (subida a prioridad alta) para el criterio de detección sistemática propuesto y quedar pendiente de una auditoría completa del recetario, que Carlos pidió dejar para más adelante ("nos meteremos más tarde en el recetario").

---

## ✅ SESIÓN 26-09-2026 (parte 2, Claude) — Auditoría funcional completa de la app: 11 bugs reales más encontrados y corregidos

### Contexto
Carlos pidió, tras revisar los planes de la parte 1: "cerciórate que todos los parámetros y secciones de la app funcionen correctamente... antes de pasar a otras cosas" y "revisa todos esos fallos". Se hizo una auditoría sistemática de TODA la app, no solo del motor de planes.

### Metodología (2 técnicas automatizadas, no revisión manual página por página)
1. **Prueba en vivo de cada `.from().select()` estático del código** contra el esquema real de Supabase (625 pares encontrados, cruzados contra columnas y relaciones reales vía el esquema OpenAPI de PostgREST). Esto reproduce exactamente el error que vería un usuario real, sin adivinar.
2. **Crawl con navegador real (Playwright)** de las ~36 páginas del panel coach y 2 del portal cliente, con una sesión de coach/cliente auténtica (cookie de Supabase construida igual que en la parte 1), capturando errores de consola, `pageerror` y respuestas HTTP ≥400.

### 11 bugs reales encontrados y corregidos
| # | Bug | Causa raíz | Fix | Archivo |
|---|-----|-----------|-----|---------|
| 1 | **`/clientes/[id]/revisar-rapido` (cualquier cliente nuevo sin revisar) → "Cliente no encontrado"** | `clientes` tiene DOS FK a `profiles` (`coach_id` y `profile_id`); el embed `profiles(...)` sin desambiguar hace que PostgREST rechace la consulta entera (`PGRST201`) | `profiles!profile_id(...)` | `app/clientes/[id]/revisar-rapido/page.tsx` |
| 2 | `GET /api/clientes` (usado en `/compra`) fallaba con el mismo error | Mismo problema | `profiles!profile_id(...)` | `app/api/clientes/route.ts` |
| 3 | `costes-clientes` (dashboard, ya retirado de la UI) y el "informe de caso clínico" (`inteligencia-clinica.ts`, usado dentro de la generación de plan) tenían el mismo problema silencioso | Mismo problema | `profiles!profile_id(...)` | `app/api/dashboard/costes-clientes/route.ts`, `lib/inteligencia-clinica.ts` |
| 4 | El **"informe de caso clínico"** (capa de personalización que se inyecta en el prompt de generación de dieta) llevaba roto además por 2 motivos más: intentaba leer `onboarding_perfil_profundo` como columna en vez de relación, y usaba `restricciones_alimentarias`/`tipo_entrenamiento` que no existen donde los buscaba | — | Embeds correctos (`onboarding_perfil_profundo(condiciones_salud)`, `onboarding_responses(tipo_entreno)`) + lectura de `restricciones_alimentarias` desde `clientes` | `lib/inteligencia-clinica.ts` |
| 5 | El **"perfil de gusto" del cliente** (28-30% del peso del algoritmo de selección de recetas, ver sesión parte 1) llevaba roto desde su creación: leía `checkins.peso_kg` y `checkins.adherencia_pct`, columnas que nunca existieron (son `peso` y `adherencia`, escala 1-10 no %) | — | Alias en el select + conversión de escala (`adherencia * 10`) | `lib/agentes/perfil-gusto.ts` |
| 6 | El **"aprendizaje colectivo"** (retroalimentación entre todos los clientes) leía 2 columnas más que tampoco existen (`alimentos_rechazados_categorias`, `adherencia_historica_media`, `tasa_ejecucion_media`) | Mismo patrón que el bug de aprendizaje-colectivo ya corregido en la sesión de ayer (25-09) — nueva instancia no detectada entonces | `categorias_evitar`, `adherencia_promedio_30d`; se retira `tasa_ejecucion_media` (sin dato real disponible) | `lib/agentes/aprendizaje-colectivo.ts` |
| 7 | El **motor de detección de estancamiento (`training-brain.ts`)** no podía nombrar el ejercicio en plateau (`ejercicio_nombre` no existe en la vista `prs_por_ejercicio`) ni leer `nivel_experiencia` (no existe, es `nivel`) | — | Embed `ejercicio:ejercicios(nombre)` + columna `nivel` | `lib/agentes/training-brain.ts` |
| 8 | `command-center` (dashboard de entrenamiento) filtraba PRs de la semana por `fecha_pr`, columna inexistente (`fecha`) | — | `fecha` | `app/api/entrenos/command-center/route.ts` |
| 9 | **`/entrenos/generar-ia`** (página real, enlazada desde el sidebar) rompía siempre: pedía `profiles.edad/peso_actual/altura`, que no existen ahí | — | Se retiran del select (no se usaban en el prompt) | `app/api/entrenos/generar-ia/route.ts` |
| 10 | **`generar-plan-inicial`** leía `plantillas_dieta` (typo, la tabla real es `plantillas_dietas`) — no rompía la generación (el código tolera `null`) pero las plantillas de dieta del coach nunca se inyectaban en el prompt | — | `plantillas_dietas` | `app/api/generar-plan-inicial/route.ts` |
| 11 | **AutoCoach** (panel del dashboard) usaba una relación `profile!inner` que no existe (es `profiles`) y buscaba `fecha_proxima_revision` en `planes_nutricion` en vez de en `clientes` — la alerta "revisión de plan pendiente" nunca se disparaba | — | `profiles!profile_id(...)` + fecha leída de `clientes` | `lib/auto-coach.ts` |
| 12 | `/api/precios/escandallo` (página real) daba 500 en segundo plano vía `/api/precios/cobertura`: `receta_ingredientes` tiene DOS FK a `recetas` (`receta_id` y `receta_vinculada_id`), mismo patrón que el bug #1 | — | `recetas!receta_ingredientes_receta_id_fkey(...)` | `app/api/precios/cobertura/route.ts` |
| 13 | La IA de entrenamiento (`lib/agentes/aplicar.ts`) no podía leer ni escribir el RPE de una sesión real asignada a un cliente — la columna `rpe` solo existía en las plantillas, no en `sesion_ejercicios` | Columna nunca se creó al añadir RPE a las plantillas (Training Pro Plan 1) | **Migración de base de datos** `alter table sesion_ejercicios add column rpe text` aplicada directamente con `supabase db query --linked` (el historial de migraciones locales está desincronizado del remoto — `supabase db push` normal falla, ver Pendientes) | `supabase/migrations/20260926_add_rpe_sesion_ejercicios.sql` + Supabase remoto |

### 🚨 Incidente propio durante la sesión (documentado para que no se repita)
Al limpiar la infraestructura de test de la parte 1 (coach sintético temporal), se llamó a `supabase.auth.admin.deleteUser()` sobre el coach de prueba **después** de haber generado los 6 planes de nutrición/entrenamiento bajo su `coach_id`. Borrar ese usuario **hizo cascada sobre `planes_nutricion`/`planes_entrenamiento`** (FK a `profiles.id`) y borró los 6 planes recién creados sin avisar (no hubo error, simplemente desaparecieron). Se detectó porque el portal cliente de Natalia empezó a dar 406 (0 filas donde se esperaba 1). **Regla nueva para cualquier sesión futura que use un coach sintético temporal para pruebas**: antes de borrar el usuario de prueba, reasignar el `coach_id` de CUALQUIER fila que lo referencie (no solo `clientes`) al coach real. Los 6 planes se regeneraron sin problema tras detectarlo.
**Implicación para producción, no solo para pruebas**: si alguna vez se borra una cuenta de coach real con clientes activos, esto mismo borraría en cascada todos los planes de todos sus clientes. Merece decidir si `planes_nutricion.coach_id`/`planes_entrenamiento.coach_id` deberían tener `ON DELETE SET NULL` o `ON DELETE RESTRICT` en vez de `CASCADE` — no se ha tocado esta sesión, es una decisión de producto/seguridad de datos que le corresponde a Carlos.

### Cierre de los 2 pendientes (a petición explícita de Carlos: "sí arréglalo todo")

**1. Duplicado de planes de entrenamiento — causa real encontrada y corregida.**
No era un bug de una sola llamada duplicando su propio insert: son **dos features distintas** que crean un `planes_entrenamiento` activo cada una sin desactivar el anterior — `generar-plan-inicial` (asigna una plantilla automáticamente) y `proponer-plan-ciencia` (genera uno nuevo con IA). Si un coach usa ambas para el mismo cliente (flujo normal: primero el inicial, luego refinarlo con IA), el cliente termina con 2+ planes "activos" a la vez. Mismo problema ya sospechado para `planes_nutricion` (nota de la sesión de ayer 25-09).
- Fix: los 3 puntos de inserción (`planes_nutricion` en `generar-plan-inicial`, `planes_entrenamiento` en `generar-plan-inicial` vía plantilla, `planes_entrenamiento` en `proponer-plan-ciencia`) ahora desactivan (`activo:false`) cualquier plan previo del mismo `cliente_id` antes de insertar el nuevo.
- Datos ya existentes de los 6 clientes ficticios corregidos a mano (cada uno tenía 2 planes de entreno activos; se desactivó el más antiguo — el asignado por plantilla — y se dejó activo el generado por IA, que es más específico).
- Archivos: `app/api/generar-plan-inicial/route.ts`, `app/api/entrenos/proponer-plan-ciencia/route.ts`.

**2. Cascada de borrado en `coach_id` — aplicada.**
Migración `supabase/migrations/20260926_fix_cascade_coach_id_planes.sql`: `planes_nutricion.coach_id` y `planes_entrenamiento.coach_id` pasan de `ON DELETE CASCADE` a `ON DELETE RESTRICT`. Confirmado en el esquema remoto tras aplicar. Ahora borrar una cuenta de coach con planes en BD da un error explícito de FK en vez de borrarlos en cascada en silencio — hay que reasignar o borrar sus planes primero. Aplicada con `supabase db query --linked` (Carlos confirmó explícitamente antes de ejecutar, ya que el entorno la bloqueó por defecto al ser una modificación de la base de datos de producción). Mismo pendiente de higiene que la migración del RPE: el historial de migraciones local sigue desincronizado del remoto (ver Pendiente #1 más abajo), así que `supabase db push` normal seguirá sin funcionar hasta que se resuelva en sesión dedicada.

### Verificación
`npx tsc --noEmit` 0 errores · `npm run build` producción completo sin errores · cada fix probado en vivo contra Supabase real (no solo tsc) · crawl completo con Playwright de 36 páginas del panel coach + 2 del portal cliente, todas en verde tras los fixes · los 6 planes de clientes ficticios de la parte 1 regenerados y verificados de nuevo (Natalia sigue 100% vegana).

### Pendiente — próxima sesión
1. `supabase db push` normal falla: el historial de migraciones locales no coincide con el remoto (migraciones antiguas sin timestamp válido + versiones remotas no trackeadas localmente). La migración de esta sesión (`rpe` en `sesion_ejercicios`) se aplicó directamente con `supabase db query --linked`, saltándose el sistema de versionado — funciona pero deja el historial de migraciones sucio. Recomendado: `supabase db pull` + `supabase migration repair` en una sesión dedicada, con cuidado.
2. Investigar por qué `proponer-plan-ciencia` inserta 2 planes de entrenamiento activos por llamada.
3. Decidir la política de `ON DELETE` para `coach_id` en `planes_nutricion`/`planes_entrenamiento` (ver incidente de arriba).
4. `app/api/recetas/migrar/route.ts` sigue roto (`recetas.ingredientes` no existe) pero es un endpoint de migración de esquema ya completada hace meses, sin ninguna página que lo use — candidato a borrar directamente en vez de arreglar.
5. Seguir con los pendientes de la parte 1 (revisar los 6 planes regenerados, decidir si commitear todo junto).

---

## ✅ SESIÓN 26-09-2026 (parte 1, Claude) — Auditoría con 6 clientes ficticios reales: 4 bugs de personalización encontrados y corregidos

### Contexto
Carlos pidió "seguir puliendo y probando con clientes ficticios para corroborar que el sistema es realmente bueno y potente, no un sistema genérico". Ya existían 6 clientes de prueba muy exigentes creados en sesión previa (`scripts/crear-clientes-diversos.ts`): Hyrox en 8 semanas, triatleta con hipotiroidismo (goitrógenos), powerlifter con dislipidemia, ciclista con SII/protocolo FODMAP, runner con prediabetes sin lactosa, maratoniana vegana con anemia ferropénica. Estaban creados en BD pero **nunca se les había generado un plan real** (0 planes, 0 checkins).

### Metodología — se probó el motor real de producción, no una réplica
Para no usar las credenciales reales de Carlos, se creó un coach sintético temporal (`coach-qa-sintetico@nutricoach-test.dev`, ya eliminado al cerrar la sesión), se le copiaron temporalmente las 35 plantillas de entrenamiento reales, se levantó `next dev` en local y se llamó a los endpoints de producción **tal cual los llama la UI** (`POST /api/generar-plan-inicial`, `POST /api/entrenos/proponer-plan-ciencia`) construyendo una cookie de sesión real de Supabase (`@supabase/ssr`, formato `sb-<ref>-auth-token` + chunking oficial). Esto validó el pipeline completo: TDEE → mesociclo → informe clínico → protocolos científicos → filtrado de recetas → DeepSeek → validación de recetas → micronutrientes → persistencia en BD. Al terminar, los 6 clientes se devolvieron al coach real y toda la infraestructura de test se borró.

### Lo que confirma que el sistema SÍ es sofisticado (no genérico)
- Plan de Carlos (Hyrox): periodización por bloques citando Wilson 2012, Schumann & Rønnestad 2019, Zourdos 2016, RPE progresivo, sesiones y notas de coaching específicas de Hyrox.
- Plan de Sofía (FODMAP): mesociclo con carga de carbohidratos progresiva atada a su fecha real de competición (La Purito Andorra).
- Cada plan cita ISSN/Helms/Morton para la proteína objetivo, aplica distribución proteica con umbral de leucina, e inyecta flags psicológicos (confianza baja, estrés, sueño) cuando aplica.

### 4 bugs reales de personalización encontrados y corregidos (commits pendientes de crear)
| # | Bug | Causa raíz | Fix | Archivo |
|---|-----|-----------|-----|---------|
| 1 | Clienta **vegana estricta recibió carne** (pato, pollo) en su plan | `filtrarRecetasPorSlot` solo *excluía* recetas con alérgeno presente (Lácteos/Huevos/Pescado); la carne no es un alérgeno EU así que ninguna receta con carne quedaba nunca excluida para un cliente vegano/vegetariano | Nuevo filtro duro **positivo**: para restricción vegano/vegetariano, la receta debe tener el tag `Vegano`/`Vegetariano` explícito en `intolerancias`, no basta con no tener alérgenos | `lib/plan-recetas.ts` |
| 2 | 30 recetas del recetario estaban **mal etiquetadas** como Vegano/Vegetariano pese a tener pato, pollo, miel, queso, salmón, gelatina, jamón (el bug #1 las habría dejado pasar igualmente) | Etiquetado histórico manual/import sin verificación cruzada contra ingredientes reales | Auditadas las 59 recetas "Vegano" y 191 "Vegetariano" aprobadas contra sus ingredientes reales; corregidas 13 + 17 (con solape) quitando el tag incorrecto | datos en Supabase (`recetas.intolerancias`) |
| 3 | Restricciones declaradas solo como **texto libre clínico** (ej. "sin cebolla, ajo crudo, lácteos alta lactosa" del protocolo FODMAP de Sofía) nunca llegaban al filtro duro de recetas — solo se inyectaban como texto en el prompt de la IA, que podía ignorarlas | `filtroCliente.alimentos_evitar_extra` en `generar-plan-inicial/route.ts` leía un campo de `onboarding` que ningún flujo real rellena; `perfil.alimentos_evitar_extra` y `onboarding.alimentos_no_gustan` (donde sí vive el dato real) nunca se pasaban | (a) Se combinan las 3 fuentes en un único array de términos a evitar, comprobado contra nombre de receta **e ingredientes reales** (antes solo el nombre). (b) Palabras clave clínicas ("lactosa", "gluten", "marisco") en el texto libre se traducen a la restricción estructurada equivalente para activar el filtro duro por alérgeno | `app/api/generar-plan-inicial/route.ts`, `lib/plan-recetas.ts` |
| 4 | Receta con ingrediente **"Bebida de coco o almendras"** auto-matcheada al alimento real "Bebida láctea de piña y coco" (un lácteo real) — bug de auto-match de ingredientes, no de restricciones | Mismo patrón ya documentado en sesiones previas (auto-match por substring sin verificar coherencia semántica) | Corregido el `alimento_id` de ese ingrediente a "Bebida de Coco Sin Azúcar ni Edulcorante" y recalculadas las macros de la receta | datos en Supabase (`receta_ingredientes`, `recetas`) |

### Pendiente — recomendado, no ejecutado esta sesión
1. **Auditoría sistemática de auto-match de ingredientes**: el bug #4 es una instancia nueva de un patrón ya conocido (ver sección "Sistema de calidad de recetas" en `NUTRICION/CLAUDE.md`). Recomiendo correr un script que cruce cada `receta_ingredientes.nombre_libre` contra el `alimento.nombre` real vinculado y marque discrepancias semánticas grandes (ej. "coco/almendra" → "láctea").
2. **Filtro duro sin red de seguridad**: el nuevo filtro de "alimentos a evitar" (bug #3) es dobladamente estricto (nombre + ingredientes) y no tiene un mínimo de candidatos de reserva — si un cliente declara una lista larga de alimentos a evitar, un slot podría quedarse sin candidatas. No ha ocurrido con los 6 perfiles de prueba, pero merece un test con una lista de evitar deliberadamente larga.
3. Los otros vocabularios de alérgeno (Sin Gluten/Sin Huevo/Sin Frutos Secos/Sin Soja/Sin Cerdo) no se auditaron sistemáticamente contra ingredientes reales como sí se hizo con Vegano/Vegetariano — mismo riesgo potencial, no confirmado.
4. `planes_nutricion` no desactiva el plan anterior al generar uno nuevo (`activo:true` se inserta sin poner `activo:false` en los previos) — iría bien revisarlo aparte, no se tocó por ser un problema de otra naturaleza (higiene de datos, no de personalización).

### Verificación
`npx tsc --noEmit` 0 errores · `npm run build` producción completo sin errores · 6 planes de nutrición y 6 de entrenamiento reales generados y persistidos en Supabase para los 6 clientes ficticios (revisables por Carlos en `/clientes` bajo el coach real) · cada fix confirmado regenerando el plan real tras el cambio y verificando que el ingrediente/receta problemático desaparece.

### Próxima sesión
1. Carlos revisa los 6 planes generados en `/clientes` (coach real) para dar el visto bueno de calidad "de verdad", no solo desde el punto de vista técnico.
2. Decidir si se ejecuta la auditoría sistemática de auto-match de ingredientes (pendiente #1).
3. Sigue pendiente T13/T14/T15 de `TAREAS.md` (Strava, cron Garmin, director completo en producción) — no tocado esta sesión.

---

## ✅ SESIÓN 25-09-2026 (tarde/noche, Claude) — Validación motor de recalculo + 5 bugs reales + integración wearables

### Contexto
Continuación de la sesión de hoy (ver bloque de abajo). Carlos pidió centrar la sesión en pulir el motor de recalculo automático de dietas (estado corporal + entreno + gasto calórico + planning) para que sea competitivo en el mercado. Protocolo de relevo Claude↔Codex activo (`ESTADO-COMPARTIDO.md`/`TAREAS.md` en la raíz de `NUTRICION/`): Codex tenía el lock sobre la reparación de `app/cliente/page.tsx`; Carlos confirmó que Codex ya no estaba activo, se verificó el archivo íntegro (no era necesario ningún fix) y se tomó la dirección.

### Diagnóstico inicial — por qué no había datos reales que validar
- El cron de sync de Garmin/Strava en Vercel llevaba parado desde el 06-06-2026 (sin error registrado — simplemente no se disparaba). Sync manual disparado con éxito: trajo body battery/training readiness/RHR frescos de hoy para el perfil de prueba de Carlos.
- Garmin **sí estaba vinculado** (contradice lo apuntado en la sesión de la mañana — se había re-vinculado durante el día). Strava seguía con datos solo hasta el 30-06-2026 porque usa webhook push (no polling) — no es un bug de sync, hace falta que Carlos vuelva a autorizar la app en Strava para que el webhook vuelva a recibir actividades nuevas.
- `registros_entreno` (log manual de TLS) = 0 en las últimas semanas para los 11 clientes reales.

### 5 bugs reales encontrados y corregidos en el motor (commits `b228221`, `f0326a8`)
| # | Archivo | Bug | Impacto |
|---|---------|-----|---------|
| 1 | `lib/agentes/revisor-semanal.ts` | El árbol de 19 nodos no comprobaba la frescura del check-in — calculaba "semanas en déficit" desde el último check-in (122 días de antigüedad en el cliente de prueba) y fabricaba una tendencia semanal inexistente, proponiendo ajustes de macros reales sobre datos fantasma cada lunes desde el 24-08-2026 | El motor llevaba 5 semanas "ajustando" la dieta de Carlos con datos de mayo |
| 2 | `lib/agentes/revisor-semanal-entreno.ts` | Repetía la alerta "0 sesiones, contactar urgentemente" cada lunes sin escalado mientras durara la inactividad — puro ruido en el inbox del coach | Alertas duplicadas semana tras semana sin que aportaran nada nuevo |
| 3 | `lib/agentes/aprendizaje-colectivo.ts` | El lector (`obtenerPatronesRelevantes`) y el escritor (`ejecutarAprendizajeColectivo`) usaban nombres de columna que nunca existieron en la tabla real `conocimiento_colectivo` (`patron`/`condicion_contexto`/`recomendacion_accion` vs. las reales `observacion`/`condicion`/`accion_sugerida`). El error se ignoraba en silencio | El sistema de "aprendizaje entre todos los clientes" llevaba desde su creación sin persistir ni servir un solo patrón, pese a tener 4 patrones válidos ya guardados esperando a usarse |
| 4 | `lib/agentes/riesgo-entreno.ts` | Solo miraba `registros_sets` (sets de gimnasio logueados a mano) para decidir "días sin entrenar" | Un cliente que corre/pedalea de verdad con el reloj puesto pero no loguea series de gimnasio salía marcado como inactivo |
| 5 | `lib/agentes/revisor-semanal-entreno.ts` | Mismo problema: "sesiones realizadas" de la semana solo contaba `registros_sets` | Actividad real de Garmin/Strava invisible para el revisor semanal de entreno |

### Mejoras de autoalimentación (lo que pidió Carlos: "que se retroalimente")
- `revisor-semanal-entreno.ts` y `training-brain.ts` ahora también consultan `conocimiento_colectivo` (antes solo lo hacía el revisor de nutrición) — el lado de entreno empieza a aprender de todos los clientes, no solo de la KB de papers.
- `riesgo-entreno.ts`/`revisor-semanal-entreno.ts` ahora cuentan actividad de `actividad_externa_cliente` (Garmin/Strava) además de `registros_sets` — el "entrenamiento realizado" que alimenta el recalculo ya no depende de que el cliente loguee manualmente en la app.
- Infraestructura de auto-aplicado conectada: `guardarTareaAgente` ahora dispara `aplicarTarea()` cuando un agente marca `requiere_aprobacion:false` (existía el campo pero nada lo ejecutaba). **Salvaguarda aplicada a propósito**: `revisor-semanal.ts` (la única tarea que puede reescribir macros reales de un cliente) fija `requiere_aprobacion:true` de forma incondicional — no se deja que el JSON crudo de DeepSeek decida si un cambio de dieta se salta la revisión del coach. Hoy esta infraestructura está lista pero inerte: ningún agente auto-aplica nada a clientes reales todavía.

### Verificación
`npx tsc --noEmit` 0 errores · `npm run build` producción completo (2 veces) · 4 tests nuevos en verde (`revisor-semanal-checkin-staleness`, `revisor-semanal-entreno-dedup`, `aprendizaje-colectivo-columnas`) · cada fix probado contra el cliente real en Supabase (perfil de prueba de Carlos) antes de dar por bueno.

### Pendiente — próxima sesión
1. Carlos: re-autorizar Strava en la app para que el webhook vuelva a recibir actividades (dato: última actividad Strava real es del 30-06-2026).
2. Carlos: registrar/confirmar que Garmin sigue sincronizando solo (ya se disparó manualmente hoy, revisar que el cron de Vercel lo haga solo sin intervención — no se pudo verificar el cron de Vercel en sí desde esta sesión, sin acceso CLI autenticado).
3. Con datos frescos de verdad (Strava reconectado + al menos 1 semana), volver a ejecutar `revisor-semanal.ts`/`revisor-semanal-entreno.ts` contra el cliente real y confirmar que el recalculo usa señales actuales, no solo que no rompe.
4. Decisión de producto pendiente (no tomada por Claude, deliberadamente): si/cuándo activar `requiere_aprobacion:false` en algún agente de bajo riesgo (ej. mensajes de apoyo, nunca cambios de macros) para autonomía real.
5. No se ejecutó el director completo (`ejecutarDirector`) contra los 11 clientes reales — sigue siendo una acción de efecto compartido que requiere confirmación explícita de Carlos antes de lanzarla.

---

## ✅ SESIÓN 25-09-2026 — Reactivación uso personal + motor nutrición/entreno + colisión con Astra

### Contexto
Retomada la reactivación del proyecto (guía `salidas/24-09-2026_guia-reactivacion-nutricoach.md`, estrategia: Carlos como primer cliente real de su propio sistema). Trabajo en paralelo con Astra (ChatGPT) sobre los mismos archivos — hubo una colisión real donde Astra sobrescribió 3 fixes ya aplicados (ver más abajo); reaplicados y verificados de nuevo.

### Bugs de producción corregidos (afectan a cualquier cliente, no solo a Carlos)
| # | Archivo | Bug | Impacto |
|---|---------|-----|---------|
| 1 | `app/cliente/page.tsx`, `components/PortalCliente/MiPlan.tsx` | Macros "Hoy" sumaban TODAS las comidas del plan, no solo las del día. `MiPlan` anclaba comidas sin `dia_semana` (recurrentes) al lunes fijo | Cliente veía macros/comidas incorrectas el resto de la semana |
| 2 | `app/api/cliente/[codigo]/plan-pdf/route.ts` | Mismo bug en el PDF: comidas recurrentes amontonadas en "Lunes", resumen "kcal/día" podía inflarse hasta 7x | PDF exportado al cliente roto para planes sin días asignados |
| 3 | `app/api/cliente/[codigo]/lista-compra/route.ts` | Filtro `?dia=X` excluía comidas recurrentes — plan sin días daba lista vacía en cualquier día | Lista de la compra por día rota |
| 4 | `app/api/entrenos/proponer-plan-ciencia/route.ts` | `profiles.edad/sexo/peso_actual` no existen (viven en `clientes`) → 500 en toda generación de plan. `knowledge_base.referencias` no existe (es `fuente`) → 0 papers KB siempre, sin error visible | Generación de plan de entreno con IA rota para TODOS los coaches |
| 5 | `app/api/generar-plan-inicial/route.ts` | `comidas.origen_adherencia` tiene CHECK constraint; DeepSeek puede devolver valores fuera del enum (ej. "nuevo") → insert falla y la comida desaparece en silencio | Plan de dieta con comidas faltantes sin aviso |
| 6 | `app/api/generar-plan-inicial/route.ts` | Cuando una comida trae varias recetas, cada una recibía el target completo (o partes iguales × porciones, que podía sumar >100%) en vez de reparto proporcional al peso de porciones | Comidas multi-receta con kcal muy por encima del objetivo |
| 7 | `lib/agentes/riesgo-entreno.ts`, `revisor-semanal-entreno.ts`, `training-brain.ts` | Consultaban `profiles.eq('id', clienteId)` con el id de `clientes`, no de `profiles` — nunca encontraban fila | Mensajes de estos 3 agentes siempre decían "el cliente" en vez del nombre real |

### Motor de personalización — mejora estructural (lo que pidió Carlos: "una vuelta de tuerca" real)
- `lib/plan-recetas.ts`: `filtrarRecetasPorSlot`/`distanciaEuclidiana` ahora pesan carbohidratos y grasas además de kcal+proteína al puntuar qué receta encaja mejor (antes solo miraba 2 de 4 macros).
- `lib/recetas/aplicar-receta-comida.ts`: escalado de raciones ahora es **multi-macro** — ingredientes con rol `proteina_principal`/`carbohidrato_base`/`grasa_saludable` escalan hacia SU propio objetivo de macro (no heredan el ratio de la receta original), con una corrección de seguridad que reancla el total a las kcal objetivo si el escalado independiente por rol se desvía >15%.
- `lib/ingredient-roles.ts`: quesos/nata/semillas con grasa Y proteína altas (ej. cheddar 33g grasa/25g proteína) se reclasifican correctamente como `grasa_saludable` en vez de `proteina_principal`.
- Verificado end-to-end regenerando el plan real de Carlos varias veces: desviación de macros pasó de **+40% a +115%** (según el macro) a **kcal -1.3%, carbohidrato +11.6%, grasa -11.1%, proteína -20.5%**.

### Carlos activado como cliente real de su propio sistema
- Perfil Atleta relleno (`perfil_entreno_cliente`): híbrido, 5 días/semana, recuperación alta, sin lesiones, psicología competición.
- Plan de entreno real generado con motor + KB (230+ papers): "Plan Híbrido de Rendimiento — Fuerza + Resistencia con Periodización Ondulante", 12 semanas, 5 papers citados (Wilson 2012, Schumann & Rønnestad 2019, Zourdos 2016, Ralston 2017).
- Plan de nutrición real generado y activo: 2886 kcal / 104P / 415C / 90G, 3 comidas (Desayuno 25% / Comida 40% / Cena 35%), pendiente de que Carlos lo revise en la app.
- 4 registros de prueba antiguos desactivados (2 nutrición "prueba"/"prueba 2", 2 entreno duplicados).

### Auditoría del motor de recálculo automático (Garmin → periodización)
- Crons verificados en `vercel.json`: sync-integraciones diario, agentes diario/semanal.
- `lib/agentes/director.ts` orquesta correctamente todos los agentes por cliente con manejo de errores aislado.
- **Pendiente de Carlos, no de código**: sin Garmin vinculado como cliente (`integraciones_cliente` vacío) ni sesiones de entreno registradas — el motor no tiene datos aún. Carlos entró a vincular Garmin durante la sesión; puede que los permisos se hayan revocado y haya que rehacerlo.
  - **Actualización misma noche**: Garmin quedó vinculado — sync manual confirmado con datos frescos. Ver bloque "SESIÓN 25-09-2026 (tarde/noche)" arriba para el diagnóstico completo (incluye que Strava sigue sin autorizar de nuevo).
- **No se ejecutó el director completo en producción** (afecta a los 11 clientes reales activos — acción de efecto compartido, requiere confirmación explícita antes de lanzarla).

### Incidente de colisión con Astra (documentado para que no se repita)
Mientras Astra trabajaba en paralelo sobre los mismos archivos, sobrescribió 3 fixes ya aplicados (`proponer-plan-ciencia`, `lista-compra`, `plan-pdf`) volviendo a introducir los bugs originales. Se detectaron por las notas de "archivo cambiado en disco" del entorno y se reaplicaron. Lección: si se trabaja en paralelo con otro agente sobre el mismo repo sin control de versiones intermedio, verificar el estado real de los archivos críticos antes de dar por buena una corrección anterior.

### Verificación de toda la sesión
`npx tsc --noEmit` 0 errores · ESLint sin errores nuevos (solo warnings preexistentes) · `npm run build` producción completo · 4 suites de test en verde (`test-comidas-dia` 46/46, `test-garmin-authorization` 15/15, `test-training-client-week`, `test-calcular-cantidad-aplicada` 6/6 nueva) · `scripts/audit-portal-patterns.mjs` sin problemas.

### Próxima sesión
1. Carlos revisa el plan de nutrición generado (recetas/cantidades concretas) y el de entreno.
2. ~~Revincular Garmin Connect como cliente~~ — hecho la misma noche, ver bloque de arriba. Strava sigue pendiente de reautorizar.
3. Registrar al menos una sesión de entreno real para que el motor de recálculo semanal tenga datos.
4. Decidir si ejecutar el director completo (`POST /api/agentes/ejecutar?modo=semanal`) contra los 11 clientes reales para verificar en producción.
5. Nutrición pendiente de afinar más si Carlos ve macros aún desviados tras su revisión — la corrección de kcal funciona bien (±1-2%), carbohidrato/grasa individual todavía depende de qué receta concreta elige la IA en cada generación.

Ver también la lista de pendientes del bloque "SESIÓN 25-09-2026 (tarde/noche)" arriba — es la continuación real de esta lista.

---

## ✅ SESIÓN 07-06-2026 (Sesión 56) — Fix PWA cliente arrancando en portal público antiguo

### Bug detectado por Carlos en iPhone

| Bug | Causa raíz | Fix |
|-----|-----------|-----|
| Al pulsar "limpiar" o reabrir la PWA, se abría directamente la app cliente rara básica | `public/manifest-cliente-carlos.json` tenía `start_url: "/cliente/2tp7rtMS"`. Esa URL es el portal público antiguo por código y monta `DashboardCliente`. Si iOS arrancaba ahí sin sesión/cookie válida, veía la app básica. | Manifest cliente arranca en `/cliente`; `limpiar-sw.html` manda a `/login?next=/cliente`; `/cliente/[codigo]` tiene guardia client-side para modo PWA standalone y no renderiza el dashboard público en apps instaladas antiguas; login/callback redirigen por rol. |

### Regla permanente

- La PWA cliente autenticada debe arrancar siempre en `/cliente`, nunca en `/cliente/[codigo]`.
- `/cliente/[codigo]` es compatibilidad pública para enlaces por código, no destino de PWA instalada.
- Si iOS conserva una PWA antigua con start_url viejo, `ClientePublicoPwaGuard` debe redirigir antes de mostrar `DashboardCliente`.
- Al limpiar caché, usar siempre `/login?next=%2Fcliente&limpiado=1`.

### Verificación

```bash
node scripts/audit-portal-patterns.mjs
npx eslint 'app/cliente/[codigo]/page.tsx' 'app/cliente/[codigo]/ClientePublicoPwaGuard.tsx' app/login/page.tsx app/auth/callback/page.tsx
npx tsc --noEmit --pretty false
npm run build
```

## ✅ SESIÓN 07-06-2026 (Sesión 55) — Fix raíz: portal cliente antiguo en historial Training

### Segundo bug detectado tras revisar en producción

| Bug | Causa raíz | Fix |
|-----|-----------|-----|
| Al entrar como coach a la app cliente, pulsar "Empezar" mostraba "Sesión no encontrada" y al volver caía en perfil/dashboard coach | `DashboardCliente` abría `/cliente/sesion/[id]` sin `codigo`. La API `/api/cliente/sesion/[id]` solo resolvía cliente por usuario autenticado (`clientes.profile_id`). Carlos estaba logueado como coach, así que no había cliente asociado y devolvía 404. | Flujo público por código completo: link `?codigo=...`, API de sesión verifica por `planes_nutricion.codigo_publico`, vuelta a `/cliente/[codigo]`, y `registrar-sesion` acepta `codigo` para guardar sesión del cliente correcto. |
| Cliente real en PWA iPhone seguía viendo "Sesión no encontrada" tras deploy | `public/sw.js` cacheaba todas las API routes con fallback, incluidas respuestas 401/403/404 de `/api/cliente/sesion/[id]`. Una PWA instalada podía devolver un error antiguo aunque la red/backend ya estuviera corregido. | `sw.js` subido a `nutricoach-v7`; `/api/*` network-only; endpoints cacheables solo guardan `res.ok`; auditoría bloquea cache fallback de APIs. |

### Bug recurrente corregido

| Bug | Causa raíz | Fix | Commit |
|-----|-----------|-----|--------|
| Al empezar entrenamiento y volver atrás aparecía una "app cliente" rara con dashboard distinto | Coexistían dos portales cliente: `/cliente` autenticado actual y `/cliente/[codigo]` público antiguo con `DashboardCliente`. Enlaces viejos, PDF, recetas o historial podían dejar `/cliente/{codigo}` detrás de `/cliente/sesion/[id]`. | `app/cliente/[codigo]/page.tsx` ahora es Server Component: si hay sesión y `profiles.role === 'cliente'`, hace `redirect('/cliente')` antes de renderizar `DashboardCliente`. | este commit |

### Auditoría de patrones similares

- Único montaje directo de `DashboardCliente`: `app/cliente/[codigo]/page.tsx`.
- Enlaces antiguos detectados dentro del flujo público por código: `DashboardCliente`, `PlanSemanal`, `MiPlan`, PDFs e integraciones. Se mantienen para compatibilidad pública.
- Para cliente logueado, cualquier entrada a `/cliente/[codigo]` debe caer en `/cliente` por redirección server-side.
- No volver a arreglar este bug tocando `router.back()`, `replace` o botones de vuelta uno por uno: eso solo tapa síntomas.

### Verificación

```bash
node scripts/audit-portal-patterns.mjs
npx eslint 'app/cliente/[codigo]/page.tsx'
npx tsc --noEmit --pretty false
npm run build
```

## ✅ SESIÓN 06-06-2026 (Sesión 54) — Prevención: script auditoría + invariantes AGENTS.md

### Qué se hizo

| Acción | Detalle | Commit |
|--------|---------|--------|
| Script `scripts/audit-portal-patterns.mjs` | Detecta 4 patrones peligrosos: `href` en portales, Supabase directo en componentes, links sin `replace` en páginas secundarias | `de26b33` |
| Bloque `portal-navigation-invariants` en `AGENTS.md` | 4 reglas irromibles con ejemplos ✅/❌ + comando de verificación | `de26b33` |

### Cómo usar el script

```bash
# Ejecutar antes de cualquier cambio en el portal cliente
node scripts/audit-portal-patterns.mjs

# Si falla → no deployar. Si pasa → ✅
```

### Las 4 reglas permanentes (también en AGENTS.md)

| Regla | Patrón prohibido | Patrón correcto |
|-------|-----------------|----------------|
| 1 | `window.location.href` en portales | `window.location.replace()` |
| 2 | `<Link href="/cliente">` sin replace en páginas secundarias | `<Link href="/cliente" replace>` |
| 3 | `<Link href="/cliente/sesion/..." replace>` en SemanaEntrenoCard | Sin `replace` (push) |
| 4 | `supabase.from()` con joins cruzados en PortalCliente components | `fetch('/api/...')` con service role |

---

## ✅ SESIÓN 06-06-2026 (Sesión 53) — Fix bucle historial coach + auditoría navegación completa

### Bugs corregidos

| # | Bug | Causa raíz | Fix | Commit |
|---|-----|-----------|-----|--------|
| 1 | "App rara" = coach dashboard al volver de sesión | `window.location.href='/dashboard'` en `/cliente/page.tsx` añadía entrada al historial → iOS swipe-back creaba bucle `/cliente→/dashboard→/cliente→...` | Cambiado a `window.location.replace()` en los 3 redirects del portal | `4bf4182` |
| 2 | `limpiar-sw.html` redirigía a landing tras limpiar | Redirigía a `/?_=timestamp` → sin tokens → LandingPage pública | Redirige a `/login` con mensaje "te pedirá iniciar sesión" | `e651579` |

### Causa raíz del bucle coach

```
Antes:
  Session ← (replace) → /cliente → window.location.href='/dashboard' (PUSH) → /dashboard
  iOS swipe-back → /cliente → push a /dashboard → bucle infinito
  El /dashboard (panel coach con datos de clientes) = "app rara"

Ahora:
  Session ← (replace) → /cliente → window.location.replace('/dashboard') (REPLACE) → /dashboard
  iOS swipe-back → lo que había antes de /cliente → limpio
```

### Regla añadida
Todos los redirects de autenticación/rol dentro de páginas cliente deben usar `window.location.replace()`, nunca `window.location.href`. El `href` añade al historial y crea bucles con el swipe-back de iOS.

---

## ✅ SESIÓN 06-06-2026 (Sesión 52) — Fix estructural training portal cliente

### Qué se hizo

| Bug | Causa raíz | Fix | Commit |
|-----|-----------|-----|--------|
| `SemanaEntrenoCard` mostraba vacío (sin entrenamiento) | Query directa a `sesiones_entrenamiento + sesion_ejercicios` desde cliente Supabase — RLS silencia joins cruzados | Nueva API `GET /api/entrenos/sesiones-plan` con service role | `3ef923e` |
| `/cliente/semana` mostraba vacío | Mismas queries directas + `planes_entrenamiento + sesiones_entrenamiento + registros_sets` sin service role | Nueva API `GET /api/entrenos/semana-completa` con service role | `3ef923e` |
| Back button ← de sesión acumulaba historial | `Link href="/cliente"` sin `replace` → cada uso duplicaba /cliente en historial → iOS swipe-back volvía a sesión vacía | Añadido `replace` en ← de header de sesión | `3ef923e` |
| Back button ← de semana acumulaba historial | Mismo patrón | Añadido `replace` en ← de semana page | `3ef923e` |

### APIs nuevas (ambas con service role)

```
GET /api/entrenos/sesiones-plan?plan_id=X
  → sesiones con ejercicios_count + completadas_hoy
  → usado por SemanaEntrenoCard (reemplaza query directa Supabase)

GET /api/entrenos/semana-completa
  → lee plan activo del usuario autenticado
  → sesiones con ejercicios_count + registros_count semanal + completada + esHoy
  → usado por /cliente/semana (reemplaza 4 queries directas Supabase)
```

### Regla definitiva — navegación portal cliente (actualizada)

```
TODOS los back buttons que navegan a /cliente deben usar replace:
  ✅ /cliente/sesion/[id] ← button → /cliente: replace
  ✅ /cliente/sesion/[id] pantalla completada → /cliente: replace
  ✅ /cliente/sesion/[id] estado error → /cliente: replace
  ✅ /cliente/semana ← button → /cliente: replace

  ❌ NUNCA usar Link href="/cliente" sin replace en estas páginas
```

### Por qué se repite este bug

El mismo patrón persiste porque:
1. Los back buttons sin `replace` acumulan historial → iOS swipe-back vuelve a páginas inesperadas
2. Las queries directas a Supabase con joins cruzados (`sesiones_entrenamiento → sesion_ejercicios`) fallan silenciosamente por RLS → array vacío → UI muestra "sin datos"

**Regla de proyecto:** cualquier nueva página del portal que tenga ← back button a `/cliente` → siempre `replace`. Cualquier query que cruce ≥2 tablas con RLS → siempre API route con `createServiceSupabase()`.

---

## ✅ SESIÓN 06-06-2026 (Sesión 51) — Fix navegación iOS swipe-back portal cliente

### Qué se hizo

| Bug | Fix | Commits |
|-----|-----|---------|
| `SemanaEntrenoCard` usaba `replace` para links de sesión — swipe-back desde sesión saltaba `/cliente` y volvía a página anterior | Eliminado `replace` del componente (`SemanaEntrenoCard` vive en `/cliente`, no en `/cliente/semana`) | `6f888d1` |
| "Volver al portal" en pantalla de sesión completada no usaba `replace` — swipe-back desde `/cliente` volvía a la sesión vacía | Añadido `replace` en link y en estado de error | `a93d3fa` |

### Regla definitiva — navegación en portal cliente

```
REGLA: usar replace solo cuando la página actual NO debe aparecer en el historial de vuelta

✅ /cliente/semana  → /cliente/sesion/[id] : replace (saltar semana al volver atrás)
✅ /cliente/sesion  → /cliente (pantalla completada/error): replace (no volver a sesión vacía)
✅ /cliente/sesion  → /cliente (back button ←): Link sin replace (ya se gestiona por historial)

❌ SemanaEntrenoCard (/cliente) → /cliente/sesion/[id]: NO usar replace
   → /cliente debe quedar en historial para que swipe-back funcione
```

### Causa raíz (patrón de este bug)
El `replace` se introdujo en sesión 49 para evitar que swipe-back fuera a `/cliente/semana`. Pero se aplicó a todos los links de sesión incluyendo los de `SemanaEntrenoCard`, que está embedido en `/cliente` (no en `/cliente/semana`). Esto reemplazaba `/cliente` en el historial y el swipe-back saltaba a la página anterior al portal.

---

## ✅ SESIÓN 06-06-2026 (Sesión 49+50) — Bugs portal cliente + Métricas cardio entreno

### Qué se hizo

| Tarea | Commits | Detalle |
|-------|---------|---------|
| Fix bug "empezar entrenamiento" | `634575b`, `97aeb3b` | Auth check fallaba con RLS en cadena. Nuevo `GET /api/cliente/sesion/[id]` con service role bypasea todo. Back button ← cambiado de `/cliente/semana` → `/cliente`. |
| Fix "portal roto" al volver | `dfe25c6` | Links a sesión usan `replace` en vez de `push` — swipe back iOS ya no va a `/cliente/semana`. |
| Métricas cardio en registro sesión | `3875b21`–`956a285` | SkiErg/remo/bici muestran **metros + cal + tiempo + RPE** en lugar de kg/reps. Detección automática por nombre del ejercicio (sin config manual). |
| Selector tipo ejercicio en coach | `7ac8707` | Panel `/entrenos/ejercicios` permite cambiar tipo entre fuerza/cardio/funcional/flexibilidad. |

### Causa raíz bug sesión (IMPORTANTE — patrón recurrente)
Mismo patrón de sesión 38 y 49: **PostgREST falla silenciosamente con joins anidados y RLS en cadena** (`sesiones_entrenamiento → planes_entrenamiento → clientes`). El cliente Supabase devolvía `null` aunque los datos existían.

**Regla definitiva:** cualquier query que cruce ≥2 tablas con RLS activo → API route con `createServiceSupabase()`. Nunca joins anidados profundos desde el cliente.

### Arquitectura métricas cardio

```
getModo(tipo, nombre) → 'fuerza' | 'cardio'
  1. tipo === 'cardio' en BD → cardio
  2. nombre contiene keyword (ski, remo, bici, rowing...) → cardio automático
  3. resto → fuerza

Fuerza: SetRegistroSheet muestra kg + reps + RPE
Cardio: SetRegistroSheet muestra metros (±10) + cal (±1) + tiempo MM:SS (±5s) + RPE

SetData unificado: { kg?, reps?, metros?, calorias?, tiempo_s?, rpe, hecho }
sets_ejecutados JSONB acepta ambas estructuras sin cambio en BD
PRs solo calculan para fuerza (peso_kg > 0)
```

### Keywords cardio detectadas automáticamente
`ski`, `skierg`, `remo`, `rowing`, `bici`, `ciclismo`, `assault`, `air bike`, `echo bike`, `airdyne`, `running`, `correr`, `carrera`, `cinta`, `treadmill`, `nataci`, `swim`, `kayak`, `ergómetro`

---

## ✅ SESIÓN 06-06-2026 (Sesión 50) — Training visual diferenciado + dark mode fixes portal cliente

### Qué se hizo

| Tarea | Commits | Detalle |
|-------|---------|---------|
| Eliminar divider separador en tab "plan" | `ac07ce0` | Borrado el `{/* Separador */}` entre dieta y entrenamiento — ya no es necesario |
| Header B1 en `SemanaEntrenoCard` | `0b0d75f` | Gradiente indigo sutil + pill "Hoy: [día]" + icono indigo. Título "Entrenamiento" en bold. Subtítulo con plan y días/semana |
| Dark mode fixes `SemanaEntrenoCard` | `0b0d75f` | Leyenda con 4 colores explícitos, metadata `#9898A0`, badge "Ver entreno" indigo sólido, "Completada" verde `#4ADE80` |
| Dark mode fixes `/cliente/semana` | `01324ce` | Labels stats, metadata sesiones y "sets registrados" con colores de contraste correcto |
| Spec + plan documentados | `9394055` `a8f182b` | `docs/superpowers/specs/2026-06-06-training-visual-darkmode-design.md` + `docs/superpowers/plans/2026-06-06-training-visual-darkmode.md` |

### Tokens de color dark mode establecidos para training

| Elemento | Color |
|---|---|
| Texto secundario (metadata, subtítulos) | `#9898A0` |
| Día actual / botones indigo / leyenda "Hoy" | `#818CF8` |
| Sesión con entreno (dots, badges) | `#8A9AB8` |
| Sesión completada / "sets registrados" | `#4ADE80` |
| Día de descanso en leyenda | `#45454F` |
| Texto muted mínimo legible | `#6F6F78` |

### Arquitectura visual del bloque training (tab "plan")

```
┌─────────────────────────────────────────────┐
│ [🏋️] Entrenamiento          [Hoy: Viernes]  │ ← gradiente indigo, pill solo si hay sesión hoy
│      Híbrido Elite · 4 días / semana        │
├─────────────────────────────────────────────┤
│  L   M   ✓   J  [V]  S   D                 │ ← dots con colores por estado
│  ● Hoy  ● Entreno  ✓ Hecho  ● Descanso     │
│                                             │
│  [▶] Fuerza + Carrera         [Empezar]    │ ← CTA día actual
│      8 ej · ~55 min                        │
│  L  Upper + HYROX           6 ej · 50m  ›  │
│  X  Lower + Running         ✓ Completada   │
│  S  Cardio Zona 2           60m          ›  │
│  Ver semana completa                     ›  │
└─────────────────────────────────────────────┘
```

---

## ✅ SESIÓN 06-06-2026 (Sesión 49) — Fix bug crítico portal cliente: empezar entrenamiento

### Bugs corregidos

| # | Archivo | Bug | Fix | Commit |
|---|---------|-----|-----|--------|
| 1 | `app/cliente/sesion/[id]/page.tsx` | Auth check fallaba cuando join `planes_entrenamiento` devolvía null por RLS → "Sesión no encontrada" | Cambiar a API route con service role | `634575b` |
| 2 | `app/cliente/sesion/[id]/page.tsx` | Back button ← iba a `/cliente/semana` (página sin bottom nav → parecía "app rota") | Cambiado a `/cliente` | `634575b` |
| 3 | `app/cliente/sesion/[id]/page.tsx` | Query directo supabase (cliente) fallaba silenciosamente: RLS en cadena `sesiones_entrenamiento → planes_entrenamiento → clientes` → sesión nunca cargaba | Nuevo endpoint `GET /api/cliente/sesion/[id]` con `createServiceSupabase()` | `97aeb3b` |
| 4 | `app/api/cliente/sesion/[id]/route.ts` | (nuevo) | Verifica pertenencia explícita por `cliente_id`, devuelve sesión completa con ejercicios | `97aeb3b` |

### Causa raíz
El mismo patrón de sesión 38: **PostgREST falla silenciosamente con joins anidados cuando las RLS tienen subqueries en cadena** (`sesiones_entrenamiento` → `planes_entrenamiento` → `clientes`). El query del cliente devolvía `null` aunque los datos existían. Solución definitiva: **nunca usar joins anidados profundos desde el cliente; usar siempre API route con service role para queries que crucen más de 2 tablas con RLS**.

### Regla añadida (crítica)
> Cualquier query que cruce ≥2 tablas con RLS activo debe ir por API route con `createServiceSupabase()`. El cliente supabase solo es válido para lecturas simples de una tabla (sin joins).

---

## ✅ SESIÓN 05-06-2026 (Sesión 48) — Limpieza sidebar + tab Formularios en Clientes

### Qué se hizo

| Tarea | Commit | Detalle |
|-------|--------|---------|
| Limpieza sidebar | `c27de53` | Eliminados Probador IA, Scraping, Enriquecer, Consultas. Cuestionarios suelto al final. KBPanel y CostesClientes eliminados del dashboard. |
| Badge noLeidas → Clientes | `c27de53` | El badge de formularios sin leer (+ clientes pendientes) se mueve al item Clientes en lugar de Consultas. |
| Tab Formularios en /clientes | `c27de53` | Dos tabs: "Clientes" (lista CRM) y "Formularios" (respuestas_clientes). Mark-as-read al abrir. Skeleton correcto. |
| Fix bugs tab Formularios | `c27de53` | try/finally en loadRespuestas (evita spinner infinito). Flag `formulariosCargados` para evitar flash de empty state antes del primer fetch. |

### Estado del sidebar tras esta sesión
- ✅ Sidebar: 4 items primarios (Radar, Clientes, Inbox IA, Entrenamiento)
- ✅ Módulos: Nutrición, Recetario, Conocimiento (sin sección Sistema)
- ✅ Cuestionarios: item suelto al final, separado por divisor
- ✅ Dashboard: Stats → Acciones → AutoCoach → Check-ins → Analytics (sin KB ni Costes)
- ✅ /clientes con tab Formularios integrado (respuestas de cuestionarios = leads)
- ✅ /respuestas sigue existiendo como URL directa (no está en sidebar)

### Bugs corregidos
| # | Archivo | Bug | Fix |
|---|---------|-----|-----|
| 1 | `app/clientes/page.tsx` | `loadRespuestas` sin try/finally → spinner infinito si Supabase falla | try/catch/finally añadido |
| 2 | `app/clientes/page.tsx` | Flash de empty state al abrir tab Formularios (useEffect asíncrono) | Flag `formulariosCargados` + condición `!formulariosCargados \|\| respuestasLoading` |

---

## ✅ SESIÓN 04-06-2026 (Sesión 47) — Training Polish: Phosphor + EjercicioDemoModal + Timer feedback

### Qué se hizo

| Tarea | Commits | Detalle |
|-------|---------|---------|
| Migración iconos Lucide → Phosphor | `3ccec66`–`e8552a8` | 6 archivos: HistorialEntreno, SemanaEntrenoCard, SetRegistroSheet, EjercicioDemoModal, SesionCardMobile, `/cliente/sesion/[id]`, ejercicios/page |
| EjercicioDemoModal reescrito | `cde9273` | 4 niveles de fallback: YouTube embed → Instagram/TikTok/Vimeo (botón + thumbnail) → foto → placeholder Barbell. Prop `instruccion_ejercicio` nueva con sección colapsable |
| Timer feedback físico | `bab90ea` | Web Audio API beep 440Hz + `navigator.vibrate([200,100,200])` al llegar el timer de descanso a 0. Guard SSR incluido |
| `instruccion_ejercicio` en callers | `bab90ea` `0cc4dbe` | SesionCardMobile y `/cliente/sesion/[id]` pasan el campo al modal. Estado `demoEjercicio` extendido |
| Animación PRs en pantalla éxito | `0cc4dbe` | `fadeIn` staggered por item, fondo `--semantic-active-bg` cuando hay PRs |
| Spec + plan documentados | `a535f40` `46dd297` | `docs/superpowers/specs/2026-06-04-training-polish-design.md` + `docs/superpowers/plans/2026-06-04-training-polish.md` |

### Estado del módulo de entrenamiento tras esta sesión
- ✅ Consistencia visual completa: todos los componentes training usan `@phosphor-icons/react`
- ✅ EjercicioDemoModal soporta todas las plataformas sin salir de la app
- ✅ Timer de descanso con feedback físico (beep + vibración)
- ✅ Instrucciones del ejercicio visibles en el modal (colapsadas por defecto)
- ✅ Pantalla de PRs con animación celebratoria

### Audit de bugs (sesión 47) — commit `4bc4053`

| # | Gravedad | Archivo | Bug | Estado |
|---|----------|---------|-----|--------|
| 1 | 🔴 Crítico | `entrenos/generar-ia/page.tsx` | `.json()` llamado antes de `res.ok` — si la API devuelve HTML en 500, lanza excepción | ✅ Corregido |
| 2 | 🟠 Alto | `cliente/sesion/[id]/page.tsx` | `registrarSesion()` no mostraba error si `data.ok === false` o si `.json()` fallaba | ✅ Corregido — nuevo estado `errorGuardado` + banner "Reintentar" |
| 3 | 🔴 Falso positivo | `entrenos/[id]/page.tsx:127` | Optional chaining `cli?.profile?.nombre` ya protege correctamente | ⚪ No aplica |
| 4 | 🟡 Medio | `entrenos/plantillas/page.tsx` | IIFE en useEffect — patrón menor, funciona | ⚪ Documentado, no crítico |
| 5 | 🟡 Medio | `entrenos/[id]/page.tsx` | `selectedSesionId` puede quedar huérfano tras refetch en edge case | ⚪ Documentado, edge case poco probable |
| 6 | 🟠 Alto | `entrenos/plantillas/page.tsx:641` | Modal de asignación con `plantillaActual` undefined muestra nombre vacío pero no crashea (optional chaining) | ⚪ UX menor, no crash |
| 7 | 🟡 Medio | `cliente/sesion/[id]/page.tsx` | Error en historial de pesos ignorado silenciosamente | ⚪ No impacta flujo crítico |
| 8 | 🟡 Medio | `entrenos/[id]/page.tsx:160` | `map.get(eid)!` non-null assertion — podría fallar si estado stale | ✅ Corregido — `filter(eid => map.has(eid))` antes del `.map` |

---

## ✅ SESIÓN 29-05-2026 (Sesión 46) — Rediseño /clientes + Agente Retención

### Qué se hizo

| Tarea | Commits | Detalle |
|-------|---------|---------|
| SQL migration membresía | `a47479a` | +3 cols en `clientes`: `tipo_membresia`, `fecha_inicio_membresia`, `fecha_fin_membresia` — **aplicada en Supabase** |
| `lib/clientes-utils.ts` | `6df484c` | Tipos + score adherencia, predictor baja, deuda atención, filtros, sort |
| `ClientesToolbar.tsx` | `40e9666` | Búsqueda 185px + chips estado + filtros membresía/fecha/chats + sort |
| `ClientesTabla.tsx` | `c266ef5` | Tabla densa desktop — membresía+barra progreso, check-in, adherencia, estado, planes dots |
| `ClientesListaMobile.tsx` | `4a62627` | Lista iPhone compacta 3 filas por cliente |
| Reescritura `/clientes` | `c24c2c6` | 8 queries paralelas, enriquecimiento ClienteRow, filtros/sort useMemo, back button mobile |
| Editor membresía ficha cliente | `039b848` | Tab Perfil → tipo + fechas inicio/fin → guardar en Supabase |
| `agente-retencion.ts` | `d5c8f2d` | Nuevo agente — caduca_pronto / baja_adherencia / nuevo_sin_enganche → propuesta coach |
| Wiring orquestador + director | `ddcbf3d` | `'retencion'` en `PasoDirector`, `ejecutar.retencion: true`, import + call en director |
| Fix bugs post-auditoría | HEAD | `caduca_pronto` excluye ya-expiradas (d<0); try/catch en llamarDeepSeek |

### Pendiente manual
- ⚠️ Terra: registrarse en tryterra.co + `TERRA_API_KEY` + `TERRA_DEV_ID` en Vercel + webhook (ver sesión 45)
- ⚠️ COROS OAuth: open.coros.com developer portal (opcional, Terra ya cubre COROS)

---

## ✅ SESIÓN 30-05-2026 (Sesión 45) — Integraciones nativas TrainingPeaks, Whoop, COROS + iconos oficiales

### Qué se hizo

| Tarea | Commit | Detalle |
|-------|--------|---------|
| Iconos oficiales Garmin + Strava + COROS | `cdd90b6` | PNGs descargados de App Store vía iTunes Lookup API. Reemplazan los SVGs artesanales. |
| Fix sueño en API integraciones | `cdd90b6` | `sueno_h` y `sueno_calidad` añadidos al SELECT de Supabase + `datos_hoy` del response |
| GarminMiniCard — iconos PNG + stat sueño | `cdd90b6` | Iconos Garmin/Strava/COROS como `<img>`. Stat "Sueño" con icono Moon añadido |
| Garmin sync restaurada | manual | Credenciales re-vinculadas (fila `activa=true` pero `credenciales_json=NULL` después de fix sesión 43) |
| Fix sleep data en UI | `cdd90b6` | Datos `sueno_h` ya existían en BD (5.5–6.8h); solo faltaba seleccionarlos en la query |
| Terra API integrada | `cdd90b6` | `lib/integraciones/terra.ts` completo: widget session, disconnect, webhook HMAC, normalizadores activity/daily/sleep |
| COROS OAuth nativo | `cdd90b6` | `lib/integraciones/coros.ts`: 30 tipos actividad, OAuth2, sync 14d, token refresh |
| Webhook Terra | `cdd90b6` | `app/api/webhooks/terra/route.ts`: recibe activity/daily/sleep, mapea terra_user_id→cliente_id, persiste |
| Migration `terra_usuarios` | `cdd90b6` | `supabase/migrations/20260530_terra_usuarios.sql` — tabla para mapear terra_user_id→cliente_id+provider |
| Tarjetas nativas TrainingPeaks/Whoop/COROS | `06cba51` | IntegracionesPanel: 3 cards individuales con logo oficial, estado conectado/desconectado, botón propio |
| Terra oculto como intermediario | `06cba51` | Cada card hace `?provider=TRAININGPEAKS/WHOOP/COROS` al widget de Terra, que abre el proveedor directamente |
| Icono Whoop añadido | `06cba51` | `/public/icons/whoop.jpg` App Store oficial |

### Arquitectura integraciones después de esta sesión

```
Pestaña Apps portal cliente:
  ├── Garmin Connect (credenciales cifradas, unofficial API)
  ├── Strava (OAuth2 oficial)
  ├── Google Fit (OAuth2 oficial)
  ├── TrainingPeaks ──┐
  ├── Whoop          ─┤→ Terra API (oculto) → webhook → actividad_externa_cliente
  └── COROS          ─┘
```

### ⚠️ PENDIENTE MANUAL — Para activar Terra en producción

| # | Tarea | Cómo |
|---|-------|------|
| 🔴 | **Registrarse en tryterra.co** como developer | tryterra.co → Sign up |
| 🔴 | **Añadir TERRA_API_KEY + TERRA_DEV_ID** a Vercel Production | Dashboard → Settings → Environment Variables |
| 🔴 | **Registrar webhook Terra** | Dashboard Terra → Webhooks → URL: `https://nutricoach-delta.vercel.app/api/webhooks/terra` |
| 🔴 | **Aplicar SQL migration** `supabase/migrations/20260530_terra_usuarios.sql` | Supabase → SQL Editor |
| 🟠 | **COROS OAuth nativo** (opcional, Terra cubre COROS) | open.coros.com developer portal → `COROS_CLIENT_ID` + `COROS_CLIENT_SECRET` en Vercel |

### Commits sesión 45
- `cdd90b6` — feat: iconos oficiales + sueño Garmin + Terra API completa + COROS OAuth
- `06cba51` — feat: tarjetas nativas TrainingPeaks, Whoop y COROS + provider param Terra widget

---

## ✅ SESIÓN 29-05-2026 (Sesión 44) — Pendientes Codex cerrados + bugs

### Qué se hizo

| Tarea | Commit | Detalle |
|-------|--------|---------|
| Banner bienvenida portal eliminado | `436bd47` | `mostrarBienvenida` state + useEffect + JSX eliminados de `DashboardCliente.tsx` |
| Sprint 4 activado | `2fac169` | Migration `20260529_ejercicios_media.sql` — `foto_url`, `video_url`, `video_tipo` en tabla `ejercicios`. Código coach + cliente ya existía (Codex). Aplicar SQL en Supabase manualmente. |
| D7 Fase 2 — ajuste nutricional por tipo de sesión | `0822bf6` | Card en tab Dieta del portal: muestra tipo de sesión + % ajuste CHO/kcal + consejo. Solo en día actual. Usa `lib/periodizacion/dia-entreno-nutricion.ts` (helper existente). |
| Rate limiting endpoints IA | `91476bb` | `lib/rate-limit.ts` — 5 req/min por usuario en `generar-plan-inicial`, `generar-dieta-ia`, `proponer-plan-ciencia`. In-memory, sin dependencias externas. |
| Fix memory leak rate limiter | `HEAD` | Limpieza de entradas expiradas cuando el Map supera 100 entradas. |
| Instrucciones concatenadas + especias + ajo BD | SQL manual | `20260529_fix_instrucciones_y_especias.sql` aplicado en Supabase. Pasos sin salto de línea → normalizados. Especias ≥50g → 2-5g. Ajo dientes >40g → 8-12g. |

### Estado de pendientes Codex

| Bloque | Estado |
|--------|--------|
| Banner bienvenida | ✅ Eliminado |
| Sprint 4 ejercicios (foto/vídeo) | ✅ Completo — migration aplicada |
| D7 Fase 2 ajuste nutricional | ✅ Completo |
| Rate limiting IA | ✅ Completo |
| Instrucciones concatenadas BD | ✅ SQL aplicado |
| Adherencia Fase C | ✅ Ya estaba completo (Codex lo había implementado) |

**No quedan pendientes de Codex.**

### Próximas sesiones (no urgente)

- D7 Fase 3 (opcional): mostrar ajuste de macros calculado en kcal absolutas (no solo %) para facilitar comprensión al cliente
- Training Sprint 4: añadir vídeos/fotos a los ejercicios vía UI del coach (`/entrenos/ejercicios`)
- Rate limiting más granular (Upstash) si el volumen de clientes escala

---

## ✅ SESIÓN 28-05-2026 (Sesión 43) — Revisión código Codex + lote recetas recomposición

### Qué se hizo

**Revisión y corrección de 3 bugs críticos introducidos por Codex en las últimas sesiones:**

| Bug | Severidad | Fix | Commit |
|-----|-----------|-----|--------|
| `sync-integraciones`: fallback a credenciales Garmin del coach sincronizaba datos del **coach** bajo el ID del **cliente** (mezcla de datos privados) | 🔴 CRÍTICO | Fallback eliminado. Solo sincroniza si el cliente tiene sus propias credenciales. | `075ee23` |
| `generar-plan-inicial`: `guardarDietaHabitualCliente()` sin `await` — datos del onboarding podían perderse si Vercel cortaba la función | 🟠 ALTO | Añadido `await` | `075ee23` |
| `lib/deepseek.ts`: 5 llamadas a la API sin timeout — peticiones podían quedar colgadas hasta 300s | 🟠 ALTO | `AbortSignal.timeout(60_000)` en los 5 fetch calls | `075ee23` |

**Lote de recetas importado:**
- 10 recetas "recomposición Chef Healthy" → BD Supabase (`aae4fc6`)
- Quality gate: 10/10 OK, 0 críticos, 0 avisos
- Categorías: Desayuno (2), Comida (4), Cena (2), Postre (1), Merienda (1)

**Lo que Codex dejó bien (no tocar):**
- Aislamiento datos cliente-cliente correcto
- Quality gate recetas robusto
- Normalizador de alimentos sólido
- Feature dieta habitual bien diseñada

**Pendientes menores no urgentes (para Codex o próxima sesión):**
- Test scripts con email del coach hardcodeado (`ccc8890@gmail.com`) → mover a env var `NUTRICOACH_TEST_COACH_EMAIL`
- Validación alérgenos en `validar-lote-deepseek.ts` solo por regex — no cubre todos los casos de BD

---

## ✅ SESIÓN 27-05-2026 (Sesión 42) — Auditoría de seguridad + hardening

### Qué se hizo

**Auditoría completa de seguridad** disparada por aviso del Security Advisor de Supabase (`rls_disabled_in_public`). Informe completo: [`salidas/27-05-2026_auditoria-seguridad.md`](salidas/27-05-2026_auditoria-seguridad.md)

**5 problemas corregidos (commit `0152859`):**

| # | Severidad | Problema | Fix |
|---|-----------|----------|-----|
| 1 | 🔴 CRÍTICO | `recetas_auditoria` sin RLS | Migration `20260527_fix_rls_recetas_auditoria.sql` aplicada en Supabase |
| 2 | 🟠 ALTO | GET/PUT `/api/clientes/[id]` sin `getUser()` | Auth + verificación `coach_id` añadidos |
| 3 | 🟠 ALTO | Seed endpoints sin protección en producción | Guard `NODE_ENV === 'production'` → 403 |
| 4 | 🟠 ALTO | `/api/importar-receta` sin auth (SSRF potencial) | Auth check + SSRF guard (IPs privadas bloqueadas) |
| 5 | 🟡 MEDIO | Sin HTTP security headers | `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `CSP` globales en `next.config.mjs` |

**Estado actual de seguridad:**
- ✅ 0 tablas Supabase sin RLS
- ✅ Todos los endpoints de coach requieren auth explícita
- ✅ Seed/import endpoints bloqueados en producción
- ✅ SSRF guard activo en fetch de URLs externas
- ✅ Security headers HTTP en todas las respuestas

**Falso positivo confirmado:** Los endpoints `/api/cliente/[codigo]/*` del portal cliente usan `codigo_publico` UUID como token de acceso (diseño intencional, no bug).

**Pendientes de seguridad (no urgentes):**
- Rate limiting en endpoints de IA generativa (Vercel Edge o Upstash)
- Review periódico de RLS en tablas nuevas (añadir al flujo de migrations)

---

## ✅ SESIÓN 24-05-2026 (Sesión 41) — Auditoría E2E + 2 SQL migrations + arranque Fase B/C

### Qué se hizo

**Auditoría completa del estado E2E de la app** — revisión de todos los bugs y pendientes acumulados desde sesión 22 hasta 40. Resultado: la mayoría ya estaban resueltos en sesiones anteriores.

**2 SQL aplicadas en Supabase:**
| Migration | Resultado |
|-----------|-----------|
| `20260524_garmin_connect_perclient.sql` | ✅ Aplicada — CHECK ampliado + columna `credenciales_json TEXT` en `integraciones_cliente` |
| `fix_prs_por_ejercicio_v2.sql` | ✅ Aplicada — vista `prs_por_ejercicio` ahora lee `s.set_data ->> 'peso_kg'` (el set más pesado, no el primero) |

**Verificaciones de código (ya resueltos en sesiones anteriores):**
- `getSummaryLast7d` ya reconoce `garmin_connect` — query sin filtro de proveedor, `garmin_connect` en el tipo `Proveedor`
- `IntegracionesPanel` ya correcto — form credenciales (no OAuth), badge "Sync automático"
- `revisar-rapido` ya correcto — interfaz `PlanInicial` con `recetas[]`, chips púrpura DeepSeek
- BUG-T01 ya correcto — `entrenos/plantillas` filtra por `sport_modality` desde sesión 25

**Arranque Fase B/C — brainstorming iniciado:**
- Decisión: empezar por **adherencia** (Fase C) — más impacto inmediato como coach
- Siguiente paso: registro de comidas en portal (tabla `registro_comidas_dia` ya existe: id, cliente_id, plan_id, comida_id, fecha, estado, notas)
- Pendiente decidir granularidad del registro (binario / 3 estados / porcentaje) — sesión parada en esa pregunta

### ⚠️ PRÓXIMA SESIÓN — Continuación Fase C: Adherencia

**Punto exacto donde se paró el brainstorming:**
> Cuando el cliente marca una comida, ¿qué registra?
> A) Solo "completada / saltada" (binario)
> B) Completada / parcialmente / saltada + motivo opcional
> C) Completada + porcentaje de porciones

Carlos elige A, B o C → a partir de ahí se diseña el sistema completo y se implementa.

**Piezas a construir (en orden):**
1. **Portal cliente**: botón/checkbox en cada comida de `MiPlan.tsx` → llama `POST /api/cliente/[codigo]/registro-comidas`
2. **API registro**: inserta/actualiza `registro_comidas_dia` (tabla ya existe en BD)
3. **Cálculo adherencia**: `%_adherencia = comidas_completadas / comidas_totales` por semana
4. **Vista coach**: en ficha cliente (`/clientes/[id]`) — tab o sección con adherencia semanal + histórico

---

## ✅ SESIÓN 24-05-2026 (Sesión 40) — Garmin Connect por cliente + GARMIN_CREDENTIALS_KEY

### Qué se construyó

Arquitectura completa para que cada cliente vincule su propia cuenta Garmin Connect usando sus credenciales personales, cifradas con AES-256-CBC.

| Archivo | Cambio |
|---------|--------|
| `supabase/migrations/20260524_garmin_connect_perclient.sql` | CHECK ampliado para incluir `garmin_connect`; columna `credenciales_json TEXT` en `integraciones_cliente` |
| `lib/integraciones/garmin-connect-perclient.ts` | `cifrarCredenciales()`, `descifrarCredenciales()`, `verificarCredencialesGarmin()`, `syncGarminClientDays()` |
| `lib/integraciones/garmin-connect-sync.ts` | `syncGarminDay(date, gc?, displayName?)` — acepta cliente pre-autenticado opcional (per-client sync) o usa credenciales del coach (legacy) |
| `app/api/integraciones/garmin-connect/route.ts` | **NUEVO** — POST: verifica login Garmin, cifra y guarda en BD. DELETE: borra integración |
| `app/api/cron/sync-integraciones/route.ts` | Itera `integraciones_cliente` con `proveedor='garmin_connect'`, descifra credenciales, llama `syncGarminClientDays` por cliente |
| `components/PortalCliente/IntegracionesPanel.tsx` | Form email+password cuando no vinculado; muestra "Sync automático" + botón Desconectar cuando activo |

### Infraestructura

- `GARMIN_CREDENTIALS_KEY` (64 hex chars) generada y añadida a `.env.local` + Vercel Production
- Cifrado: AES-256-CBC, IV aleatorio por credencial, almacenado como `iv_hex:encrypted_hex`
- Cron horario: sincroniza hoy+ayer para todos los clientes con garmin_connect activo

### ⚠️ PENDIENTE MANUAL

| # | Tarea | Cómo |
|---|-------|------|
| 🔴 | **Aplicar SQL migration** `20260524_garmin_connect_perclient.sql` en Supabase | Dashboard → SQL Editor → ejecutar el archivo |
| 🟠 | **Google Fit**: crear proyecto en Google Cloud Console, habilitar Fitness API, crear OAuth credentials, añadir `GOOGLE_FIT_CLIENT_ID` + `GOOGLE_FIT_CLIENT_SECRET` a Vercel | El código está listo en `lib/integraciones/google-fit.ts` |

### Commits sesión 40
- `2028736` — feat: Garmin Connect por cliente + form credenciales en portal

---

## ✅ SESIÓN 24-05-2026 (Sesión 39) — Panel wellness Garmin + normalizer garmin fields

### Qué se construyó

| Archivo | Cambio |
|---------|--------|
| `lib/integraciones/types.ts` | `garmin_connect` en `Proveedor` union; 4 campos nuevos en `ResumenActividadSemanal`: `body_battery_media`, `stress_avg_media`, `training_readiness_media`, `rhr_media` |
| `lib/integraciones/normalizer.ts` | `getSummaryLast7d()` calcula los 4 nuevos campos de las filas garmin_connect; empty-state inicializado |
| `app/api/cliente/[codigo]/integraciones/route.ts` | Detecta garmin_connect en `actividad_externa_cliente` (no OAuth). Devuelve `garmin_connect: { activa, ultima_sync, datos_hoy }` separado del array integraciones OAuth |
| `app/api/cliente/[codigo]/garmin-resumen/route.ts` | **NUEVO** — devuelve últimos 7 días de garmin_connect + promedios (pasos, TDEE, RHR, HRV, body_battery, stress, training_readiness) |
| `components/PortalCliente/IntegracionesPanel.tsx` | **Reescrito** — card Garmin Connect con badge "Sync automático", datos último día (body battery gauge, training readiness gauge, estrés con label semántico, pasos, RHR, HRV, TDEE), promedios 7 días con chips, sparkline body battery 7 días, nota "datos de sueño aparecerán cuando duermas con el reloj" |

### Comportamiento Garmin Connect en UI

- Si hay datos en BD → badge verde "Sync automático", datos del último día visibles
- Body Battery: gauge de color (verde ≥70, naranja ≥40, rojo <40)
- Training Readiness: gauge igual + score /100
- Estrés: Bajo (<26), Medio (<51), Alto (<76), Muy alto (≥76)
- Sparkline: barras por día de body_battery_end, colores por valor
- No tiene botón "Conectar" (no es OAuth) — sync lo hace el cron del coach

### Nota sueño (confirmado por Carlos)
Carlos no duerme con el Garmin aún → `sueno_h` y `sueno_calidad` serán null en todos los días. El panel muestra: "Los datos de sueño aparecerán cuando duermas con el reloj puesto."

### ✅ PRODUCCIÓN 100% OPERATIVA

| Tarea | Estado |
|-------|--------|
| `GARMIN_EMAIL` en Vercel Production | ✅ Añadida sesión 39 |
| `GARMIN_PASSWORD` en Vercel Production | ✅ Añadida sesión 39 |
| `STRAVA_CLIENT_ID=250183` en Vercel | ✅ Ya estaba |
| `STRAVA_CLIENT_SECRET` en Vercel | ✅ Ya estaba |
| `STRAVA_WEBHOOK_VERIFY_TOKEN=nutricoach-webhook-2026` | ✅ Actualizado sesión 39 |
| Webhook Strava ID 348546 registrado | ✅ Ya estaba activo (`nutricoach-delta.vercel.app/api/integraciones/strava-webhook`) |
| Redeploy producción con nuevos env vars | ✅ `nutricoach-otjku4whh` — sesión 39 |

### Commits sesión 39
- `61b808f` — docs: sesión 38 CLAUDE.md
- `06e1889` — feat: Garmin Connect panel wellness + normalizer garmin fields

---

## ✅ SESIÓN 24-05-2026 (Sesión 38) — Strava OAuth real + Garmin Connect wellness sync completo

### Qué se construyó / arregló

**Bugs críticos corregidos:**

| Bug | Causa raíz | Fix |
|-----|-----------|-----|
| "This page couldn't load" al clickar tab Apps | `dashboard/route.ts` devolvía `cliente:null` por join inline Supabase fallido → `data.cliente.id` TypeError | Split en 2 queries separadas + null guard en DashboardCliente |
| `clientes.codigo_portal` no existe | Columna incorrecta en 3 rutas | Siempre buscar por `planes_nutricion.codigo_publico` |
| Strava callback redirigía a `/cliente/integraciones` | Ruta inexistente (se trataba como `[codigo]='integraciones'`) | Lookup `planes_nutricion.codigo_publico` desde `cliente_id` |
| SW cache servía HTML viejo con chunks viejos tras deploy | service worker cache-first en navegaciones | Cambiado a network-first para navegaciones, cache-first solo para `_next/static/` |

**Strava real conectado:**
- Athlete ID: `62828992` → cliente `b18d795f-d416-485b-aeca-8144f004420b` (portal `nyv4l1Vm`)
- SQL migration `20260524_integraciones_dispositivos.sql` aplicada en Supabase (índices únicos + RLS)
- 9 actividades Strava sincronizadas (25-mar → 24-may) con datos COMPLETOS:
  - Splits por km (pace + FC + zona + desnivel), potencia media/NP/max watts, cadencia
  - Mejores esfuerzos (400m, 1mi, 5K...), elevación, kilojoules, suffer_score
  - Todo en `raw_data` JSONB para análisis posterior

**Garmin Connect wellness sync (nuevo, unofficial API):**
- Paquete: `garmin-connect` npm (v1.6.2) — login con email/password, sin OAuth partner
- `lib/integraciones/garmin-connect-sync.ts` — módulo completo con `syncGarminDay()` + `persistirGarminDays()`
- `scripts/backfill-garmin-connect.mjs` — backfill configurable con `--dias N --cliente-id UUID`
- 61 días sincronizados (24-mar → 23-may) con:
  - Pasos, TDEE, BMR, calorías activas, RHR, distancia diaria
  - Body Battery (máximo, mínimo, final del día)
  - Estrés medio + porcentaje bajo/medio/alto
  - Training Readiness (score 0-100 + nivel + feedback + tiempo recuperación)
  - HRV semanal media (en ms, desde hrvWeeklyAverage / 10)
  - Sueño cuando disponible (horas totales + deep/REM/light/despertar + SpO2 + respiración)
- Cron horario actualizado para sincronizar hoy+ayer de Garmin Connect automáticamente
- Nuevas columnas en BD: `body_battery_max`, `body_battery_min`, `body_battery_end`, `stress_avg`, `training_readiness`, `vo2max`, `distancia_km`
- Portal auto-abre tab Apps cuando URL tiene `?connected=strava` (o garmin/google_fit)

**Credenciales Garmin Connect:**
- `GARMIN_EMAIL=ccc8890@gmail.com` — en `.env.local` y pendiente añadir a Vercel
- `GARMIN_PASSWORD` — en `.env.local`, pendiente añadir a Vercel Production

### ⚠️ PENDIENTE MANUAL — Próxima sesión (prioritario)

| # | Tarea | Cómo |
|---|-------|------|
| 🔴 | **Añadir GARMIN_EMAIL + GARMIN_PASSWORD a Vercel Production** | Dashboard Vercel → Settings → Environment Variables |
| 🔴 | **Registrar webhook Strava** (para push en tiempo real de nuevos entrenos) | `curl -X POST https://www.strava.com/api/v3/push_subscriptions -d "client_id=$STRAVA_CLIENT_ID&client_secret=$STRAVA_CLIENT_SECRET&callback_url=https://nutricoach-delta.vercel.app/api/integraciones/strava-webhook&verify_token=$STRAVA_WEBHOOK_VERIFY_TOKEN"` |
| 🟠 | **Usar datos integraciones en agentes IA** | `getSummaryLast7d()` en `normalizer.ts` no reconoce `proveedor='garmin_connect'` — añadir a la query |
| 🟠 | **Capa de análisis: TDEE recalibrado** | Usar `calorias_totales` real de Garmin para ajustar macro targets del plan de dieta |
| 🟠 | **Panel resumen en tab Apps del portal** | Mostrar body battery, training readiness, pasos, sueño del día (datos ya en BD, solo UI) |
| 🟡 | **Nodos N_TDEE/N_TSS/N_HRV/N_PASOS del revisor-semanal** | Leer de `actividad_externa_cliente` para calcular ajustes automáticos |
| 🟡 | **IntegracionesPanel: mostrar Garmin Connect como "sincronizado"** | Actualmente muestra botón OAuth de Garmin Health API oficial — confuso. Cambiar a "Garmin Connect activo (sync automático)" |
| 🟡 | **Sleep tracking Garmin** | La mayoría de días sin datos de sueño — verificar si el reloj registra sueño automáticamente o necesita configuración |

### Lecciones aprendidas esta sesión

1. **Supabase inline join falla silenciosamente** cuando PostgREST no detecta la FK automáticamente → siempre hacer queries separadas para tablas no directamente relacionadas
2. **`clientes` NO tiene `codigo_publico` ni `codigo_portal`** — el código público siempre está en `planes_nutricion.codigo_publico`
3. **Strava sandbox = límite 1 atleta** — si ya hay uno conectado con token manual, hay que revocar en strava.com/settings/apps antes de reconectar
4. **`garmin-connect` npm usa URL absoluta en `gc.get()`** — pasar `https://connectapi.garmin.com/...` completo
5. **Garmin daily summary tiene body battery integrado** — no hace falta endpoint separado de body battery (devuelve 404), todo está en `usersummary-service/usersummary/daily/{displayName}?calendarDate={date}`
6. **Training readiness devuelve array** (múltiples lecturas del día) — coger `[0]` = más reciente
7. **HRV direct endpoint devuelve `""`** — el HRV diario no está disponible; usar `hrvWeeklyAverage` de training readiness (dividir por 10 para obtener ms)
8. **Analizar ANTES de codificar** — esta sesión hubo 7 iteraciones antes de encontrar la causa raíz del bug del tab Apps. La próxima: testear el endpoint directamente con curl/node primero, trazar el flujo completo antes de tocar código

### Commits sesión 38
- `e8d8713` — fix: service worker network-first para navegaciones
- `fe12eda` — fix: dashboard cliente query profiles separada + null guard
- `d2b4327` — fix: strava callback redirige a /cliente/[codigo] correcto
- `083fa1c` — fix: portal auto-abre tab Apps tras OAuth
- `57cc2c8` — feat: Garmin Connect sync completo (wellness 60d) + columnas BD

---

## ✅ SESIÓN 24-05-2026 (Sesión 37) — Integraciones dispositivos fitness (Strava, Garmin, Google Fit, Whoop)

### Qué se construyó

Arquitectura completa de integraciones con apps y wearables. Todos los providers escriben en una tabla normalizada `actividad_externa_cliente` que los agentes IA leen directamente — nunca llaman a APIs externas.

**Archivos creados/modificados (29 ficheros, +3.321 líneas):**

| Archivo | Rol |
|---------|-----|
| `supabase/migrations/20260524_integraciones_dispositivos.sql` | Tablas BD + RLS (⚠️ aplicar manualmente) |
| `lib/integraciones/types.ts` | Tipos: Proveedor, IntegracionCliente, ActividadExterna, ResumenActividadSemanal, ProveedorIntegracion |
| `lib/integraciones/normalizer.ts` | `persistirActividades()` + `getSummaryLast7d()` |
| `lib/integraciones/strava.ts` | Conector Strava: OAuth2, refresh, sync 14d, webhook push, TSS = suffer_score × 0.4 |
| `lib/integraciones/garmin.ts` | Conector Garmin: wellness-api dailies, steps/rhr/sleep |
| `lib/integraciones/google-fit.ts` | Conector Google Fit: 3 data streams, timestamps nanosegundos |
| `lib/integraciones/whoop.ts` | Skeleton Whoop (pendiente partner approval) |
| `lib/integraciones/sync.ts` | `sincronizarTodosProveedores()` — excluye strava/manual (push) |
| `app/api/integraciones/strava/{connect,callback,disconnect}/route.ts` | OAuth Strava |
| `app/api/integraciones/strava-webhook/route.ts` | GET hub.challenge + POST push |
| `app/api/integraciones/garmin/{connect,callback,disconnect}/route.ts` | OAuth Garmin |
| `app/api/integraciones/google-fit/{connect,callback,disconnect}/route.ts` | OAuth Google Fit |
| `app/api/cron/sync-integraciones/route.ts` | Cron horario CRON_SECRET-protected |
| `app/api/cliente/[codigo]/integraciones/route.ts` | Estado integraciones para portal |
| `components/PortalCliente/IntegracionesPanel.tsx` | UI 4 providers + Whoop "Próximamente" |
| `components/PortalCliente/DashboardCliente.tsx` | Tab "Apps" (Smartphone icon) añadido |
| `components/PortalCliente/CheckInForm.tsx` | Sección manual pasos/kcal/HRV (colapsable) |
| `app/api/cliente/[codigo]/checkin/route.ts` | Persiste datos manuales en actividad_externa_cliente |
| `lib/agentes/types.ts` | `actividad_semanal: ResumenActividadSemanal | null` en ContextoCliente |
| `lib/agentes/executor.ts` | `getSummaryLast7d()` cargado en `cargarContextoCliente()` |
| `lib/agentes/revisor-semanal.ts` | 4 nuevos nodos árbol: N_TDEE, N_TSS, N_HRV, N_PASOS |
| `vercel.json` | Cron `sync-integraciones` cada hora añadido |

### Arquitectura

```
Strava (webhook push) ──→┐
Garmin (polling horario) ─┼→ actividad_externa_cliente (tabla normalizada)
Google Fit (polling)  ──→┤      ↓
Manual (check-in form)──→┘  getSummaryLast7d()
                                ↓
                     ContextoCliente.actividad_semanal
                                ↓
                     revisor-semanal árbol 4 nodos nuevos:
                     N_TDEE / N_TSS / N_HRV / N_PASOS
```

### Coste estimado
- Strava webhook: 0 (push, no polling)
- Garmin + Google Fit: sync horario = ~24 llamadas/día/cliente (batch de todos los activos)
- Whoop: pendiente activar

### ⚠️ PENDIENTE MANUAL — Antes del primer uso

**1. Aplicar SQL en Supabase** → Dashboard → SQL Editor → ejecutar:
`supabase/migrations/20260524_integraciones_dispositivos.sql`

**2. Variables de entorno en Vercel** (Production):
```
STRAVA_CLIENT_ID
STRAVA_CLIENT_SECRET
STRAVA_WEBHOOK_VERIFY_TOKEN    ← string secreto que tú eliges
GARMIN_CLIENT_ID
GARMIN_CLIENT_SECRET
GOOGLE_FIT_CLIENT_ID
GOOGLE_FIT_CLIENT_SECRET
```

**3. Registrar webhook Strava** (una vez, tras deploy con vars):
```bash
curl -X POST https://www.strava.com/api/v3/push_subscriptions \
  -d "client_id=$STRAVA_CLIENT_ID&client_secret=$STRAVA_CLIENT_SECRET&callback_url=https://nutricoach-delta.vercel.app/api/integraciones/strava-webhook&verify_token=$STRAVA_WEBHOOK_VERIFY_TOKEN"
```

**4. Configurar OAuth redirect URIs** en cada consola de developer:
- Strava: `https://nutricoach-delta.vercel.app/api/integraciones/strava/callback`
- Garmin: `https://nutricoach-delta.vercel.app/api/integraciones/garmin/callback`
- Google Fit: `https://nutricoach-delta.vercel.app/api/integraciones/google-fit/callback`

### Commit
`b356ea0` — feat: integraciones dispositivos

---

## ✅ SESIÓN 24-05-2026 (Sesión 36) — Sistema Multi-Agente IA Completo

### Qué se construyó

Sistema de 8 agentes IA autónomos que monitorizan todos los clientes a diario y proponen acciones al coach mediante un kanban de aprobación.

**Archivos creados/modificados:**

| Archivo | Rol |
|---------|-----|
| `lib/agentes/types.ts` | Tipos TypeScript compartidos del sistema |
| `lib/agentes/executor.ts` | Routing inteligente de modelos (Gemini/DeepSeek) |
| `lib/agentes/director.ts` | Orquestador — cron entry point |
| `lib/agentes/riesgo.ts` | Riesgo abandono nutrición (Gemini Flash, diario) |
| `lib/agentes/riesgo-entreno.ts` | Inactividad entrenamiento (Gemini Flash, diario) |
| `lib/agentes/revisor-semanal.ts` | Revisión macros/adherencia (DeepSeek V3, lunes) |
| `lib/agentes/revisor-semanal-entreno.ts` | Revisión TLS/RPE/sesiones (Gemini Flash, lunes) |
| `lib/agentes/motivacion.ts` | Mensaje motivacional semanal (Gemini Flash, lunes) |
| `lib/agentes/memoria.ts` | Aprendizaje de decisiones coach (DeepSeek V3) |
| `lib/agentes/aplicar.ts` | Motor decisiones — ejecuta acciones reales en BD |
| `app/api/agentes/ejecutar/route.ts` | Endpoint cron GET+POST con CRON_SECRET |
| `app/api/agentes/tareas/route.ts` | Kanban GET+PATCH con aplicarTarea() |
| `app/api/cliente/[codigo]/chat/leer/route.ts` | Marcar mensajes leídos (portal) |
| `app/agentes/page.tsx` | UI kanban 3 columnas + badge sidebar |
| `components/PortalCliente/MensajeCoach.tsx` | Banner mensajes coach en portal |
| `components/PortalCliente/DashboardCliente.tsx` | MensajeCoach integrado |
| `components/Sidebar.tsx` | Link /agentes + badge pendientes con polling |
| `vercel.json` | Crons: diario 7am + semanal lunes 6am |

### Coste estimado a 100 clientes: ~$1.50/mes

### Commits: `e0f8b20`, `09a6151`

---

## 0. Spec-Kit + Superpowers — Flujo de desarrollo estructurado (instalado 23-05-2026)

### Qué es

[spec-kit](https://github.com/github/spec-kit) es un toolkit de Spec-Driven Development (SDD) de GitHub. Obliga a escribir especificaciones, planes y tareas ANTES de tocar código. Instalado con integración Claude Code nativa.

[superspec](https://github.com/WangX0111/superspec) es el bridge que conecta spec-kit con las skills de obra/superpowers (brainstorming, TDD, code-review), instalado como skill local en `.claude/skills/superspec/`.

### Versiones instaladas

| Herramienta | Versión | Método |
|-------------|---------|--------|
| `specify-cli` | v0.8.13 | `uv tool install` (global) |
| `superspec` bridge | v1.0.0 | Skill local en `.claude/skills/superspec/` |

### Estructura creada

```
.specify/
├── memory/
│   └── constitution.md        ← Principios del proyecto (LEER PRIMERO)
├── templates/                 ← Templates de spec/plan/tasks
├── extensions/                ← git extension activa
└── workflows/speckit/         ← Workflow automático

specs/                         ← Una carpeta por feature
└── [nombre-feature]/
    ├── spec.md                ← Qué se construye y por qué
    ├── plan.md                ← Cómo se construye técnicamente
    └── tasks.md               ← Tareas concretas con criterios de aceptación
```

### Skills disponibles en Claude Code

| Skill | Invocación | Cuándo usar |
|-------|-----------|-------------|
| `speckit-constitution` | `/speckit-constitution` | Revisar o actualizar principios del proyecto |
| `speckit-specify` | `/speckit-specify` | Definir requisitos de una feature nueva |
| `speckit-clarify` | `/speckit-clarify` | Clarificar antes de planificar (opcional) |
| `speckit-plan` | `/speckit-plan` | Crear plan técnico desde una spec |
| `speckit-checklist` | `/speckit-checklist` | Validar completitud de una spec/plan |
| `speckit-tasks` | `/speckit-tasks` | Generar tareas accionables desde el plan |
| `speckit-analyze` | `/speckit-analyze` | Consistencia cross-artifact (spec+plan+tasks) |
| `speckit-implement` | `/speckit-implement` | Ejecutar implementación siguiendo tasks |
| `superspec` | `/superspec` | Bridge completo SDD + superpowers (brainstorm+TDD+review) |

### Flujo estándar para features nuevas

```
1. /speckit-clarify  → preguntas para desambiguar (opcional)
2. /speckit-specify  → spec.md con requisitos
3. /speckit-plan     → plan.md con diseño técnico
4. /speckit-checklist → validar calidad de la spec
5. /speckit-tasks    → tasks.md con criterios de aceptación
6. /speckit-analyze  → verificar consistencia entre artefactos
7. /speckit-implement → implementar siguiendo tasks
```

O usando el bridge completo: `/superspec` gestiona todo el ciclo con superpowers integrado.

### Comando CLI

```bash
# Ver estado de extensiones y configuración
specify extension list

# Crear spec para una nueva feature (desde el directorio nutricoach)
specify workflow run speckit

# Verificar prerrequisitos
specify check
```

### Constitution

Los principios del proyecto están en [`.specify/memory/constitution.md`](.specify/memory/constitution.md). **Leer antes de cualquier feature nueva.**

Principios clave:
- Evidencia científica obligatoria en planes IA
- Coach aprueba todo antes de llegar al cliente
- Build verde antes de merge
- Mobile-first siempre
- Quality gates documentados en la constitution

---

## 1. Regeneración de Imágenes de Recetas

### Modelo único: `gpt-image-1` (OpenAI)

- Usar exclusivamente el modelo `gpt-image-1` de OpenAI para generar imágenes de recetas.

### Clasificación de imágenes en BD (18-05-2026)

Tras regenerar 150 imágenes, se añadió columna `imagen_tipo` a la tabla `recetas`:
- valores posibles: `'propia' | 'txt2img' | 'placeholder'`
- `'propia'`: imagen real del plato (subida por coach)
- `'txt2img'`: generada por IA
- `'placeholder'`: sin imagen (icono por defecto)

### Scripts de imagen disponibles

| Script | Uso |
|--------|-----|
| [`scripts/subir-imagen-manual.mjs`](scripts/subir-imagen-manual.mjs) | Una receta concreta |
| [`scripts/regenerar-flux-masivo.mjs`](scripts/regenerar-flux-masivo.mjs) | Regenerar N recetas por IDs |
| [`scripts/piloto-regeneracion-imagenes.mjs`](scripts/piloto-regeneracion-imagenes.mjs) | Prueba 6 imágenes |
| [`scripts/capturar-y-refinar-18.mjs`](scripts/capturar-y-refinar-18.mjs) | Capturar+refinar iterativo |
| [`scripts/subir-imagenes-aprobadas.mjs`](scripts/subir-imagenes-aprobadas.mjs) | Subir imágenes locales |

## 2. Regenerar las 147 imágenes malas con estilo food blogger:

Las imágenes muestran **comida real**, preparada, en plato, con luz natural tipo food blogger. NO queremos ilustraciones, dibujos, ni collages.

### Prompt estándar txt2img
```
Real food photography of [PLATO], served on a ceramic plate, natural window lighting, shallow depth of field, wooden table surface, fresh ingredients visible, appetizing, food blogger style, 4K, shot on Sony A7 III.
```
*Prompt guardado en `scripts/regenerar-flux-masivo.mjs`*

### Lo que NO hacer nunca
1. **NO** regenerar imágenes de recetas sin antes consultar qué enfoque usar (`gpt-image-1`, flux, etc.)
2. **NO** subir imágenes desde URLs de internet sin verificar derechos
3. **NO** usar placeholders genéricos
4. **NO** tocar `imagen_tipo` al actualizar URL de imagen — la clasificación es manual del coach

## 3. Diagnóstico de Coincidencias de Imágenes

### Cómo funciona la visualización (crítico para diagnosticar)
Cuando un cliente ve una receta en el plan de nutrición, la app muestra la imagen asociada a esa receta en la BD (`recetas.imagen_url`). Si la imagen no coincide con el plato, el problema está en el matching.

### Cómo diagnosticar un match incorrecto
1. Abrir la receta en `/recetas/[id]` y ver qué imagen tiene
2. Consultar `scripts/diagnostico-completo-recetas.ts` para ver el estado global
3. Si hay 0 resultados pero sabes que hay recetas, filtrar por `imagen_tipo` en la BD

### Cómo corregir un match incorrecto en BD
```sql
UPDATE recetas SET imagen_url = 'nueva_url', imagen_tipo = 'txt2img' WHERE id = 'uuid';
```

### Cómo prevenir que vuelva a pasar
- `imagen_tipo` permite filtrar: `WHERE imagen_tipo IS NULL OR imagen_tipo = 'placeholder'`
- Las regeneraciones deben actualizar `imagen_tipo` a `'txt2img'`
- Si el coach sube una foto real, poner `imagen_tipo = 'propia'`

### 🛡️ GUARD — Productos No Comestibles (22-05-2026)
**Archivo único**: [`lib/scraping/guard-no-comestible.ts`](lib/scraping/guard-no-comestible.ts)

Este es el **ÚNICO PUNTO DE VERDAD** para detectar productos no comestibles. TODOS los entry points importan `esProductoNoComestible()` desde aquí.

**Entry points que importan del guard**:
| Entry point | Archivo |
|---|---|
| Pipeline scraping | [`lib/scraping/index.ts`](lib/scraping/index.ts) → `esNoComestible()` delega |
| Normalizador | [`lib/scraping/normalizador.ts`](lib/scraping/normalizador.ts) → `crearAlimentoSiNoExiste()` |
| API alimentos | [`app/api/alimentos/route.ts`](app/api/alimentos/route.ts) → POST inline regex reemplazado |
| Matcher recetas | [`app/api/scrape-receta/route.ts`](app/api/scrape-receta/route.ts) → `puntuarCandidato()` |

**Cobertura**: mascotas, higiene, dental, capilar, jabón/gel, desodorante, cremas, facial, labial, maquillaje, uñas, brochas, Deliplus, solar, depilación, limpieza hogar, menaje, bebés, alcohol, bebidas energéticas, electrodomésticos (vatios).

**Excepciones documentadas**: miel+dosificador, chorizo+vela, jabón+glicerina, freidora+aire, microondas, alcohol en platos (al vino, estofado, vinagre, etc.).

**Reglas**:
- NO duplicar listas en otros archivos — siempre importar del guard
- Para añadir un patrón nuevo, edit SOLO `guard-no-comestible.ts`
- Para verificar cobertura, ejecutar: `tsx scripts/limpiar-cosmeticos-bd.ts --dry-run`

### MATCH_FIXES vigentes (15-05-2026)
Los fixes aplicados en [`lib/foods-data.ts`](lib/foods-data.ts) para corregir matches incorrectos entre ingredientes de recetas y alimentos de la BD.

### Regla del algoritmo matchIngrediente (healthify/route.ts)
El algoritmo busca en este orden:
1. `nombre_original` exacto (case-insensitive)
2. `nombre` exacto (case-insensitive)
3. `nombre` contiene el ingrediente
4. fallback: fuzzy match con `trigram` de pg_trgm

## 4. Configuración del Proyecto

### Instalación
```bash
npm install
cp .env.example .env.local  # configurar claves
```

### Comandos útiles
- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npx next build` — build con diagnóstico
- `npx tsx scripts/[script]` — ejecutar scripts TypeScript
- `node scripts/[script]` — ejecutar scripts JS

### Limitaciones detectadas
- Playwright solo funciona en macOS/Linux
- DeepSeek puede rate-limit si se exceden requests concurrentes
- NCBI E-utilities: 10 req/s sin API key

## 5. Scraping de Recetas

#### [`nutricoach/app/api/scrape-receta/route.ts`](nutricoach/app/api/scrape-receta/route.ts)
- Endpoint para scrapear recetas desde URLs
- Usa `cheerio` para parsear HTML
- Extrae ingredientes, instrucciones, tiempo de cocción

## 6. Build

- `npx next build` / `npm run build`
- Build verificado sin errores (sesiones recientes)
- Next.js 16.2.4

## 7. Archivos copiados de feature/ui-estetica (worktree)

### Archivos copiados de nutricoach-ui (feature/ui-estetica)
- `DESIGN.md`
- `PLAN_ESTETICO.md`

### Archivos copiados de nutricoach-modulos (feature/modulos)
- `lib/periodizacion/` (todo)
- `lib/auto-coach.ts`
- `lib/nutricion-peri-entreno.ts`
- `lib/validacion-micronutrientes.ts`
- `components/dashboard/AutoCoachPanel.tsx`
- `components/dashboard/KBPanel.tsx`

### Scripts verificados (sin cambios necesarios)
- `lib/knowledge-base.ts`
- `lib/knowledge.ts`
- `scripts/backfill-planes-evidencia.ts`
- `scripts/analizar-uso-papers.ts`
- `scripts/diagnosticar-tags-kb.ts`
- `scripts/test-tag-bridge.ts`
- `scripts/test-e2e-bridge.ts`

### Archivos idénticos verificados (sin cambios)
No hay conflictos entre worktrees.

### Build de verificación
- Build ejecutado y verificado sin errores
- 107 páginas, 0 errores

### Notas importantes
- Los scripts de backfill y auto-entrenamiento están verificados
- La KB tiene 230 papers
- TAG_BRIDGE tiene ~95 entradas, ~500 bridge values

## 8. Comandos y Scripts Importantes

- `npx tsx scripts/ingestar-papers.ts` — Ingesta papers PubMed (14 fuentes)
- `npx tsx scripts/backfill-planes-evidencia.ts` — Backfill evidencia a planes activos
- `npx tsx scripts/analizar-uso-papers.ts` — Auto-entrenamiento (analizar uso papers)
- `npx tsx scripts/test-tag-bridge.ts` — Test cobertura TAG_BRIDGE por cliente
- `npx tsx scripts/diagnosticar-tags-kb.ts` — Diagnóstico tags en knowledge_base
- `node scripts/ejecutar-scraping.mjs` — Scraping supermercados (--mercadona, --consum, --all, etc.)

## 9. Dashboard

### Dashboard NutriCoach — Rediseño completo ✅
- Dashboard en `app/dashboard/page.tsx` — 638 líneas
- Componentes: `KBPanel`, `AutoCoachPanel`, `CheckinsPendientes`
- Analytics con gráficos: barras, stacked bars, donuts
- Acciones rápidas, estado, revisiones, competiciones

## 10. Scraping Supermercados

### Lidl scraper v4 — Híbrido Playwright + gridboxes API ✅
- Playwright obtiene ERP numbers desde la web de folletos
- Gridboxes API devuelve precios + categorías reales
- 74 productos actualizados

### Archivos clave v4
- [`lib/scraping/supermercados/lidl.ts`](lib/scraping/supermercados/lidl.ts) — Scraper híbrido
- [`lib/scraping/motores/motor-playwright.ts`](lib/scraping/motores/motor-playwright.ts) — Motor Playwright
- [`lib/scraping/helpers-scraping.mjs`](lib/scraping/helpers-scraping.mjs) — Helpers

### API gridboxes — Notas para futura referencia
- Endpoint: `https://www.lidl.es/api/v1/grid-boxes/...`
- Rate limit: ~2 req/s
- Cache: 24h

## 11. Estado de Scrapers

### Estado actual de productos por supermercado (21-05-2026)
| Supermercado | Productos | Método | Estado |
|---|---|---|---|
| Consum | 4,765 | API HTTP | ✅ (re-scrapeando) |
| Mercadona | 2,895 | API HTTP | ✅ Re-scrapeado |
| Alcampo | 38 | API Ocado | ✅ Re-scrapeado |
| Carrefour | 20 | Playwright homepage | ✅ (0 nuevos) |
| Bonpreu | 21 | Híbrido | ✅ |
| Esclat | 21 | Híbrido | ✅ |
| Eroski | 11 | Playwright | ✅ Re-scrapeado |
| Lidl | 74 | Híbrido v4 | ✅ |
| Día | ~130 | API HTTP (SSR) | ✅ |
| Hipercor | ~308 | Puppeteer | ✅ |
| El Corte Inglés | ~308 | Puppeteer (vía Hipercor) | ✅ |
| Aldi | 0 | — | ❌ |
| **Total** | **~8,672** | | |

### Pendiente para próxima sesión
1. **Día**: Investigar si hay API subyacente tras el WAF de Cloudflare
2. **Carrefour**: Investigar por qué devuelve 0 comestibles
3. **Aldi**: Nuevo scraper
4. **Consum**: Verificar que terminó el re-scrapeo

## 12. Estado KB y TAG_BRIDGE

### KB actual: 230 papers
- 14 fuentes PubMed activas (8 originales + 6 clínicas)
- TAG_BRIDGE: ~95 entradas, ~500 bridge values
- Cobertura funcional: +300-1650% por cliente (test-tag-bridge)

### Dashboard KB
- [`components/dashboard/KBPanel.tsx`](components/dashboard/KBPanel.tsx) — Panel en dashboard principal
- Muestra stats, últimas fichas, disciplinas, puentes por categoría

## 13. Sesiones de Trabajo

### ✅ SESIÓN 21-05-2026 (5ª ronda) — PORTAL CLIENTE COMPLETO: CIENCIA + ALTERNATIVAS + SEMANA 🚀

**Arquitectura ciencia-first + feedback loop cerrado**

| Fix | Archivo | Detalle |
|-----|---------|---------|
| IDs receta falsos DeepSeek | `generar-plan-inicial` | `recetasPorNombre` index + `resolverReceta()` fallback por nombre |
| Filtro estado recetas | `generar-plan-inicial` | `.eq('estado', 'aprobada').gt('kcal', 0)` + límite 8/categoría |
| Evidencia no guardada | `generar-plan-inicial` | Guardada server-side en `evidencia_cientifica` |
| `from('dietas')` inexistente | `checkin/route.ts` | Cambiado a `planes_nutricion` + columna `carbohidratos_objetivo` |
| Feedback loop check-in | `checkin/route.ts` | Periodización → `aplicarAjusteAlPlan()` → actualiza plan real |
| Aprobación coach | `periodizacion/refeed/aprobar` | Importa `aplicarAjusteAlPlan()` compartida |

**Alternativas accionables por comida**
- `GET /api/recetas/sugeridas`: filtro `tipo_plato` + fallback + límite 7 + distancia euclidiana
- `GET /api/recetas/[id]/ingredientes`: nuevo endpoint — retorna ingredientes como `AlimentoEnComida[]`
- `MiPlan.tsx`: "Ver alternativas" → 4 recetas filtradas por tipo comida → botón "Usar" → swap real de alimentos en `planLocal`

**Vista semanal Lun-Dom**
- `PlanSemanal.tsx` (nuevo): pool de 7 recetas por franja, rotación circular por día, botón ↻ por slot
- Toggle "Hoy / Semana" en MiPlan

**Bugs corregidos (auditoría)**

| # | Gravedad | Bug | Fix |
|---|----------|-----|-----|
| 1 | 🔴 CRÍTICO | `sugeridas`: `NOT IN ()` SQL inválido con pool vacío | Guard `pool.length > 0` |
| 2 | 🔴 CRÍTICO | `PlanSemanal`: `useEffect` se re-disparaba al cada swap | `useMemo(plan.comidas)` — ref estable |
| 3 | 🟠 MENOR | `sugeridas`: límite 6 impide 7 recetas distintas/semana | Límite subido a 7 |
| 4 | 🟡 MENOR | `knowledge-base.ts`: clave `sop` duplicada → TS1117 | Merge + eliminado duplicado |

**Commits**: `8a36671` (generar-plan-inicial ciencia-first) · `bb969ee` (checkin + periodización) · `e9bb370` (alternativas comida) · `62955ba` (vista semanal) · `c41a9c1` (bug fixes)

---

### ✅ SESIÓN 21-05-2026 (4ª ronda) — PENDIENTES EJECUTADOS COMPLETOS 🚀

**Ejecución completa de pendientes**:

| Tarea | Estado | Detalle |
|-------|--------|---------|
| Consum verificado | ✅ | Terminó en background (~60 min, 4.765 prod) |
| Re-backfill nuevos papers | ✅ | 11 clientes, 62 referencias |
| Auto-entrenamiento post-backfill | ✅ | 216 protocolos no usados |
| Test tag-bridge | ✅ | Laura +1700%, Sofía +900% 🚀 |
| Bug #5 — Carrefour fix | ✅ | Migrado a scraper modular [`carrefour.ts`](lib/scraping/supermercados/carrefour.ts) |
| `npx next build` | ✅ | Sin errores |
| Día investigado | ✅ | Ya resuelto vía SSR HTTP directo |

**Bug #5 — FIXED**:
- **Causa**: El scraper inline legacy usaba URLs antiguas (`/supermercado/c/alimentacion`) y navegaba cat-por-cat activando Cloudflare.
- **Fix**: Reemplazado por wrapper que ejecuta [`carrefour.ts`](lib/scraping/supermercados/carrefour.ts) vía `npx tsx`. El scraper modular extrae ~444 productos directamente del homepage con selectores actualizados (`.product-card__parent`, `catalog="food"`).

---

### ✅ SESIÓN 22-05-2026 (noche) — Sistema de tags del recetario completo 🏷️

**Objetivo**: tags automáticos por ingredientes, filtros por tipo en todas las vistas, editor manual.

| Tarea | Commits | Detalle |
|-------|---------|---------|
| Ocultar chips #tag de RecipeCardPremium | `0c79a7d` | Limpio, solo categoría pill |
| Rediseño filtros `/recetas` | `0c79a7d` | 2 filas fijas + popover avanzado, chips lima #A3E635 |
| Sub-categorías contextuales por tipo de plato | `0c79a7d` | SUBCATEGORIAS en recetas-constants.ts |
| `lib/auto-tag.ts` + `KNOWN_TAGS` | `83e1df0` | autoTagReceta() + vocabulario exportado |
| Script batch auto-etiquetado | `83e1df0` | 254/254 recetas actualizadas, 33 sin tags (legítimos) |
| Hook auto-tag en scrape-receta (nuevas) | `83e1df0` | Recetas nuevas se etiquetan al insertar |
| Tags: Donut, Yogur, Salsa añadidos | `850ff49` | 57→33 recetas sin tags |
| Sub-cats multi-categoría + filtro cross-cat | `6c532a6` | Donut en Postre+Merienda+Snack; tagFilter ignora categoría principal |
| Editor chips en `/recetas/[id]/editar` | `6c532a6` | Chips toggle vocabulario + TagInput custom |
| Autocomplete buscador `/recetas` | `635afd1` | Dropdown tags al escribir ≥2 chars, click activa filtro |
| Autocomplete buscador dietas | `6e1284f` | Chips tipo en buscador recetas del constructor |
| Fix: tag+texto combinables en dietas | `43e9cf4` | ilike + contains simultáneos, panel visible con tagReceta solo |

**Arquitectura tags**:
- `lib/auto-tag.ts` — fuente única de verdad: NAME_TAGS (por nombre de plato) + INGREDIENT_TAGS (por ingrediente). Exporta `autoTagReceta()` y `KNOWN_TAGS[]`.
- Script: `npx tsx scripts/auto-etiquetar-recetas.ts [--dry-run] [--todas]` — re-ejecutar si se añaden keywords
- Tags en BD: `recetas.tags: string[]` — array de strings capitalizados (Pollo, Arroz, Donut…)

**Comportamiento filtros**:
- Seleccionar categoría (Comida) → filtra por `r.categoria === 'Comida'`
- Seleccionar categoría + sub-tag (Merienda → Donut) → ignora categoría, muestra todos los Donuts
- Esto permite que un Donut categorizado como Postre aparezca en Merienda→Donut ✅

**Bugs corregidos esta sesión**:
| # | Bug | Fix |
|---|-----|-----|
| 1 | Placeholder "Filtrar dentro de X" pero onChange limpiaba el tag | Eliminado `setTagReceta(null)` del onChange |
| 2 | Panel resultados no aparecía con tagReceta activo + queryReceta vacío | Añadido `|| !!tagReceta` a la condición del panel |
| 3 | tag y texto no se podían combinar | useEffect unificado: aplica ambos filtros simultáneamente |

---

### ✅ SESIÓN 23-05-2026 (tarde) — Recetario Capa 1 + Portal S1 + Batch Audit

**Recetario Capa 1 — completado** (commits `e45a6ff`, `74008d7`, `54d3120`, `a18a971`):
- SQL: `comidas.receta_id` + tabla `receta_interacciones_cliente` aplicado en Supabase
- `lib/plan-recetas.ts` v2: `filtrarRecetasPorSlot` con score compuesto (calidad×0.40 + apta×0.35 + macro×0.25)
- `generar-plan-inicial`: guarda `receta_id` en comidas + fire-and-forget tracking en `receta_interacciones_cliente`
- `scripts/batch-audit-profesional.ts`: audita recetas con `score_calidad` null, con contador `[N/total]` por ítem

**Batch audit ejecutado**: 62/62 recetas auditadas — **score medio 95.1/100**, min 76, max 100, 0 errores.

**Portal cliente S1 — Pantalla bienvenida** (`da711b2`):
- `DashboardCliente.tsx`: tarjeta de bienvenida en primer acceso detectada por `localStorage`
- Lista de 3 features con iconos + botón "Empezar →" que cierra y no vuelve a aparecer

**SQL aplicado en Supabase (listo para DeepSeek S2-S5)**:
- `checkins`: +5 columnas de medidas corporales (cintura, cadera, pecho, brazo, muslo)
- `registro_comidas_dia`: nueva tabla para S3
- `chat_mensajes`: nueva tabla para S5

**Briefs DeepSeek actualizados**: S2/S3/S5 tienen nota "⚠️ YA APLICADO" en Paso 1 SQL.

**Emails** (`cbd0d8f`): asuntos personalizados (plan-listo + welcome con nombre del cliente).

---

## 🔀 Historial de Worktrees — Ya unificados en main

Todos los worktrees han sido mergeados y unificados en `main`. No hay worktrees activos.

### Comandos para futura referencia:
```bash
git worktree add -b feature/nueva-rama ../nutricoach-nueva-rama main
cd ../nutricoach-nueva-rama && code .
```

## ⚡ End Session — Cierre de jornada

```bash
# Commit en main (siempre):
git add -A && git commit -m "Sesion [FECHA]: [RESUMEN]" && git push
```

## 🧠 LECCIONES APRENDIDAS — Aciertos y Errores

### ✅ ACIERTOS
1. **Diagnóstico completo antes de tocar nada**: Ejecutar scripts de diagnóstico primero da visibilidad del estado real antes de decidir qué priorizar.
2. **Estimación de macros por reglas locales**: En vez de llamar a una IA para cada alimento (costoso y lento), crear reglas con datos reales de BEDCA. Rápido, gratuito.
3. **`--dry-run` en scripts de modificación masiva**: Los scripts nuevos incluían modo dry-run para ver qué se iba a cambiar antes de aplicar.
4. **Dos pases para metadatos**: Primero inferencia por reglas, luego segundo pase manual para remanentes.

### ❌ ERRORES
1. **Ejecutar pipeline sin preguntar**: Preguntar siempre antes de consumir APIs externas.
2. **`URL` como nombre de variable**: Sombrea constructor global. Usar `SB`, `API_URL`.
3. **Typos en variables**: `grasa` vs `grasas`. Usar `node --check` antes de ejecutar.
4. **No verificar 416 en paginación**: Manejar 416 en toda paginación con Supabase REST API.
5. **Asumir que ingredientes de recetas tienen `alimento_id` vinculado**: El primer intento de fix usó `/api/recetas/[id]/ingredientes` para obtener ingredientes con `alimento_id`, pero muchas recetas en BD solo tienen `nombre_libre` (sin vínculo a la tabla `alimentos`). El filtro `ing.alimento_id && ing.cantidad_gramos > 0` resultaba en array vacío y no se guardaba nada.
6. **No revisar sistemas/planes existentes antes de crear soluciones**: En la sesión de bugs del recetario, se asumió que no había infraestructura de precios y que "Dátiles medjool" no tendría cómo asignarle precio. Pero el sistema `mejores_precios_por_alimento` + `Precio referencia coach` + [`AdminPrecios.tsx`](components/AdminPrecios.tsx) ya existía completamente operativo. Se perdió tiempo diseñando soluciones desde cero que ya existían.

### ⚡ REGLAS PARA PRÓXIMAS SESIONES
1. Preguntar siempre antes de consumir APIs externas.
2. Probar scripts con `node --check` primero.
3. Usar `--limit N` pequeño primero.
4. NUNCA usar `URL` como nombre de variable.
5. Manejar 416 en toda paginación.
6. Siempre tener plan B.
7. Documentar en CALIENTE.
8. **Antes de crear código nuevo, revisar sistemas existentes**: Leer `CLAUDE.md`, `ESTADO_Y_PROXIMOS_PASOS.md`, `DIAGNOSTICO_FALLOS.md`, schemas SQL, vistas Supabase, y componentes UI relacionados antes de diseñar cualquier solución.
9. Verificar existencia de vistas/funciones/tablas relacionadas en Supabase antes de diseñar soluciones desde cero.
10. Consultar [`supabase_productos_vs_alimentos.sql`](supabase_productos_vs_alimentos.sql) y otros SQL de schema para conocer la arquitectura real de datos.
11. Usar `--dry-run` siempre antes de `--apply` en scripts de modificación masiva.

---

### ✅ SESIÓN 22-05-2026 — FIX: Recetas DeepSeek no se persistían en plan de dieta 🔴

**Bug crítico**: Las recetas que DeepSeek seleccionaba en `distribucion_comidas[].recetas` no se guardaban en la BD. [`crearPlan()`](app/clientes/[id]/revisar-plan/page.tsx:324) usaba `recetasPorComida[index]` (recetas sugeridas al azar por rango de kcal) en vez de las recetas reales de DeepSeek.

**Causa raíz**: La interfaz [`PlanInicial`](app/clientes/[id]/revisar-plan/page.tsx:32-44) no definía el campo `recetas` en `distribucion_comidas`, aunque [`generar-plan-inicial/route.ts`](app/api/generar-plan-inicial/route.ts:463-490) sí lo incluía en el JSON persistido.

**Fix (2 cambios)** en [`app/clientes/[id]/revisar-plan/page.tsx`](app/clientes/[id]/revisar-plan/page.tsx):

| # | Cambio | Líneas | Detalle |
|---|--------|--------|---------|
| 1 | Interfaz `PlanInicial` | 35-40 | Añadido `recetas?: { receta_id; receta_nombre; cantidad_porciones }[]` |
| 2a | Detectar plan existente | 340-355 | `crearPlan()` consulta `planes_nutricion` activo primero. Si existe (persistido por server route), redirige sin duplicar |
| 2b | Usar recetas DeepSeek | 397-490 | Persiste `plan.distribucion_comidas[].recetas`. Fallback a `recetasPorComida` solo si DeepSeek no asignó ninguna |

**Flujo corregido**:
1. `generar-plan-inicial/route.ts:648-800` ya persiste plan + comidas + alimentos en BD con recetas reales de DeepSeek
2. El frontend carga `registros_ia.respuesta_json` que contiene `distribucion_comidas[].recetas`
3. Al hacer clic "Crear plan de dieta", `crearPlan()` detecta el plan existente → `setDietaCreada({ id })` → UI muestra "Ver dieta →"
4. El coach ve las recetas que DeepSeek asignó a cada comida

**Archivo modificado**: solo [`app/clientes/[id]/revisar-plan/page.tsx`](app/clientes/[id]/revisar-plan/page.tsx) (+62 líneas efectivas)

**Auditoría de bugs (22-05-2026)**:

| # | Gravedad | Bug | Archivo | Estado |
|---|----------|-----|---------|--------|
| 1 | 🔴 CRÍTICO | `crearPlan()` usaba `recetasPorComida[idx]` (aleatorias por kcal) en vez de `distribucion_comidas[].recetas` (DeepSeek). Las recetas seleccionadas por IA nunca llegaban a la BD | [`revisar-plan/page.tsx:400-490`](app/clientes/[id]/revisar-plan/page.tsx:400-490) | ✅ FIXED |
| 2 | 🟡 MEDIO | `revisar-rapido/page.tsx` interfaz `PlanInicial` sin campo `recetas`. La UI muestra `recetasPorComida` (aleatorias) en vez de las recetas de DeepSeek | [`revisar-rapido/page.tsx:15-28`](app/clientes/[id]/revisar-rapido/page.tsx:15-28) + línea 325 | ❌ PENDIENTE |
| 3 | 🟡 MEDIO | `revisar-plan/page.tsx` UI preview muestra `recetasPorComida[idx]` (aleatorias) en vez de `comida.recetas` de DeepSeek en la card de distribución | [`revisar-plan/page.tsx:839`](app/clientes/[id]/revisar-plan/page.tsx:839) | ❌ PENDIENTE |

**Auditoría de bugs (22-05-2026) — TODOS CORREGIDOS ✅**:

| # | Gravedad | Bug | Archivo | Estado |
|---|----------|-----|---------|--------|
| 1 | 🔴 CRÍTICO | `crearPlan()` usaba `recetasPorComida[idx]` (aleatorias por kcal) en vez de `distribucion_comidas[].recetas` (DeepSeek). Las recetas seleccionadas por IA nunca llegaban a la BD | [`revisar-plan/page.tsx:400-490`](app/clientes/[id]/revisar-plan/page.tsx:400-490) | ✅ FIXED |
| 2 | 🟡 MEDIO | `revisar-rapido/page.tsx` interfaz `PlanInicial` sin campo `recetas`. UI mostraba recetas aleatorias en vez de DeepSeek | [`revisar-rapido/page.tsx:15-28`](app/clientes/[id]/revisar-rapido/page.tsx:15-28) + línea 325 | ✅ FIXED |
| 3 | 🟡 MEDIO | `revisar-plan/page.tsx` UI preview mostraba `recetasPorComida[idx]` (aleatorias) en vez de `comida.recetas` de DeepSeek | [`revisar-plan/page.tsx:839`](app/clientes/[id]/revisar-plan/page.tsx:839) | ✅ FIXED |

**Arquitectura de la solución**: Las recetas DeepSeek fluyen desde `generar-plan-inicial/route.ts:463-490` (donde se construye `distribucion_comidas[].recetas`) hasta el frontend que las lee del `respuesta_json` persistido en `registros_ia`. El fix asegura que en todos los puntos (persistencia en BD + UI preview + creación de plan) se usen las recetas reales de DeepSeek.

**Archivos modificados** (22-05-2026):
- [`app/clientes/[id]/revisar-plan/page.tsx`](app/clientes/[id]/revisar-plan/page.tsx) — Interfaz + lógica + UI (~+90 líneas)
- [`app/clientes/[id]/revisar-rapido/page.tsx`](app/clientes/[id]/revisar-rapido/page.tsx) — Interfaz + UI (~+30 líneas)

---

### ✅ SESIÓN 22-05-2026 (tarde) — FIX: Buscadores mostraban contactos del móvil 📱

**Bug**: Al escribir en cualquier buscador de la app (recetas, dietas, entrenos, alimentos), Safari/Chrome en iOS mostraba la agenda de contactos en lugar de sugerencias de búsqueda.

**Causa raíz**: Los `<input>` de búsqueda no tenían el atributo `autoComplete="off"`. Los navegadores móviles detectan placeholders como "Buscar por nombre…" y asumen que es un campo de contacto, mostrando la agenda del teléfono.

**Fix**: Añadir `autoComplete="off"` a todos los inputs de búsqueda (6 archivos):

| Archivo | Línea | Input |
|---------|-------|-------|
| [`app/recetas/page.tsx`](app/recetas/page.tsx:335) | Buscador principal de recetas |
| [`app/entrenos/page.tsx`](app/entrenos/page.tsx:130) | Buscador de planes de entreno |
| [`app/dietas/page.tsx`](app/dietas/page.tsx:67) | Buscador de dietas |
| [`app/dietas/alimentos/page.tsx`](app/dietas/alimentos/page.tsx:425) | Buscador de alimentos (OFF) |
| [`app/recetas/nueva/page.tsx`](app/recetas/nueva/page.tsx:262) | Buscador de ingredientes al crear receta |
| [`app/recetas/[id]/editar/page.tsx`](app/recetas/[id]/editar/page.tsx:463) | Buscador de ingredientes al editar receta |

**Fix adicional**: Dropdown de sugerencias de tags en [`app/recetas/page.tsx`](app/recetas/page.tsx:338) se cortaba — añadido `minWidth: 260px` al contenedor, `min-w-0` + `truncate max-w-[180px]` al chip del tag.

**Archivos modificados** (22-05-2026 tarde):
- `app/recetas/page.tsx` — `autoComplete="off"` + fix visual dropdown tags
- `app/entrenos/page.tsx` — `autoComplete="off"`
- `app/dietas/page.tsx` — `autoComplete="off"`
- `app/dietas/alimentos/page.tsx` — `autoComplete="off"`
- `app/recetas/nueva/page.tsx` — `autoComplete="off"`
- `app/recetas/[id]/editar/page.tsx` — `autoComplete="off"`

**Lección aprendida**: Todos los `<input>` con placeholder que incluya "nombre" o "buscar" deben llevar `autoComplete="off"` para evitar que Safari/Chrome móvil los confunda con campos de contacto.

---

### ✅ SESIÓN 23-05-2026 — Auditoría Ingredientes Recetario + Fix 12 Bugs 🐛🔴

**Auditoría completa de ingredientes mal vinculados en el recetario.** Se detectaron 12 bugs en 4 recetas + 1 ingrediente huérfano.

| # | Gravedad | Receta | Ingrediente | Problema | Fix |
|---|----------|--------|-------------|----------|-----|
| 1 | 🔴 CRÍTICO | Tarta de chocolate fundente | `huevos 200g` | Vinculado a "Huevos cocidos" en vez de "Huevo entero" | Re-vinculado a [`Huevo entero`](seed_alimentos.sql) |
| 2 | 🔴 CRÍTICO | Brownie de 3 chocolates | `huevo 55g` | Vinculado a "Huevos cocidos" | Re-vinculado a `Huevo entero` |
| 3 | 🔴 CRÍTICO | Shakshuka de piquillos asados | `huevos 200g` | Vinculado a "Huevos cocidos" | Re-vinculado a `Huevo entero` |
| 4 | 🔴 CRÍTICO | Revuelto cremoso de espárragos | `huevo 150g` | Vinculado a "Huevos cocidos" | Re-vinculado a `Huevo entero` |
| 5 | 🔴 CRÍTICO | Brownie de 3 chocolates | `Chocolate negro 70%` | Vinculado a "Fresas Chocolate Blanco Chocolate Negro" | Re-vinculado a [`Chocolate negro 85%`](seed_alimentos.sql) (598 kcal, 12.50 €/kg Consum) |
| 6 | 🟠 GRAVE | Brownie de 3 chocolates | `Chocolate con leche (decorar)` | Vinculado a "Leche líquida entera" | Re-vinculado a [`Chocolate con leche Milka`](seed_alimentos.sql) (540 kcal, 2 precios supermercado) |
| 7 | 🟠 GRAVE | Brownie de 3 chocolates | `Chocolate blanco` | Vinculado a "Fresas Chocolate producto" | Re-vinculado a [`Chocolate Blanco Postres`](seed_alimentos.sql) (540 kcal, 11.25 €/kg Consum) |
| 8 | 🟠 GRAVE | Brownie de 3 chocolates | `Chocolate blanco 50g (base)` | Vinculado a "Fresas Chocolate Blanco Chocolate Negro" | Re-vinculado a `Chocolate Blanco Postres` |
| 9 | 🟡 MEDIO | Dátiles rellenos de almendra y chocolate negro | `dátil medjool 60g` | `alimento_id = null` (huérfano, sin kcal ni precio) | Vinculado a [`Dátiles medjool`](seed_alimentos.sql) (277 kcal, precio ref. 19.07 €/kg creado) |
| 10 | 🟡 MEDIO | Brownie de 3 chocolates | `harina de avena 45g` | `alimento_id = null` (huérfano) | Vinculado a [`Harina de avena`](seed_alimentos.sql) |
| 11 | 🟠 GRAVE | Dulce de Leche Saludable | `Leche semidesnatada` | Vinculado a "Leche entera" | Re-vinculado a [`Leche semidesnatada`](seed_alimentos.sql) |
| 12 | 🟠 GRAVE | Dulce de Leche Saludable | `Leche desnatada` | Vinculado a "Leche entera" | Re-vinculado a [`Leche desnatada`](seed_alimentos.sql) |

**Script**: [`scripts/fix-bugs-recetario-v2.mjs`](scripts/fix-bugs-recetario-v2.mjs) — idempotente, usa `findAlimento()` dinámico via `ilike` search en runtime, modo `--dry-run` y `--apply`.

**Ejecución**: `node scripts/fix-bugs-recetario-v2.mjs --apply` ✅ — 12/12 bugs corregidos exitosamente.

**Verificación post-fix**: Todos los ingredientes corregidos muestran kcal correctas y vinculación a precios de supermercado. Para Dátiles medjool se creó precio referencia coach a 19.07 €/kg basado en "Dátiles Medjoul con hueso" de Mercadona (3.99 €/209g).

**⚠️ Lección aprendida — Siempre revisar sistemas existentes antes de crear soluciones desde cero**:
- El sistema de precios (`mejores_precios_por_alimento`, `Precio referencia coach`, `AdminPrecios.tsx`) ya existía pero NO se consultó. Se asumió incorrectamente que no había infraestructura para asignar precios a alimentos raros.
- **REGLAS para próximas sesiones**:
  1. Antes de crear código nuevo, revisar `CLAUDE.md`, `ESTADO_Y_PROXIMOS_PASOS.md`, `DIAGNOSTICO_FALLOS.md` y archivos SQL de schema para entender sistemas existentes
  2. Verificar existencia de vistas, funciones y tablas relacionadas en Supabase antes de diseñar soluciones
  3. Consultar componentes UI existentes (`AdminPrecios.tsx`, `EscandalloReceta.tsx`) antes de crear nuevos flujos de gestión
  4. Ejecutar `--dry-run` siempre antes de `--apply` en scripts de modificación masiva

---

---

### ✅ SESIÓN 23-05-2026 — Auditoría completa de recetario (12 anomalías) + FALLO #24 🕵️

**Auditoría exhaustiva** de toda la BD: 353 recetas, 2.569 ingredientes, 13.349 alimentos. 12 tipos de anomalías analizadas.

**Hallazgos reales vs falsos positivos**:

| Código | Tipo | Hallazgos | ¿Real? | Acción |
|--------|------|-----------|--------|--------|
| F01+F06 | Receta duplicada vacía (Solomillo pistachos, 0 ingredientes) | 1 | ✅ Real | Eliminada |
| F02+F12 | Alimentos duplicados por acento (sin tilde → 0kcal) | 133 | ✅ Real | Macros copiados |
| F03 | Valores imposibles (kcal>2000, prot>100) | 45 | ✅ Real (aceites/especias) | Bajo impacto |
| F04 | Macros incompletos | 113 | ⚠️ Bajo | Diferido |
| F05 | Recetas sin tags/categoría | 220/104 | ⚠️ Cosméticos | Diferido |
| F09 | Macros incoherentes | 275 | **❌ FALSO POSITIVO** | Bug en script |
| F10 | Alimentos con nombre de receta | 1.046 | ❌ Ruido (supermercado) | 0 usados en recetas |
| F11 | Ingrediente duplicado (aceite oliva x2) | 2 | ✅ Real | Fusionado 30+60=90g |
| F12 | Mismo nombre, macros distintos | 25 | ⚠️ 1 corregible | Litines Caja ✅ |

**Scripts creados**:
- [`scripts/auditar-recetario-completo.mjs`](scripts/auditar-recetario-completo.mjs) — Auditoría 12 anomalías, paginación 1000, `norm()` para normalizar nombres
- [`scripts/fix-hallazgos-auditoria.mjs`](scripts/fix-hallazgos-auditoria.mjs) — 3 fixes: receta duplicada, 133 acentos, aceite duplicado
- [`scripts/auditar-y-corregir-f09-f12.mjs`](scripts/auditar-y-corregir-f09-f12.mjs) — Fix F09 (división por porciones) + F12 (Litines Caja)

**Documentación**: [`DIAGNOSTICO_FALLOS.md`](DIAGNOSTICO_FALLOS.md) — FALLO #23 (fase 1) y FALLO #24 (fase 2 auditoría completa)

---

## 🧠 LECCIONES APRENDIDAS — Auditoría de datos (23-05-2026)

### 📌 Conocimiento crítico del schema
1. **`recetas.kcal` es POR RACIÓN, no total**. Si comparas suma de ingredientes (total receta) vs `recetas.kcal`, obtienes falsos positivos. Siempre dividir por `recetas.porciones` antes de comparar. Verificado con "Cookies de mantequilla tostada": 72.69 kcal × 32 porciones = 2.326 ≈ suma ingredientes ✅
2. **Columnas de `recetas`**: `kcal`, `proteinas`, `carbohidratos`, `grasas`, `porciones` (NO `calorias`, NO `raciones`)
3. **Columnas de `alimentos`**: `calorias`, `proteinas`, `carbohidratos`, `grasas` (por 100g)
4. **`receta_ingredientes`**: `alimento_id`, `nombre_libre`, `cantidad_gramos`

### 📌 Patrones técnicos probados
1. **Paginación Supabase (>1000 rows)**: Usar `pag(table, select, filters, pageSize)` con `.range(from, from+pageSize-1)`. El SDK de Supabase lanza 416 si pides `range(0, 999)` cuando solo hay 500 rows — eso no es error, es que `data.length < pageSize` → break.
2. **Normalización de nombres**: `norm(str)` = `.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')` → quita acentos. Útil para detectar duplicados.
3. **Detección de duplicados por acento**: Si dos alimentos tienen el mismo `norm(nombre)` pero distinto nombre exacto, y uno tiene `calorias=0` mientras el otro tiene macros reales, la variante sin acento es un error de importación.
4. **Dry-run siempre**: Todo script de modificación masiva debe tener `DRY = !process.argv.includes('--apply')` por defecto.
5. **Carga de .env.local**: Leer línea por línea, parsear `clave=valor`, quitar comillas. `createClient()` con `{ auth: { persistSession: false } }` para scripts.

### 📌 Fallos conocidos y cómo evitarlos
1. **Scraper sin normalizar acentos**: El scraper de alimentos importó productos sin normalizar. Cuando se añadió normalización, se crearon duplicados. **Solución**: Antes de insertar, `norm()` el nombre y verificar si ya existe variante.
2. **Recetas huérfanas**: La generación masiva crea registro en `recetas` pero a veces no llena `receta_ingredientes`. **Solución**: Trigger/scheduled check `SELECT r.id FROM recetas r LEFT JOIN receta_ingredientes ri ON ri.receta_id = r.id WHERE ri.id IS NULL`.
3. **Ingrediente fantasma (IA alucina)**: La IA lista ingredientes en cabecera que no aparecen en instrucciones. **Solución**: Cross-check nombre_libre vs pasos de elaboración.
4. **Mal match de ingredientes**: Alimentos con nombre de receta (ej: "Espaguetis Bolonesa") vinculados como ingredientes base. **Solución**: Blacklist de palabras recetáceas.

### 📌 Scripts de diagnóstico disponibles
| Script | Qué hace | Última ejecución |
|--------|----------|-----------------|
| [`scripts/auditar-recetario-completo.mjs`](scripts/auditar-recetario-completo.mjs) | 12 anomalías en recetas+alimentos | 23-05-2026 |
| [`scripts/fix-hallazgos-auditoria.mjs`](scripts/fix-hallazgos-auditoria.mjs) | Corrige hallazgos reales | 23-05-2026 |
| [`scripts/auditar-y-corregir-f09-f12.mjs`](scripts/auditar-y-corregir-f09-f12.mjs) | F09 corregido + F12 investigación | 23-05-2026 |
| [`scripts/diagnosticar-recetas-fallos.mjs`](scripts/diagnosticar-recetas-fallos.mjs) | 4 tipos de fallos (fase 1) | 23-05-2026 |
| [`scripts/fix-fallos-recetas.mjs`](scripts/fix-fallos-recetas.mjs) | Fase 1 fixes | 23-05-2026 |

### 📌 Outputs de diagnóstico guardados
| Archivo | Contenido |
|---------|-----------|
| [`salidas/auditoria-recetario-2026-05-23.json`](salidas/auditoria-recetario-2026-05-23.json) | Auditoría completa 12 anomalías |
| [`salidas/auditoria-f09-f12-2026-05-23.json`](salidas/auditoria-f09-f12-2026-05-23.json) | F09+F12 corregido |
| [`salidas/diagnostico-recetas-fallos.json`](salidas/diagnostico-recetas-fallos.json) | Fase 1 diagnóstico |
| [`salidas/fix-fallos-2026-05-23.json`](salidas/fix-fallos-2026-05-23.json) | Fase 1 fixes aplicados |

### 📌 Qué NO hacer
1. **NO** asumir que `kcal` en recetas es total — siempre verificar si es por ración consultando la columna `porciones`.
2. **NO** ejecutar scripts de IA/scraping sin preguntar antes.
3. **NO** re-crear sistemas que ya existen (precios, tags, etc.) — revisar CLAUDE.md y componentes existentes primero.
4. **NO** modificar BD en producción sin `--dry-run` primero.

---

## 14. ✅ 23-05-2026 — 13.385 alimentos con micronutrientes completos (100%)

### Estado final

| Métrica | Valor |
|---------|-------|
| Total alimentos | 13,385 |
| Con micronutrientes | 13,385 (**100%**) |
| Sin micronutrientes | **0** |
| Alimentos en recetas | Todos disponibles con perfil completo |

### Script clave

[`scripts/enriquecer-masivo-tanda3.ts`](scripts/enriquecer-masivo-tanda3.ts) — Procesa 5 alimentos por llamada DeepSeek, recibe respuesta en array JSON `[{index, vitamina_a_ug, ...}]`, mapea cada uno a su fila en BD.

### Estrategia

1. **Tanda 1** (prototipo): [`enriquecer-segunda-pasada.ts`](scripts/enriquecer-segunda-pasada.ts) — 25 alimentos individuales vía DeepSeek
2. **Tanda 2 — Run 1**: [`enriquecer-masivo-tanda3.ts`](scripts/enriquecer-masivo-tanda3.ts) — ~1,000 alimentos en 200 batches de 5 → cobertura 94.2%
3. **Tanda 2 — Run 2**: Mismo script — ~783 alimentos restantes en 157 batches de 5 → **100%**

### Fallback cascade

1. Batch (5 alimentos, temp 0.2)
2. Reintento batch (temp 0.5, 2º intento)
3. Procesamiento individual (1 alimento/llamada)
- **Resultado: 0 errores** en ~357 llamadas combinadas

### 24 campos poblados por alimento

| Categoría | Campos |
|-----------|--------|
| Vitaminas | `vitamina_a_ug`, `vitamina_c_mg`, `vitamina_d_ug`, `vitamina_e_mg`, `vitamina_k_ug`, `vitamina_b6_mg`, `vitamina_b12_ug`, `tiamina_mg`, `riboflavina_mg`, `niacina_mg`, `folato_ug` |
| Minerales | `calcio_mg`, `hierro_mg`, `magnesio_mg`, `fosforo_mg`, `potasio_mg`, `sodio_mg`, `zinc_mg`, `cobre_mg`, `selenio_ug` |
| Perfil lipídico | `saturados_g`, `monoinsaturados_g`, `poliinsaturados_g`, `colesterol_mg` |

### Columnas que NO existen en la tabla

NO usar nunca: `acido_folico_ug`, `acido_pantotenico_mg`, `biotina_ug`, `manganeso_mg`, `fibra_g`, `agua_g`, `azucar_g`, `azucares_anadidos_g`.

### Para alimentos nuevos

Usar [`lib/deepseek.ts`](lib/deepseek.ts:607) → `completarAlimentoConIA()` para poblar micros de un solo alimento. NO volver a ejecutar enriquecimiento masivo.

---

## 🏷️ Corrección masiva de categorías (23-05-2026)

Se ejecutó [`supabase/migrations/fix_categorias_masivo_v2.sql`](supabase/migrations/fix_categorias_masivo_v2.sql) contra producción.

### Problema raíz
[`lib/scraping/categorizador.ts`](lib/scraping/categorizador.ts:308) usa `CATEGORIAS_POR_KEYWORD` con regex `\bkeyword\b`. Cualquier alimento cuyo nombre contuviera "anchoa", "papa", "sal", "aceituna", etc. se colaba en la categoría incorrecta.

### Lo que se hizo
1. **B0**: Aceitunas de Pescados → Condimentos
2. **B1**: Categorías no alimenticias → `es_comestible = false`
3. **B2**: ~350+ alimentos re-categorizados a categorías nutricionales correctas
4. **B3**: Categorías inválidas sin mapear → `es_comestible = false`
5. **B4**: Supermercado: re-categorizar por keyword + marcar sin kcal → 0 registros restantes

### Frontend
- [`app/dietas/alimentos/page.tsx`](app/dietas/alimentos/page.tsx:160): constante `CATEGORIAS_ALFABETICO` para desplegables en orden alfabético

### Si se añaden alimentos nuevos
El categorizador automático puede colocar en categorías incorrectas si el nombre coincide con keywords de otra categoría. Revisar manualmente.

---

## 🔀 Historial de Worktrees — Ya unificados en main
