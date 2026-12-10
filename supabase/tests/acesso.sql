-- Teste das regras de acesso (Fase 2). Não grava nada: cada caso roda num
-- sub-bloco que termina em exceção, desfazendo o que fez.
--   pnpm db -f supabase/tests/acesso.sql
create temp table resultado_teste (caso text, esperado text, obtido text) on commit drop;

do $$
declare n int;
begin
  begin
    insert into auth.users (id, email, aud, role)
      values (gen_random_uuid(), 'jonatascirilo@hotmail.com', 'authenticated', 'authenticated');
    raise exception 'cadastro aceito';
  exception when others then
    insert into resultado_teste values ('cadastro de e-mail autorizado', 'cadastro aceito', sqlerrm);
  end;

  begin
    insert into auth.users (id, email, aud, role)
      values (gen_random_uuid(), 'intruso@exemplo.com', 'authenticated', 'authenticated');
    raise exception 'cadastro aceito';
  exception when others then
    insert into resultado_teste values ('cadastro de e-mail fora da lista', 'E-mail não autorizado a usar o sistema.', sqlerrm);
  end;

  begin
    perform set_config('request.jwt.claims', '{"email":"jviniciusjrr@gmail.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    select count(*) into n from public.orcamentos;
    raise exception 'vê % orçamentos', n;
  exception when others then
    insert into resultado_teste values ('leitura: usuário autorizado', 'vê todos', sqlerrm);
  end;

  begin
    perform set_config('request.jwt.claims', '{"email":"intruso@exemplo.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    select count(*) into n from public.orcamentos;
    raise exception 'vê % orçamentos', n;
  exception when others then
    insert into resultado_teste values ('leitura: logado fora da lista', 'vê 0 orçamentos', sqlerrm);
  end;

  begin
    execute 'set local role anon';
    select count(*) into n from public.orcamentos;
    raise exception 'vê % orçamentos', n;
  exception when others then
    insert into resultado_teste values ('leitura: sem login', 'permission denied', sqlerrm);
  end;

  begin
    perform set_config('request.jwt.claims', '{"email":"intruso@exemplo.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    perform public.criar_orcamento(
      '{"solicitador":"X","data_saida":"2026-12-10","data_projeto":"2026-12-10","data_devolucao":"2026-12-11","diarias":1,"desconto":0,"valor_bruto":35,"valor_total":35}'::jsonb,
      '[{"equipamento_id":50,"quantidade":1,"subtotal":35}]'::jsonb);
    raise exception 'criou orçamento';
  exception when others then
    insert into resultado_teste values ('criar: logado fora da lista', 'Acesso negado.', sqlerrm);
  end;

  begin
    perform set_config('request.jwt.claims', '{"email":"jviniciusjrr@gmail.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    perform public.criar_orcamento(
      '{"solicitador":"X","data_saida":"2026-12-10","data_projeto":"2026-12-10","data_devolucao":"2026-12-11","diarias":2,"desconto":10,"valor_bruto":210,"valor_total":189}'::jsonb,
      '[{"equipamento_id":50,"quantidade":3,"subtotal":210}]'::jsonb);
    raise exception 'criou orçamento';
  exception when others then
    insert into resultado_teste values ('criar: autorizado, valores certos', 'criou orçamento', sqlerrm);
  end;

  begin
    perform set_config('request.jwt.claims', '{"email":"jviniciusjrr@gmail.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    perform public.criar_orcamento(
      '{"solicitador":"X","data_saida":"2026-12-10","data_projeto":"2026-12-10","data_devolucao":"2026-12-11","diarias":2,"desconto":0,"valor_bruto":999,"valor_total":999}'::jsonb,
      '[{"equipamento_id":50,"quantidade":3,"subtotal":999}]'::jsonb);
    raise exception 'criou orçamento';
  exception when others then
    insert into resultado_teste values ('criar: preço adulterado', 'O preço de algum equipamento mudou...', sqlerrm);
  end;
  -- Fase 4: edição, equipamento desativado e status
  begin
    perform set_config('request.jwt.claims', '{"email":"jviniciusjrr@gmail.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    perform public.salvar_orcamento(
      '{"solicitador":"Editado","data_saida":"2026-12-10","data_projeto":"2026-12-10","data_devolucao":"2026-12-11","diarias":1,"desconto":0,"valor_bruto":35,"valor_total":35}'::jsonb,
      '[{"equipamento_id":50,"quantidade":1,"subtotal":35}]'::jsonb,
      (select min(id) from public.orcamentos));
    select count(*) into n from public.orcamentos_itens where orcamento_id = (select min(id) from public.orcamentos);
    raise exception 'editou; agora com % item', n;
  exception when others then
    insert into resultado_teste values ('editar: troca dados e itens', 'editou; agora com 1 item', sqlerrm);
  end;

  begin
    update public.equipamentos set ativo = false where id = 50;
    perform set_config('request.jwt.claims', '{"email":"jviniciusjrr@gmail.com","role":"authenticated"}', true);
    execute 'set local role authenticated';
    perform public.salvar_orcamento(
      '{"solicitador":"X","data_saida":"2026-12-10","data_projeto":"2026-12-10","data_devolucao":"2026-12-11","diarias":1,"desconto":0,"valor_bruto":35,"valor_total":35}'::jsonb,
      '[{"equipamento_id":50,"quantidade":1,"subtotal":35}]'::jsonb);
    raise exception 'criou orçamento';
  exception when others then
    insert into resultado_teste values ('criar: equipamento desativado', 'Algum equipamento não está mais disponível...', sqlerrm);
  end;

  begin
    update public.orcamentos set status = 'qualquer' where id = (select min(id) from public.orcamentos);
    raise exception 'aceitou';
  exception when others then
    insert into resultado_teste values ('status inválido', 'violates check constraint', sqlerrm);
  end;
end $$;

select caso, esperado, obtido from resultado_teste;
