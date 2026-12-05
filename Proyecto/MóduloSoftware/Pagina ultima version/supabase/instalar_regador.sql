begin;

insert into public.centrales (codigo, nombre)
values ('REGADOR-WEB-DEMO', 'Regador web demo')
on conflict (codigo) do nothing;

create or replace function public.ordenar_riego(
  p_central bigint, p_clave text, p_zona int, p_accion int, p_cantidad int, p_umbral int
) returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
  nueva_revision bigint;
begin
  if pg_catalog.sha256(pg_catalog.convert_to(coalesce(p_clave, ''), 'UTF8')) <>
      pg_catalog.decode('1ff24f2ed93d81394e8740f9d433ee8ecd061a413860e36f4f6914de401452f9', 'hex') then
    raise exception 'Código de control incorrecto';
  end if;
  if p_zona is null or p_zona not between 1 and 3 or p_accion is null or p_accion not between 0 and 3
    or p_cantidad is null or p_cantidad not between 1 and 10000 or p_umbral is null or p_umbral not between 0 and 95 then
    raise exception 'Zona, acción, umbral o cantidad fuera de rango';
  end if;
  if p_accion = 3 and exists (
    select 1 from public.centrales
    where id = p_central and codigo = 'REGADOR-WEB-DEMO'
  ) then
    raise exception 'El regador demo funciona en modo manual';
  end if;
  if p_accion in (1, 3) and not exists (
    select 1 from public.control_riego
    where central_id = p_central and zona = p_zona and enlace
      and reportada_en > clock_timestamp() - interval '8 seconds'
  ) then
    raise exception 'La bomba está sin señal';
  end if;
  insert into public.control_riego (central_id, zona) values (p_central, p_zona) on conflict do nothing;
  if p_accion = 0 then
    update public.control_riego
    set objetivo_ml = p_cantidad, umbral = p_umbral
    where central_id = p_central and zona = p_zona returning revision into nueva_revision;
  else
    update public.control_riego
    set revision = revision + 1, accion = p_accion, automatico = (p_accion = 3),
        cantidad_orden_ml = p_cantidad,
        objetivo_ml = case when p_accion = 2 then objetivo_ml else p_cantidad end,
        umbral = case when p_accion = 2 then umbral else p_umbral end, pedida_en = clock_timestamp()
    where central_id = p_central and zona = p_zona returning revision into nueva_revision;
  end if;
  return nueva_revision;
end;
$$;

revoke all on function public.ordenar_riego(bigint, text, int, int, int, int) from public;
grant execute on function public.ordenar_riego(bigint, text, int, int, int, int)
  to anon, authenticated;
notify pgrst, 'reload schema';
commit;

select id, nombre from public.centrales where codigo = 'REGADOR-WEB-DEMO';
