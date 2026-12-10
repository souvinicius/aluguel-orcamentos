-- Correção da fase 4: o parâmetro `orcamento_id` de salvar_orcamento tinha o mesmo
-- nome de uma coluna de orcamentos_itens ("column reference is ambiguous").
-- Renomeado para `id_orcamento` (nome de parâmetro só muda recriando a função).

drop function if exists public.salvar_orcamento(jsonb, jsonb, bigint);

create function public.salvar_orcamento(orcamento jsonb, itens jsonb, id_orcamento bigint default null)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id bigint := id_orcamento;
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
    update public.orcamentos o set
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
    where o.id = v_id;
    if not found then
      raise exception 'Orçamento nº % não encontrado.', v_id;
    end if;
    delete from public.orcamentos_itens oi where oi.orcamento_id = v_id;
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
    select 1 from public.orcamentos_itens oi
    where oi.orcamento_id = v_id
      and oi.subtotal <> round(oi.valor_unitario * oi.quantidade * v_diarias, 2)
  ) then
    raise exception 'O preço de algum equipamento mudou. Recarregue a página e confira o orçamento.';
  end if;

  select sum(oi.subtotal) into v_soma from public.orcamentos_itens oi where oi.orcamento_id = v_id;
  if round(v_soma, 2) <> v_bruto
     or round(v_bruto - round(v_bruto * v_desconto / 100, 2), 2) <> v_total then
    raise exception 'Os totais do orçamento não conferem. Recarregue a página.';
  end if;

  return v_id;
end;
$$;
revoke execute on function public.salvar_orcamento(jsonb, jsonb, bigint) from public, anon;
grant execute on function public.salvar_orcamento(jsonb, jsonb, bigint) to authenticated;

-- Versão anterior do app (chama criar_orcamento) continua funcionando.
create or replace function public.criar_orcamento(orcamento jsonb, itens jsonb)
returns bigint
language sql
security invoker
set search_path = ''
as $$ select public.salvar_orcamento(orcamento, itens, null); $$;
