-- Volumen de carrera fijado por el coach (km/semana). Si está, manda sobre el volumen calculado del reloj y sus topes de prudencia.
alter table public.perfil_entreno_cliente
  add column if not exists km_semana_inicio numeric,
  add column if not exists km_semana_pico numeric;
comment on column public.perfil_entreno_cliente.km_semana_inicio is 'Km de carrera por semana con los que empieza el bloque (fijado por el coach). Null = lo calcula el motor.';
comment on column public.perfil_entreno_cliente.km_semana_pico is 'Km de carrera por semana en la semana de más carga (fijado por el coach). Null = lo calcula el motor.';
