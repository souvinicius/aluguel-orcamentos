// src/hooks/useOrcamentos.ts
import { getSupabaseClient } from "../lib/supabaseClient";

const supabase = getSupabaseClient();

interface Orcamento {
  solicitador: string;
  telefone?: string;
  projeto?: string;
  data_projeto: string;
  data_saida: string;
  data_devolucao: string;
  diarias: number;
  desconto: number;
  valor_total: number;
  valor_bruto: number;
}

interface OrcamentoItem {
  equipamento_id: number;
  quantidade: number;
  valor_unitario: number;
  subtotal: number;
}

export const listarOrcamentoCompleto = async (id: number) => {
  const { data, error } = await supabase
    .from("orcamentos")
    .select(
      `
      *,
      orcamentos_itens (
        equipamento_id, quantidade, valor_unitario, subtotal
      )
    `,
    )
    .eq("id", id)
    .single();

  if (error) {
    console.error("Erro ao buscar orçamento completo:", error);
    return null;
  }
  return data;
};

export const listarOrcamentos = async () => {
  const { data, error } = await supabase
    .from("orcamentos")
    .select("id, solicitador, projeto, data_projeto, valor_total")
    .order("data_projeto", { ascending: false });

  if (error) {
    console.error("Erro ao listar orçamentos:", error);
    return [];
  }

  return data;
};

export const salvarOrcamento = async (
  orcamento: Orcamento,
  itens: OrcamentoItem[],
) => {
  const { data: insertedOrc, error: orcError } = await supabase
    .from("orcamentos")
    .insert([orcamento])
    .select("id") // importante pra pegar o id recém criado
    .single();

  if (orcError) {
    console.error("Erro ao salvar orçamento:", orcError);
    return null;
  }

  const orcamentoId = insertedOrc.id;

  // Prepara itens com o ID do orçamento
  const itensComOrcamento = itens.map((item) => ({
    ...item,
    orcamento_id: orcamentoId,
  }));

  const { error: itensError } = await supabase
    .from("orcamentos_itens")
    .insert(itensComOrcamento);

  if (itensError) {
    console.error("Erro ao salvar itens:", itensError);
    return null;
  }

  return orcamentoId;
};
