-- RIEGO IoT · Equipo 15 — esquema esperado por el firmware y por la web.
-- Ejecutar en Supabase > SQL Editor. Es idempotente (IF NOT EXISTS).

create table if not exists centrales (
  id bigint generated always as identity primary key,
  codigo text unique not null,
  nombre text,
  mac text,
  created_at timestamptz default now()
);

create table if not exists modulos (
  id bigint generated always as identity primary key,
  central_id bigint references centrales(id) on delete cascade,
  numero_modulo int,
  mac text unique,
  nombre text,
  created_at timestamptz default now()
);

create table if not exists mediciones_central (
  id bigint generated always as identity primary key,
  central_id bigint references centrales(id) on delete cascade,
  temperatura_ambiente real,
  humedad_ambiente real,
  temperatura_bmp real,
  presion_hpa real,
  altitud_bmp real,
  luz_adc int,
  lluvia boolean,
  lluvia_adc int,
  latitud double precision,
  longitud double precision,
  altitud_gps real,
  satelites int,
  created_at timestamptz default now()
);

create table if not exists mediciones_suelo (
  id bigint generated always as identity primary key,
  modulo_id bigint references modulos(id) on delete cascade,
  humedad_suelo int,
  temperatura_suelo real,
  created_at timestamptz default now()
);

create index if not exists idx_med_central on mediciones_central (central_id, created_at desc);
create index if not exists idx_med_suelo on mediciones_suelo (modulo_id, created_at desc);

-- RLS: el ESP32 (clave anon) inserta; la web (clave anon) lee.
grant select, insert on public.centrales, public.modulos, public.mediciones_central, public.mediciones_suelo to anon;
grant update on public.centrales, public.modulos to anon;
alter table centrales enable row level security;
alter table modulos enable row level security;
alter table mediciones_central enable row level security;
alter table mediciones_suelo enable row level security;

do $$
declare t text;
begin
  foreach t in array array['centrales','modulos','mediciones_central','mediciones_suelo'] loop
    execute format('drop policy if exists "anon_select" on %I', t);
    execute format('create policy "anon_select" on %I for select to anon using (true)', t);
    execute format('drop policy if exists "anon_insert" on %I', t);
    execute format('create policy "anon_insert" on %I for insert to anon with check (true)', t);
  end loop;
end $$;

-- Opcional: permitir renombrar centrales/módulos desde Configuración.
drop policy if exists "anon_update" on centrales;
create policy "anon_update" on centrales for update to anon using (true) with check (true);
drop policy if exists "anon_update" on modulos;
create policy "anon_update" on modulos for update to anon using (true) with check (true);

-- NOTA: estas políticas son abiertas (prototipo académico). Para producción,
-- usar Supabase Auth y restringir escritura/lectura por usuario.

alter table public.mediciones_central
  add column if not exists temperatura_bmp real,
  add column if not exists altitud_bmp real,
  add column if not exists altitud_gps real,
  add column if not exists satelites int,
  add column if not exists luz_adc int,
  add column if not exists lluvia boolean,
  add column if not exists lluvia_adc int;

create table if not exists public.control_riego (
  central_id bigint not null references public.centrales(id) on delete cascade,
  zona int not null check (zona between 1 and 3),
  automatico boolean not null default false,
  umbral int not null default 30 check (umbral between 0 and 95),
  objetivo_ml int not null default 250 check (objetivo_ml between 1 and 10000),
  cantidad_orden_ml int not null default 250 check (cantidad_orden_ml between 1 and 10000),
  revision bigint not null default 0 check (revision between 0 and 4294967295),
  accion int not null default 0 check (accion between 0 and 3),
  pedida_en timestamptz,
  enlace boolean not null default false,
  activa boolean not null default false,
  aplicada bigint not null default 0,
  reportada_en timestamptz,
  primary key (central_id, zona)
);

