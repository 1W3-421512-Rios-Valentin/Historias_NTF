-- ============================================================
-- Migración: encabezado por día (tema del día)
-- Pegá esto en Supabase → SQL Editor → New query → Run.
-- Idempotente: se puede correr más de una vez.
-- ============================================================

create table if not exists public.day_notes (
  date        date primary key,
  header      text not null default '',
  updated_at  timestamptz not null default now()
);

-- Realtime
alter publication supabase_realtime add table public.day_notes;

-- RLS — mismo acceso compartido que el resto
alter table public.day_notes enable row level security;

drop policy if exists "acceso_compartido_day_notes" on public.day_notes;
create policy "acceso_compartido_day_notes"
  on public.day_notes for all
  to anon
  using (true)
  with check (true);
