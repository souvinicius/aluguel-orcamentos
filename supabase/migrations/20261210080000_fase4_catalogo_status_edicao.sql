-- Fase 4: gerenciar catálogo, status do orçamento e edição de orçamento.
-- Backup antes desta migration: backup.*_fase4.

------------------------------------------------------------------------------
-- 1. Equipamentos podem ser desativados (somem do catálogo, mas o histórico fica)
------------------------------------------------------------------------------
alter table public.equipamentos
  add column ativo boolean not null default true,
  add constraint equipamentos_preco_check check (preco >= 0),
  add constraint equipamentos_nome_check check (length(trim(nome)) > 0);

------------------------------------------------------------------------------
-- 2. Status e data de edição do orçamento
------------------------------------------------------------------------------
-- Sem default na criação: orçamentos antigos ficam sem status (não sabemos o desfecho).
alter table public.orcamentos
  add column status text check (status in ('pendente', 'aprovado', 'recusado', 'concluido')),
  add column atualizado_em timestamptz;
alter table public.orcamentos alter column status set default 'pendente';

------------------------------------------------------------------------------
-- 3. Salvar orçamento (criar ou editar) numa única transação
------------------------------------------------------------------------------
create or replace function public.salvar_orcamento(orcamento jsonb, itens jsonb, orcamento_id bigint default null)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint := orcamento_id;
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

  if v_id is null then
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
    returning id into v_id;
  else
    update public.orcamentos set
      solicitador = trim(orcamento ->> 'solicitador'),
      telefone = nullif(trim(orcamento ->> 'telefone'), ''),
      projeto = nullif(trim(orcamento ->> 'projeto'), ''),
      data_saida = (orcamento ->> 'data_saida')::date,
      data_projeto = (orcamento ->> 'data_projeto')::date,
      data_devolucao = (orcamento ->> 'data_devolucao')::date,
      diarias = v_diarias,
      desconto = v_desconto,
      valor_bruto = v_bruto,
      valor_total = v_total,
      atualizado_em = now()
    where id = v_id;
    if not found then
      raise exception 'Orçamento nº % não encontrado.', v_id;
    end if;
    delete from public.orcamentos_itens where orcamento_id = v_id;
  end if;

  -- Nome, categoria e preço vêm do catálogo (não do navegador); só equipamentos ativos.
  insert into public.orcamentos_itens (
    orcamento_id, equipamento_id, nome_equipamento, categoria_equipamento,
    quantidade, valor_unitario, subtotal
  )
  select v_id, e.id, e.nome, e.categoria,
         (i ->> 'quantidade')::int, e.preco, (i ->> 'subtotal')::numeric
  from jsonb_array_elements(itens) i
  join public.equipamentos e on e.id = (i ->> 'equipamento_id')::bigint and e.ativo;

  get diagnostics v_qtd_itens = row_count;
  if v_qtd_itens <> jsonb_array_length(itens) then
    raise exception 'Algum equipamento não está mais disponível no catálogo. Recarregue a página.';
  end if;

  if exists (
    select 1 from public.orcamentos_itens
    where orcamento_id = v_id
      and subtotal <> round(valor_unitario * quantidade * v_diarias, 2)
  ) then
    raise exception 'O preço de algum equipamento mudou. Recarregue a página e confira o orçamento.';
  end if;

  select sum(subtotal) into v_soma from public.orcamentos_itens where orcamento_id = v_id;
  if round(v_soma, 2) <> v_bruto
     or round(v_bruto - round(v_bruto * v_desconto / 100, 2), 2) <> v_total then
    raise exception 'Os totais do orçamento não conferem. Recarregue a página.';
  end if;

  return v_id;
end;
$$;
revoke execute on function public.salvar_orcamento(jsonb, jsonb, bigint) from public, anon;
grant execute on function public.salvar_orcamento(jsonb, jsonb, bigint) to authenticated;

-- Mantida para a versão anterior do app continuar funcionando durante o deploy.
create or replace function public.criar_orcamento(orcamento jsonb, itens jsonb)
returns bigint
language sql
security invoker
set search_path = ''
as $$ select public.salvar_orcamento(orcamento, itens, null); $$;
