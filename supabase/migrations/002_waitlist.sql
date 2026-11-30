create table if not exists public.waitlist (
  email text primary key,
  origem text not null default 'landing',
  criado_em timestamptz not null default now()
);
alter table public.waitlist enable row level security;
