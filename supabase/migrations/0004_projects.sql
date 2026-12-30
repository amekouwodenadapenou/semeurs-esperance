-- =============================================================================
-- Nos projets réalisés : chaque réalisation (salle de classe, forage, action
-- de sensibilisation...) est ajoutée depuis l'administration (rubrique « Projets réalisés »).
-- =============================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'education'
    check (category in ('education', 'water', 'advocacy', 'association')),
  summary text,
  description text,
  location text,
  completed_on date,
  beneficiaries text,
  image_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists projects_order_idx on public.projects (sort_order, completed_on desc);

alter table public.projects enable row level security;

drop policy if exists "projects: lecture publique" on public.projects;
create policy "projects: lecture publique" on public.projects
  for select using (published or public.is_admin());

drop policy if exists "projects: admin" on public.projects;
create policy "projects: admin" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());