create table if not exists public.sesiones_riego (
  central_id bigint not null references public.centrales(id) on delete cascade,
  placa bigint not null,
  sesion bigint not null,
  zona int not null check (zona between 1 and 3),
  manual bigint not null,
  objetivo_ml int not null,
  pulsos bigint not null,
  duracion_ms bigint not null,
  volumen_ml bigint not null,
  calibrado boolean not null default false,
  motivo int not null check (motivo between 1 and 5),
  created_at timestamptz not null default clock_timestamp(),
  primary key (central_id, placa, sesion)
);

create index if not exists idx_sesiones_riego_fecha
  on public.sesiones_riego (central_id, created_at desc);

alter table public.control_riego enable row level security;
alter table public.sesiones_riego enable row level security;
revoke all on public.control_riego, public.sesiones_riego from public, anon, authenticated;
grant select on public.control_riego, public.sesiones_riego to anon, authenticated;
drop policy if exists lectura_riego on public.control_riego;
create policy lectura_riego on public.control_riego for select to anon, authenticated using (true);
drop policy if exists lectura_sesiones on public.sesiones_riego;
create policy lectura_sesiones on public.sesiones_riego for select to anon, authenticated using (true);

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

create or replace function public.sincronizar_riego(
  p_central bigint, p_clave text, p_estado jsonb, p_fin jsonb
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  canal int;
  estado jsonb;
  resumen text;
begin
  if pg_catalog.sha256(pg_catalog.convert_to(coalesce(p_clave, ''), 'UTF8')) <>
      pg_catalog.decode('ec7f7a92510bbcf12367de44acc501b602fcb16034c64d44687576218c133889', 'hex') then
    raise exception 'Controlador no autorizado';
  end if;

  for canal in 1..3 loop
    estado := p_estado -> (canal - 1);
    insert into public.control_riego as control (central_id, zona, enlace, activa, aplicada, reportada_en)
    values (p_central, canal, (estado ->> 0) = '1', (estado ->> 1) = '1',
      (estado ->> 2)::bigint, clock_timestamp())
    on conflict (central_id, zona) do update
       set enlace = excluded.enlace, activa = excluded.activa,
           aplicada = greatest(control.aplicada, least(excluded.aplicada, control.revision)),
           reportada_en = excluded.reportada_en;
  end loop;

  if p_fin is not null and pg_catalog.jsonb_typeof(p_fin) = 'array' then
    insert into public.sesiones_riego
      (central_id, placa, sesion, zona, manual, objetivo_ml, pulsos, duracion_ms, volumen_ml, motivo, created_at, calibrado)
    values (p_central, (p_fin->>0)::bigint, (p_fin->>1)::bigint, (p_fin->>2)::int,
      (p_fin->>3)::bigint, (p_fin->>4)::int, (p_fin->>5)::bigint, (p_fin->>6)::bigint,
      (p_fin->>7)::bigint, (p_fin->>8)::int, clock_timestamp() - (p_fin->>9)::bigint * interval '1 millisecond', (p_fin->>10) = '1')
    on conflict do nothing;
  end if;

  select pg_catalog.string_agg(pg_catalog.format('%s,%s,%s,%s,%s;', revision,
    case
      when aplicada >= revision then 0
      when accion = 1 and pedida_en < clock_timestamp() - interval '12 seconds' then 0
      else accion
    end, case when revision > aplicada and accion = 1 then cantidad_orden_ml else objetivo_ml end, automatico::int, umbral), '' order by zona)
    into resumen
  from public.control_riego where central_id = p_central;
  return resumen;
end;
$$;

revoke all on function public.ordenar_riego(bigint, text, int, int, int, int) from public;
revoke all on function public.sincronizar_riego(bigint, text, jsonb, jsonb) from public;
grant execute on function public.ordenar_riego(bigint, text, int, int, int, int) to anon, authenticated;
grant execute on function public.sincronizar_riego(bigint, text, jsonb, jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
