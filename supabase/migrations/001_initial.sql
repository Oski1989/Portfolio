-- Multi-tenant CMS & Portfolio Platform Schema (Supabase / PostgreSQL)
-- Enforces strict tenant isolation via Row Level Security (RLS).

create extension if not exists "pgcrypto";

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  is_published boolean not null default false,
  onboarding_completed boolean not null default false,
  draft_data jsonb not null,
  published_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  domain text unique not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.site_users (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  auth_user_id uuid not null,
  email text not null,
  name text not null,
  role text not null check (role in ('owner', 'editor')),
  created_at timestamptz not null default now(),
  unique (site_id, email)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  title text not null,
  description text not null default '',
  image_url text not null default '',
  portfolio_category text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null,
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null,
  thumbnail_url text not null default '',
  sort_order int not null default 0,
  status text not null check (status in ('published', 'draft')) default 'draft',
  created_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  filename text not null,
  url text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.site_versions (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  version_number int not null,
  label text not null,
  snapshot jsonb not null,
  created_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  service_type text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable RLS on all tenant tables
alter table public.sites enable row level security;
alter table public.domains enable row level security;
alter table public.site_users enable row level security;
alter table public.services enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_versions enable row level security;
alter table public.contact_submissions enable row level security;

-- Helper function: checks if current authenticated user belongs to a site
create or replace function public.is_site_member(target_site_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.site_users
    where site_id = target_site_id
      and auth_user_id = auth.uid()
  );
$$;

-- Public read policies for published content
create policy "Public can read published sites" on public.sites
  for select using (is_published = true);

create policy "Public can read active services" on public.services
  for select using (is_active = true);

create policy "Public can read published portfolio" on public.portfolio_items
  for select using (status = 'published');

create policy "Public can submit contact" on public.contact_submissions
  for insert with check (true);

-- Tenant-isolated admin policies
create policy "Site members manage own site" on public.sites
  for all using (public.is_site_member(id));

create policy "Site members manage own services" on public.services
  for all using (public.is_site_member(site_id));

create policy "Site members manage own portfolio" on public.portfolio_items
  for all using (public.is_site_member(site_id));

create policy "Site members manage own media" on public.media_assets
  for all using (public.is_site_member(site_id));

create policy "Site members manage own versions" on public.site_versions
  for all using (public.is_site_member(site_id));

create policy "Site members read own contacts" on public.contact_submissions
  for select using (public.is_site_member(site_id));
