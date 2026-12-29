create table if not exists public.market_sync_runs (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'running' check (status in ('running', 'completed', 'failed')),
  provider text not null default 'bing_web_search',
  result_count integer not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.market_external_listings (
  id uuid primary key default gen_random_uuid(),
  sync_run_id uuid references public.market_sync_runs(id) on delete set null,
  source text not null,
  source_url text not null,
  title text not null,
  snippet text,
  make text,
  model text,
  model_year integer,
  price numeric,
  currency text not null default 'KES',
  location text,
  body_type text,
  collected_at timestamptz not null default now(),
  raw_result jsonb not null default '{}'::jsonb,
  unique (source, source_url)
);

create index if not exists market_external_listings_make_model_idx on public.market_external_listings (make, model);
create index if not exists market_external_listings_collected_at_idx on public.market_external_listings (collected_at desc);

alter table public.market_sync_runs enable row level security;
alter table public.market_external_listings enable row level security;

drop policy if exists "Public can view completed market syncs" on public.market_sync_runs;
create policy "Public can view completed market syncs" on public.market_sync_runs
  for select using (status = 'completed');

drop policy if exists "Public can view external market listings" on public.market_external_listings;
create policy "Public can view external market listings" on public.market_external_listings
  for select using (true);

alter table public.market_sync_runs replica identity full;
do $$
begin
  alter publication supabase_realtime add table public.market_sync_runs;
exception when duplicate_object then null;
end $$;
