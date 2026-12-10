-- Fase 2: acesso restrito, RLS, snapshot dos itens e salvamento atômico.
-- Backup dos dados anteriores: schema `backup` (tabelas *_20261210).

------------------------------------------------------------------------------
-- 1. Lista de e-mails autorizados
------------------------------------------------------------------------------
create table public.usuarios_autorizados (
  email text primary key check (email = lower(email)),
  criado_em timestamptz not null default now()
);
alter table public.usuarios_autorizados enable row level security;
-- Sem policies: só é lida pelas funções abaixo (security definer).

insert into public.usuarios_autorizados (email) values
  ('jviniciusjrr@gmail.com'),
  ('jonatascirilo@hotmail.com');

create or replace function public.usuario_autorizado()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.usuarios_autorizados u
    where u.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke execute on function public.usuario_autorizado() from public, anon;
grant execute on function public.usuario_autorizado() to authenticated;

------------------------------------------------------------------------------
-- 2. Só e-mails da lista conseguem criar conta
------------------------------------------------------------------------------
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create or replace function privado.validar_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or not exists (
    select 1 from public.usuarios_autorizados u where u.email = lower(new.email)
  ) then
    raise exception 'E-mail não autorizado a usar o sistema.';
  end if;
  return new;
end;
$$;

create trigger validar_novo_usuario
  before insert on auth.users
  for each row execute function privado.validar_novo_usuario();

------------------------------------------------------------------------------
-- 3. RLS: só usuários autorizados leem/escrevem
------------------------------------------------------------------------------
drop policy if exists "Enable read access for all users" on public.equipamentos;
drop policy if exists "Enable read access for all users" on public.orcamentos;
drop policy if exists "Enable insert for authenticated users only" on public.orcamentos;
drop policy if exists "Enable read access for all users" on public.orcamentos_itens;
drop policy if exists "Enable insert for authenticated users only" on public.orcamentos_itens;

revoke all on public.equipamentos, public.orcamentos, public.orcamentos_itens, public.usuarios_autorizados from anon;

create policy "autorizados gerenciam equipamentos" on public.equipamentos
  for all to authenticated
  using ((select public.usuario_autorizado()))
  with check ((select public.usuario_autorizado()));

create policy "autorizados gerenciam orcamentos" on public.orcamentos
  for all to authenticated
  using ((select public.usuario_autorizado()))
  with check ((select public.usuario_autorizado()));

create policy "autorizados gerenciam itens" on public.orcamentos_itens
  for all to authenticated
  using ((select public.usuario_autorizado()))
  with check ((select public.usuario_autorizado()));

------------------------------------------------------------------------------
-- 4. Itens guardam nome/categoria do equipamento (histórico fiel)
------------------------------------------------------------------------------
alter table public.orcamentos_itens
  add column nome_equipamento text,
  add column categoria_equipamento text;

update public.orcamentos_itens i
set nome_equipamento = e.nome, categoria_equipamento = e.categoria
from public.equipamentos e
where e.id = i.equipamento_id;

update public.orcamentos_itens
set nome_equipamento = 'Equipamento #' || equipamento_id
where nome_equipamento is null;

alter table public.orcamentos_itens
  alter column nome_equipamento set not null,
  alter column equipamento_id drop not null;

-- Excluir um equipamento do catálogo não apaga nem quebra orçamentos antigos.
alter table public.orcamentos_itens
  drop constraint orcamentos_itens_equipamento_id_fkey,
  add constraint orcamentos_itens_equipamento_id_fkey
    foreign key (equipamento_id) references public.equipamentos (id) on delete set null,
  drop constraint orcamentos_itens_orcamento_id_fkey,
  add constraint orcamentos_itens_orcamento_id_fkey
    foreign key (orcamento_id) references public.orcamentos (id) on delete cascade;

create index if not exists orcamentos_itens_orcamento_id_idx on public.orcamentos_itens (orcamento_id);
create index if not exists orcamentos_itens_equipamento_id_idx on public.orcamentos_itens (equipamento_id);

