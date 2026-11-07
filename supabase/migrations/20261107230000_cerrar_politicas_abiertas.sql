-- 07-11-2026 · Cierra políticas RLS abiertas a todo el mundo (rol public/anon).
-- Detectado: con la clave pública del JS se podían leer tokens de Garmin/Strava,
-- actividad de salud de clientes, chat y notas del coach.
-- El service_role se salta RLS, así que el servidor no necesita estas políticas.

-- 1) Solo servidor (sin política = nadie con clave pública ni sesión de usuario)
drop policy if exists "service_role_integraciones" on public.integraciones_cliente;
drop policy if exists "service_role_all"           on public.bridge_jobs;
drop policy if exists "service_role_terra"         on public.terra_usuarios;

-- 2) Datos de cliente: coach dueño + el propio cliente
drop policy if exists "service_role_actividad" on public.actividad_externa_cliente;
create policy "coach_cliente_actividad" on public.actividad_externa_cliente
  for select to authenticated
  using (exists (select 1 from public.clientes c where c.id = cliente_id
                 and (c.coach_id = auth.uid() or c.profile_id = auth.uid())));

drop policy if exists "service_role_all" on public.chat_mensajes;
create policy "coach_cliente_chat" on public.chat_mensajes
  for all to authenticated
  using (exists (select 1 from public.clientes c where c.id = cliente_id
                 and (c.coach_id = auth.uid() or c.profile_id = auth.uid())))
  with check (exists (select 1 from public.clientes c where c.id = cliente_id
                 and (c.coach_id = auth.uid() or c.profile_id = auth.uid())));

drop policy if exists "service_role_all" on public.registro_comidas_dia;
create policy "coach_cliente_registro_comidas" on public.registro_comidas_dia
  for select to authenticated
  using (exists (select 1 from public.clientes c where c.id = cliente_id
                 and (c.coach_id = auth.uid() or c.profile_id = auth.uid())));

-- 3) Notas del coach: fuera la lectura pública (quedan las de coach y cliente propio)
drop policy if exists "Anyone with codigo can view notas_coach" on public.notas_coach;
