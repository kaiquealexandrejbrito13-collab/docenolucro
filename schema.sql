create table if not exists public.subscribers (
  email text primary key,
  status text not null default 'active',
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);
alter table public.subscribers add column if not exists plano text;

create table if not exists public.payments (
  transaction_id text primary key,
  email text not null,
  plano text not null,
  valor numeric(10,2) not null,
  paid_at timestamptz not null default now()
);
create table if not exists public.webhook_events (
  id bigint generated always as identity primary key,
  payload jsonb not null,
  result text,
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;

-- grava o pagamento uma única vez e soma o período do plano
create or replace function public.registrar_pagamento(p_tx text, p_email text, p_valor numeric)
returns text language plpgsql set search_path = '' as $$
declare m int; nome text;
begin
  case p_valor
    when 47.90 then m := 1;  nome := 'mensal';
    when 197   then m := 6;  nome := 'semestral';
    when 297   then m := 12; nome := 'anual';
    else return 'valor desconhecido';
  end case;
  insert into public.payments (transaction_id, email, plano, valor)
    values (p_tx, lower(p_email), nome, p_valor) on conflict do nothing;
  if not found then return 'repetido'; end if;
  insert into public.subscribers as s (email, plano, expires_at)
    values (lower(p_email), nome, now() + make_interval(months => m))
  on conflict (email) do update set
    plano = nome, status = 'active', updated_at = now(),
    expires_at = case when s.status = 'active' then greatest(s.expires_at, now()) else now() end
                 + make_interval(months => m);
  return 'liberado';
end $$;
revoke execute on function public.registrar_pagamento(text, text, numeric) from public, anon, authenticated;
grant execute on function public.registrar_pagamento(text, text, numeric) to service_role;
