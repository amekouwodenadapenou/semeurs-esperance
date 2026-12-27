-- =============================================================================
-- Galerie photos : les photos des actions et de la vie de l'association,
-- ajoutées depuis l'administration (rubrique « Galerie »).
-- =============================================================================
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  category text not null default 'association'
    check (category in ('education', 'water', 'advocacy', 'association')),
  taken_on date,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists gallery_photos_order_idx on public.gallery_photos (sort_order, taken_on desc);

alter table public.gallery_photos enable row level security;

drop policy if exists "gallery: lecture publique" on public.gallery_photos;
create policy "gallery: lecture publique" on public.gallery_photos
  for select using (published or public.is_admin());

drop policy if exists "gallery: admin" on public.gallery_photos;
create policy "gallery: admin" on public.gallery_photos
  for all using (public.is_admin()) with check (public.is_admin());
