-- Contas de clientes (e-mail + senha com scrypt). RLS ligado e sem política: só o servidor acessa.
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  senha_hash text not null,
  nome text not null default '',
  plano text not null default 'free' check (plano in ('free', 'pro')),
  criado_em timestamptz not null default now(),
  ultimo_login timestamptz
);
alter table public.app_users enable row level security;
