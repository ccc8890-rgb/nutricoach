-- Cambia los gramos de varias filas de receta_ingredientes en UNA sentencia (todo o nada).
-- Lo usa el motor de correcciones (scripts/corregir-marcadas-motor.ts) para que un corte a mitad no deje una receta medio cambiada.
-- p: [{ "id": uuid, "gramos": número, "limpiar_original": bool }]. Devuelve cuántas filas cambió.
-- Deshacer: drop function public.motor_cambiar_gramos(jsonb);
create or replace function public.motor_cambiar_gramos(p jsonb)
returns integer
language sql
security definer
set search_path = public
as $$
  with c as (
    select (x->>'id')::uuid as id, (x->>'gramos')::numeric as g, coalesce((x->>'limpiar_original')::boolean, false) as lo
    from jsonb_array_elements(p) as x
  ), u as (
    update receta_ingredientes ri
       set cantidad_gramos = c.g,
           cantidad_original = case when c.lo then null else ri.cantidad_original end,
           unidad_display = case when c.lo then null else ri.unidad_display end
      from c
     where ri.id = c.id
    returning 1
  )
  select count(*)::int from u;
$$;
revoke all on function public.motor_cambiar_gramos(jsonb) from public, anon, authenticated;
grant execute on function public.motor_cambiar_gramos(jsonb) to service_role;
