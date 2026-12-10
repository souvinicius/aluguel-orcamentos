import { createClient } from "@supabase/supabase-js";

/**
 * Mantém o projeto do Supabase ativo.
 *
 * O plano grátis pausa o projeto depois de 7 dias com pouca atividade no banco
 * (e o site para de funcionar até alguém clicar em "Resume project"). Segundo o
 * Supabase, algumas consultas por dia bastam para evitar isso. O agendamento em
 * vercel.json chama esta rota uma vez por dia; ela faz algumas consultas reais.
 *
 * Se a variável CRON_SECRET existir na Vercel, só o agendamento consegue chamar.
 */
export const dynamic = "force-dynamic";

const CONSULTAS_POR_EXECUCAO = 3;

export async function GET(request: Request) {
  const segredo = process.env.CRON_SECRET;
  if (segredo && request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return Response.json({ ok: false, erro: "não autorizado" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) {
    return Response.json({ ok: false, erro: "Supabase não configurado" }, { status: 500 });
  }

  const supabase = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
  const respostas: unknown[] = [];
  const erros: string[] = [];

  for (let i = 0; i < CONSULTAS_POR_EXECUCAO; i++) {
    const { data, error } = await supabase.rpc("ping");
    if (error) erros.push(error.message);
    else respostas.push(data);
  }

  const ok = erros.length === 0;
  if (!ok) console.error("[manter-ativo] falha ao consultar o Supabase:", erros);

  // 503 deixa a falha visível nos logs da Vercel (ex.: projeto já pausado).
  return Response.json(
    { ok, consultas: respostas.length, ultima: respostas.at(-1) ?? null, erros },
    { status: ok ? 200 : 503 },
  );
}