------------------------------------------------------------------------------
-- 5. Orçamentos: limpeza de valores, metadados e regras
------------------------------------------------------------------------------
update public.orcamentos
set valor_total = round(valor_total, 2), valor_bruto = round(valor_bruto, 2);

update public.orcamentos set desconto = 0 where desconto is null;

alter table public.orcamentos
  alter column desconto set default 0,
  alter column desconto set not null,
  alter column valor_bruto set not null,
  alter column valor_total set not null,
  add constraint orcamentos_diarias_check check (diarias >= 1),
  add constraint orcamentos_desconto_check check (desconto between 0 and 100);

-- Sem default na criação da coluna: orçamentos antigos ficam com null (data desconhecida).
alter table public.orcamentos
  add column criado_em timestamptz,
  add column criado_por uuid references auth.users (id) on delete set null;
alter table public.orcamentos
  alter column criado_em set default now(),
  alter column criado_por set default auth.uid();

------------------------------------------------------------------------------
-- 6. Salvamento atômico (tudo ou nada) com conferência dos valores
------------------------------------------------------------------------------
create or replace function public.criar_orcamento(orcamento jsonb, itens jsonb)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  novo_id bigint;
  v_diarias int := (orcamento ->> 'diarias')::int;
  v_desconto numeric := coalesce((orcamento ->> 'desconto')::numeric, 0);
  v_bruto numeric := (orcamento ->> 'valor_bruto')::numeric;
  v_total numeric := (orcamento ->> 'valor_total')::numeric;
  v_soma numeric;
  v_qtd_itens int;
begin
  if not public.usuario_autorizado() then
    raise exception 'Acesso negado.' using errcode = '42501';
  end if;
  if jsonb_typeof(itens) <> 'array' or jsonb_array_length(itens) = 0 then
    raise exception 'O orçamento precisa ter pelo menos um equipamento.';
  end if;

  insert into public.orcamentos (
    solicitador, telefone, projeto, data_saida, data_projeto, data_devolucao,
    diarias, desconto, valor_bruto, valor_total
  ) values (
    trim(orcamento ->> 'solicitador'),
    nullif(trim(orcamento ->> 'telefone'), ''),
    nullif(trim(orcamento ->> 'projeto'), ''),
    (orcamento ->> 'data_saida')::date,
    (orcamento ->> 'data_projeto')::date,
    (orcamento ->> 'data_devolucao')::date,
    v_diarias, v_desconto, v_bruto, v_total
  )
  returning id into novo_id;

  -- Nome, categoria e preço vêm do catálogo (não do navegador).
  insert into public.orcamentos_itens (
    orcamento_id, equipamento_id, nome_equipamento, categoria_equipamento,
    quantidade, valor_unitario, subtotal
  )
  select novo_id, e.id, e.nome, e.categoria,
         (i ->> 'quantidade')::int, e.preco, (i ->> 'subtotal')::numeric
  from jsonb_array_elements(itens) i
  join public.equipamentos e on e.id = (i ->> 'equipamento_id')::bigint;

  get diagnostics v_qtd_itens = row_count;
  if v_qtd_itens <> jsonb_array_length(itens) then
    raise exception 'Algum equipamento não existe mais no catálogo. Recarregue a página.';
  end if;

  if exists (
    select 1 from public.orcamentos_itens
    where orcamento_id = novo_id
      and subtotal <> round(valor_unitario * quantidade * v_diarias, 2)
  ) then
    raise exception 'O preço de algum equipamento mudou. Recarregue a página e confira o orçamento.';
  end if;

  select sum(subtotal) into v_soma from public.orcamentos_itens where orcamento_id = novo_id;
  if round(v_soma, 2) <> v_bruto
     or round(v_bruto - round(v_bruto * v_desconto / 100, 2), 2) <> v_total then
    raise exception 'Os totais do orçamento não conferem. Recarregue a página.';
  end if;

  return novo_id;
end;
$$;
revoke execute on function public.criar_orcamento(jsonb, jsonb) from public, anon;
grant execute on function public.criar_orcamento(jsonb, jsonb) to authenticated;
