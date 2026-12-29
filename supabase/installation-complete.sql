-- =============================================================================
-- INSTALLATION COMPLÈTE — Semeurs d'Espérance
-- À coller en une seule fois dans Supabase : SQL Editor → New query → Run.
-- Contient, dans l'ordre : 0001_schema.sql, 0002_seed.sql, 0003_gallery.sql.
-- =============================================================================

-- >>> supabase/migrations/0001_schema.sql
-- =============================================================================
-- Semeurs d'Espérance — schéma de la base de données
-- À exécuter une seule fois dans Supabase : SQL Editor > New query > Run.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Administrateurs
-- -----------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Mise à jour automatique de updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Textes du site (surcharge des fichiers de traduction, clé par clé)
-- -----------------------------------------------------------------------------
create table if not exists public.site_content (
  key text not null,
  locale text not null default 'fr',
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (key, locale)
);
create trigger site_content_touch before update on public.site_content
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Actions (Éducation, Eau potable, Sensibilisation…)
-- -----------------------------------------------------------------------------
create table if not exists public.actions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('education', 'water', 'advocacy')),
  tag text,
  title text not null,
  summary text not null default '',
  description text not null default '',
  image_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger actions_touch before update on public.actions
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Actualités et événements
-- -----------------------------------------------------------------------------
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null default 'article' check (kind in ('article', 'event')),
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  published_at timestamptz not null default now(),
  event_date timestamptz,
  location text,
  illustration text not null default 'hope',
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger news_touch before update on public.news
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
-- Équipe et partenaires
-- -----------------------------------------------------------------------------
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  photo_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  logo_url text,
  website text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Messages reçus (formulaire de contact)
