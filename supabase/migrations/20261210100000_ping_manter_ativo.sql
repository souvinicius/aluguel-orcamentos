-- Mantém o projeto ativo no plano grátis do Supabase (que pausa após 7 dias com pouca
-- atividade). Um agendamento diário da Vercel chama esta função algumas vezes.
-- Faz uma leitura real numa tabela, mas só devolve um contador: não expõe dados.
create or replace function public.ping()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'ok', true,
    'em', now(),
    'equipamentos_ativos', (select count(*) from public.equipamentos where ativo)
  );
$$;

revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
