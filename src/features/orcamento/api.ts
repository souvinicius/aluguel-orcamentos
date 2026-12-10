import { getSupabase } from "@/lib/supabase/client";
import type { Linha } from "@/lib/supabase/database.types";
import type { Equipamento } from "@/features/catalogo/api";
import { arredondarCentavos, calcularOrcamento } from "./calculo";
import { lerStatus, type StatusOrcamento } from "./status";
import type { DadosCliente, Orcamento, OrcamentoResumo } from "./types";

export interface NovoOrcamento {
  cliente: DadosCliente;
  diarias: number;
  descontoPercentual: number;
  itens: { equipamento: Equipamento; quantidade: number }[];
}

/** Monta os parâmetros da função `salvar_orcamento` do banco. Função pura (testável). */
export function parametrosSalvarOrcamento(novo: NovoOrcamento) {
  const calculo = calcularOrcamento(
    novo.itens.map((i) => ({ ...i, precoDiaria: i.equipamento.precoDiaria })),
    novo.diarias,
    novo.descontoPercentual,
  );
  if (calculo.linhas.length === 0) {
    throw new Error("Adicione pelo menos um equipamento ao orçamento.");
  }

  const { cliente } = novo;
  return {
    orcamento: {
      solicitador: cliente.solicitador.trim(),
      telefone: cliente.telefone.trim(),
      projeto: cliente.projeto.trim(),
      data_saida: cliente.dataSaida,
      data_projeto: cliente.dataProjeto,
      data_devolucao: cliente.dataDevolucao,
      diarias: novo.diarias,
      desconto: novo.descontoPercentual,
      valor_bruto: calculo.valorBruto,
      valor_total: calculo.valorTotal,
    },
    itens: calculo.linhas.map((linha) => ({
      equipamento_id: linha.equipamento.id,
      quantidade: linha.quantidade,
      subtotal: linha.subtotal,
    })),
  };
}

/**
 * Cria (sem `idOrcamento`) ou edita (com `idOrcamento`) um orçamento e seus itens,
 * numa única transação no banco (função `salvar_orcamento`). O banco confere preços
 * e totais antes de gravar. Retorna o id do orçamento.
 */
export async function salvarOrcamento(novo: NovoOrcamento, idOrcamento?: number): Promise<number> {
  const { data, error } = await getSupabase().rpc("salvar_orcamento", {
    ...parametrosSalvarOrcamento(novo),
    id_orcamento: idOrcamento,
  });
  if (error) throw new Error(`Não foi possível salvar o orçamento: ${error.message}`);
  return data;
}

/** Converte as linhas do banco para o formato usado pelas telas e pelo PDF. */
export function montarOrcamento(linha: Linha<"orcamentos">, itens: Linha<"orcamentos_itens">[]): Orcamento {
  // Registros antigos podem ter sujeira de ponto flutuante.
  const valorBruto = arredondarCentavos(Number(linha.valor_bruto));
  const valorTotal = arredondarCentavos(Number(linha.valor_total));

  return {
    id: linha.id,
    status: lerStatus(linha.status),
    criadoEm: linha.criado_em,
    atualizadoEm: linha.atualizado_em,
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
    itens: [...itens]
      .sort((a, b) => a.id - b.id)
      .map((item) => ({
        id: item.id,
        equipamentoId: item.equipamento_id,
        nome: item.nome_equipamento,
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
  if (!orcamento.data) throw new Error(`Orçamento nº ${id} não encontrado.`);
  if (itens.error) throw new Error(`Não foi possível carregar os itens: ${itens.error.message}`);

  return montarOrcamento(orcamento.data, itens.data);
}

export async function listarOrcamentos(): Promise<OrcamentoResumo[]> {
  const { data, error } = await getSupabase()
    .from("orcamentos")
    .select("id, solicitador, projeto, data_projeto, valor_total, status")
    .order("data_projeto", { ascending: false })
    .order("id", { ascending: false });

  if (error) throw new Error(`Não foi possível carregar o histórico: ${error.message}`);

  return data.map((o) => ({
    id: o.id,
    solicitador: o.solicitador,
    projeto: o.projeto ?? "",
    dataProjeto: o.data_projeto,
    valorTotal: arredondarCentavos(Number(o.valor_total)),
    status: lerStatus(o.status),
  }));
}

export async function definirStatusOrcamento(id: number, status: StatusOrcamento): Promise<void> {
  const { error } = await getSupabase().from("orcamentos").update({ status }).eq("id", id);
  if (error) throw new Error(`Não foi possível mudar o status: ${error.message}`);
}

/** Exclui o orçamento e seus itens (os itens saem junto, em cascata). */
export async function excluirOrcamento(id: number): Promise<void> {
  const { error, count } = await getSupabase().from("orcamentos").delete({ count: "exact" }).eq("id", id);
  if (error) throw new Error(`Não foi possível excluir o orçamento: ${error.message}`);
  if (count === 0) throw new Error(`Orçamento nº ${id} não encontrado.`);
}