-- -----------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'nouveau' check (status in ('nouveau', 'lu', 'traité')),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Candidatures bénévoles / demandes d'adhésion (formulaire public)
-- -----------------------------------------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('benevole', 'membre')),
  category text check (category in ('actif', 'bienfaiteur')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  city text,
  interests text[] not null default '{}',
  availability text,
  message text,
  status text not null default 'nouveau' check (status in ('nouveau', 'contacté', 'accepté', 'refusé')),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Adhérents
-- -----------------------------------------------------------------------------
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  phone text,
  category text not null default 'actif' check (category in ('fondateur', 'actif', 'bienfaiteur', 'honneur')),
  joined_at date not null default current_date,
  status text not null default 'actif' check (status in ('actif', 'inactif')),
  notes text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Paiements (dons, cotisations, droits d'entrée…) et reçus
-- -----------------------------------------------------------------------------
create table if not exists public.receipt_counters (
  year int primary key,
  last_number int not null default 0
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  receipt_number text unique,
  kind text not null default 'don' check (kind in ('don', 'cotisation', 'droit_entree', 'autre')),
  payer_name text not null,
  payer_email text,
  amount numeric(14, 2) not null check (amount > 0),
  currency text not null default 'FCFA',
  method text not null default 'especes'
    check (method in ('especes', 'tmoney', 'flooz', 'virement', 'cheque', 'autre')),
  reason text not null default '',
  paid_at date not null default current_date,
  member_id uuid references public.members (id) on delete set null,
  receipt_path text,
  receipt_generated_at timestamptz,
  email_sent_at timestamptz,
  notes text,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now()
);

-- Numéro de reçu unique et séquentiel par année : SE-2026-0001, SE-2026-0002…
-- Le compteur est verrouillé ligne par ligne : deux enregistrements simultanés
-- ne peuvent pas obtenir le même numéro.
create or replace function public.assign_receipt_number()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  y int := extract(year from coalesce(new.paid_at, current_date))::int;
  n int;
begin
  if new.receipt_number is not null then
    return new;
  end if;
  insert into public.receipt_counters (year, last_number) values (y, 1)
  on conflict (year) do update set last_number = receipt_counters.last_number + 1
  returning last_number into n;
  new.receipt_number := format('SE-%s-%s', y, lpad(n::text, 4, '0'));
  return new;
end;
$$;

create trigger payments_receipt_number before insert on public.payments
  for each row execute function public.assign_receipt_number();

-- Un numéro de reçu ne change jamais une fois attribué.
create or replace function public.lock_receipt_number()
returns trigger language plpgsql as $$
begin
  if old.receipt_number is not null and new.receipt_number is distinct from old.receipt_number then
    raise exception 'Le numéro de reçu ne peut pas être modifié';
  end if;
  return new;
end;
$$;
create trigger payments_lock_number before update on public.payments
  for each row execute function public.lock_receipt_number();

create index if not exists payments_paid_at_idx on public.payments (paid_at desc);
create index if not exists news_published_idx on public.news (published, published_at desc);

-- =============================================================================
-- Sécurité : Row Level Security
-- =============================================================================
alter table public.admins enable row level security;
alter table public.site_content enable row level security;
alter table public.actions enable row level security;
alter table public.news enable row level security;
alter table public.team_members enable row level security;
alter table public.partners enable row level security;
alter table public.messages enable row level security;
alter table public.applications enable row level security;
alter table public.members enable row level security;
alter table public.payments enable row level security;
alter table public.receipt_counters enable row level security;

-- Admins : chacun peut vérifier son propre statut
create policy "admins: lecture de soi" on public.admins for select using (user_id = auth.uid());

-- Contenus publics : lecture par tous (éléments publiés), écriture admin
create policy "site_content: lecture publique" on public.site_content for select using (true);
create policy "site_content: admin" on public.site_content for all using (public.is_admin()) with check (public.is_admin());

create policy "actions: lecture publique" on public.actions for select using (published or public.is_admin());
create policy "actions: admin" on public.actions for all using (public.is_admin()) with check (public.is_admin());

create policy "news: lecture publique" on public.news for select using (published or public.is_admin());
create policy "news: admin" on public.news for all using (public.is_admin()) with check (public.is_admin());

create policy "team: lecture publique" on public.team_members for select using (published or public.is_admin());
create policy "team: admin" on public.team_members for all using (public.is_admin()) with check (public.is_admin());

create policy "partners: lecture publique" on public.partners for select using (published or public.is_admin());
create policy "partners: admin" on public.partners for all using (public.is_admin()) with check (public.is_admin());

-- Formulaires publics : tout le monde peut envoyer, seuls les admins lisent
create policy "messages: envoi public" on public.messages for insert with check (status = 'nouveau');
create policy "messages: admin" on public.messages for all using (public.is_admin()) with check (public.is_admin());

create policy "applications: envoi public" on public.applications for insert with check (status = 'nouveau');
create policy "applications: admin" on public.applications for all using (public.is_admin()) with check (public.is_admin());

-- Données privées : admins uniquement
create policy "members: admin" on public.members for all using (public.is_admin()) with check (public.is_admin());
create policy "payments: admin" on public.payments for all using (public.is_admin()) with check (public.is_admin());
create policy "receipt_counters: admin" on public.receipt_counters for select using (public.is_admin());

-- =============================================================================
-- Stockage : images publiques (media) et reçus privés (receipts)
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true), ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "media: lecture publique" on storage.objects for select using (bucket_id = 'media');
create policy "media: admin écrit" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media: admin modifie" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media: admin supprime" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

create policy "receipts: admin lit" on storage.objects for select using (bucket_id = 'receipts' and public.is_admin());
create policy "receipts: admin écrit" on storage.objects for insert with check (bucket_id = 'receipts' and public.is_admin());
create policy "receipts: admin modifie" on storage.objects for update using (bucket_id = 'receipts' and public.is_admin());

-- >>> supabase/migrations/0002_seed.sql
-- =============================================================================
-- Données de départ : uniquement les informations fournies par l'association.
-- Tout reste modifiable depuis l'espace administrateur.
-- =============================================================================

insert into public.actions (slug, category, tag, title, summary, description, sort_order) values
('education', 'education', '(ODD 4) Objectif ONU : éducation de qualité', 'Éducation',
 'Construire des salles de classe, fournir le matériel scolaire, aider aux frais de scolarité et accompagner les élèves par le soutien scolaire.',
 'Dans les zones reculées, trop d''enfants apprennent dans des abris de fortune, sans fournitures, ou quittent l''école faute de pouvoir payer leur scolarité. Nous construisons des salles de classe, distribuons des fournitures scolaires, aidons les familles à régler les frais de scolarité et organisons du soutien scolaire pour que chaque élève puisse aller au bout de son parcours.',
 1),
('eau-potable', 'water', '(ODD 6) Objectif ONU : eau potable', 'Eau potable',
 'Réaliser des forages dans les zones qui en manquent, pour que chaque famille ait accès à une eau saine, près de chez elle.',
 'L''accès à l''eau potable conditionne la santé, l''hygiène et la scolarité des enfants, souvent chargés de la corvée d''eau. Nous construisons des forages dans les communautés qui en sont privées, pour offrir une eau saine, accessible et durable.',
 2),
('sensibilisation', 'advocacy', 'Plaidoyer', 'Sensibilisation',
 'Défendre l''éducation et les droits des enfants démunis, en partenariat avec les écoles et les communautés.',
 'Avec les écoles, nous menons des actions de sensibilisation et de plaidoyer pour l''éducation et les droits des enfants démunis : informer les familles, mobiliser les communautés et faire entendre la voix de ceux qu''on oublie.',
 3)
on conflict (slug) do nothing;

insert into public.news (slug, kind, title, excerpt, body, published_at, illustration) values
('naissance-semeurs-esperance', 'article', 'Naissance de Semeurs d''Espérance',
 'Le 3 novembre 2025, à Lomé, l''Assemblée générale constitutive a donné vie à notre association, autour d''une devise : Foi – Action – Vivre ensemble.',
 'Le 3 novembre 2025, à Lomé, l''Assemblée générale constitutive a donné naissance à Semeurs d''Espérance, sur la base de statuts datés du 1er novembre 2025. Ses fondateurs ont voulu une communauté d''action inspirée par la foi, ouverte à tous, pour rendre l''éducation et l''eau potable accessibles aux jeunes et aux communautés défavorisées.',
 '2025-11-03', 'education'),
('declaration-association', 'article', 'Déclaration officielle de l''association',
 'Le 5 novembre 2025, la déclaration de Semeurs d''Espérance a été déposée auprès du Ministère de l''Administration territoriale.',
 'Le 5 novembre 2025, la déclaration de Semeurs d''Espérance a été déposée auprès du Ministère de l''Administration territoriale. L''association, à but non lucratif et de droit togolais, a son siège à Lomé, quartier Agbalépédogan (Commune Golfe 4).',
 '2025-11-05', 'hope')
on conflict (slug) do nothing;

insert into public.team_members (name, role, sort_order) values
('TCHALA Hèzou Pyabalo Gerard', 'Président', 1),
('EGAH Amèvi Benjamin', 'Vice-président(e)', 2),
('GBENADE Edoh Koffi Severin', 'Secrétaire', 3),
('MANDJE Déafon Raphael', 'Organisateur et Trésorier', 4),
('Germaine Adjanou Esse', 'Trésorière et organisatrice adjointe', 5);

-- >>> supabase/migrations/0003_gallery.sql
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
