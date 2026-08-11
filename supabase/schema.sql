-- ============================================================
-- Planificador de Contenido — esquema Supabase
-- Pegá TODO esto en: Supabase → SQL Editor → New query → Run
-- Es idempotente: se puede correr más de una vez sin romper nada.
-- ============================================================

-- 1) Tabla de entradas del calendario -------------------------
create table if not exists public.entries (
  id          text primary key,
  date        date not null,
  type        text not null default 'post',      -- 'story' | 'post'
  caption     text not null default '',
  status      text not null default 'idea',       -- 'idea' | 'ready' | 'published'
  images      jsonb not null default '[]'::jsonb,  -- array de URLs públicas
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists entries_date_idx on public.entries (date);

-- 2) Realtime: que el equipo vea los cambios al instante ------
alter publication supabase_realtime add table public.entries;

-- 3) RLS — acceso compartido para el equipo ------------------
-- Modelo simple para arrancar: cualquiera con la app (anon) puede
-- leer y escribir. Es una herramienta interna. Más adelante se puede
-- agregar login por usuario y restringir estas políticas.
alter table public.entries enable row level security;

drop policy if exists "acceso_compartido_entries" on public.entries;
create policy "acceso_compartido_entries"
  on public.entries for all
  to anon
  using (true)
  with check (true);

-- 3b) Encabezado por día (tema del día) ----------------------
create table if not exists public.day_notes (
  date        date primary key,
  header      text not null default '',
  updated_at  timestamptz not null default now()
);

alter publication supabase_realtime add table public.day_notes;

alter table public.day_notes enable row level security;

drop policy if exists "acceso_compartido_day_notes" on public.day_notes;
create policy "acceso_compartido_day_notes"
  on public.day_notes for all
  to anon
  using (true)
  with check (true);

-- 4) Storage — bucket público para las fotos -----------------
insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', true)
on conflict (id) do nothing;

drop policy if exists "fotos_lectura" on storage.objects;
create policy "fotos_lectura"
  on storage.objects for select
  to anon
  using (bucket_id = 'fotos');

drop policy if exists "fotos_subida" on storage.objects;
create policy "fotos_subida"
  on storage.objects for insert
  to anon
  with check (bucket_id = 'fotos');

drop policy if exists "fotos_borrado" on storage.objects;
create policy "fotos_borrado"
  on storage.objects for delete
  to anon
  using (bucket_id = 'fotos');
