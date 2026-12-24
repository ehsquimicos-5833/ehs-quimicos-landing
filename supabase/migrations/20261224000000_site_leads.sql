-- Pedidos de demonstração vindos do site. Só a função "lead" grava aqui.
create table if not exists public.site_leads (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  nome text not null,
  empresa text not null,
  email text not null,
  whatsapp text not null,
  qtd_produtos text,
  email_enviado boolean not null default false
);
create index if not exists site_leads_criado_em_idx on public.site_leads (criado_em desc);
-- RLS ligada e sem políticas: ninguém lê nem grava com a chave pública.
alter table public.site_leads enable row level security;
revoke all on public.site_leads from anon, authenticated;
grant all on public.site_leads to service_role;
