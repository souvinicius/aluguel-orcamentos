import { getSupabase } from "@/lib/supabase/client";
import type { Linha, NovaLinha } from "@/lib/supabase/database.types";
import type { Equipamento } from "@/features/catalogo/api";
import { arredondarCentavos, calcularOrcamento } from "./calculo";
import type { DadosCliente, Orcamento, OrcamentoResumo } from "./types";

export interface NovoOrcamento {
  cliente: DadosCliente;
  diarias: number;
  descontoPercentual: number;
  itens: { equipamento: Equipamento; quantidade: number }[];
}

/**
 * Salva o orçamento e seus itens. Os valores são calculados aqui, pela mesma
 * função usada na tela, então o que é salvo é exatamente o que foi mostrado.
 * Retorna o id do orçamento criado.
 */
export async function salvarOrcamento(novo: NovoOrcamento): Promise<number> {
  const calculo = calcularOrcamento(
    novo.itens.map((i) => ({ ...i, precoDiaria: i.equipamento.precoDiaria })),
    novo.diarias,
    novo.descontoPercentual,
  );
  if (calculo.linhas.length === 0) {
    throw new Error("Adicione pelo menos um equipamento ao orçamento.");
  }

  const supabase = getSupabase();
  const { cliente } = novo;

  const { data: criado, error: erroOrcamento } = await supabase
    .from("orcamentos")
    .insert({
      solicitador: cliente.solicitador.trim(),
      telefone: cliente.telefone.trim() || null,
      projeto: cliente.projeto.trim() || null,
      data_saida: cliente.dataSaida,
      data_projeto: cliente.dataProjeto,
      data_devolucao: cliente.dataDevolucao,
      diarias: novo.diarias,
      desconto: novo.descontoPercentual,
      valor_bruto: calculo.valorBruto,
      valor_total: calculo.valorTotal,
    })
    .select("id")
    .single();

  if (erroOrcamento) throw new Error(`Não foi possível salvar o orçamento: ${erroOrcamento.message}`);

  const itens: NovaLinha<"orcamentos_itens">[] = calculo.linhas.map((linha) => ({
    orcamento_id: criado.id,
    equipamento_id: linha.equipamento.id,
    quantidade: linha.quantidade,
    valor_unitario: linha.precoDiaria,
    subtotal: linha.subtotal,
  }));

  const { error: erroItens } = await supabase.from("orcamentos_itens").insert(itens);
  if (erroItens) {
    // Sem transação no banco ainda (Fase 2): tenta desfazer para não deixar
    // um orçamento sem itens. Se o RLS não permitir, o erro original é o que importa.
    await supabase.from("orcamentos").delete().eq("id", criado.id);
    throw new Error(`Não foi possível salvar os itens do orçamento: ${erroItens.message}`);
  }

  return criado.id;
}

/** Converte as linhas do banco para o formato usado pelas telas e pelo PDF. */
export function montarOrcamento(
  linha: Linha<"orcamentos">,
  itens: Linha<"orcamentos_itens">[],
  nomesEquipamentos: ReadonlyMap<number, string>,
): Orcamento {
  // Valores podem vir nulos ou com sujeira de ponto flutuante em registros antigos.
  const somaItens = itens.reduce((soma, item) => soma + Number(item.subtotal), 0);
  const valorBruto = arredondarCentavos(Number(linha.valor_bruto ?? somaItens));
  const valorTotal = arredondarCentavos(Number(linha.valor_total ?? valorBruto));

  return {
    id: linha.id,
    cliente: {
      solicitador: linha.solicitador,
      telefone: linha.telefone ?? "",
      projeto: linha.projeto ?? "",
      dataSaida: linha.data_saida,
      dataProjeto: linha.data_projeto,
      dataDevolucao: linha.data_devolucao,
    },
    diarias: linha.diarias,
    descontoPercentual: Number(linha.desconto),
    itens: itens.map((item) => ({
      equipamentoId: item.equipamento_id,
      nome:
        nomesEquipamentos.get(item.equipamento_id) ??
        `Equipamento #${item.equipamento_id} (removido do catálogo)`,
      quantidade: item.quantidade,
      precoDiaria: Number(item.valor_unitario),
      subtotal: Number(item.subtotal),
    })),
    valorBruto,
    valorDesconto: arredondarCentavos(valorBruto - valorTotal),
    valorTotal,
  };
}

export async function buscarOrcamento(id: number): Promise<Orcamento> {
  const supabase = getSupabase();

  const [orcamento, itens] = await Promise.all([
    supabase.from("orcamentos").select("*").eq("id", id).maybeSingle(),
    supabase.from("orcamentos_itens").select("*").eq("orcamento_id", id),
  ]);

  if (orcamento.error) throw new Error(`Não foi possível carregar o orçamento: ${orcamento.error.message}`);
  if (!orcamento.data) throw new Error(`Orçamento #${id} não encontrado.`);
  if (itens.error) throw new Error(`Não foi possível carregar os itens: ${itens.error.message}`);

  const ids = [...new Set(itens.data.map((i) => i.equipamento_id))];
  const nomes = new Map<number, string>();
  if (ids.length > 0) {
    const { data, error } = await supabase.from("equipamentos").select("id, nome").in("id", ids);
    if (error) throw new Error(`Não foi possível carregar os equipamentos: ${error.message}`);
    for (const eq of data) nomes.set(eq.id, eq.nome);
  }

  return montarOrcamento(orcamento.data, itens.data, nomes);
}

export async function listarOrcamentos(): Promise<OrcamentoResumo[]> {
  const { data, error } = await getSupabase()
    .from("orcamentos")
    .select("id, solicitador, projeto, data_projeto, valor_total")
    .order("data_projeto", { ascending: false })
    .order("id", { ascending: false });

  if (error) throw new Error(`Não foi possível carregar o histórico: ${error.message}`);

  return data.map((o) => ({
    id: o.id,
    solicitador: o.solicitador,
    projeto: o.projeto ?? "",
    dataProjeto: o.data_projeto,
    valorTotal: Number(o.valor_total),
  }));
}
