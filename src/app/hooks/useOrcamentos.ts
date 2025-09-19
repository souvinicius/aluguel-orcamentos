// src/hooks/useOrcamentos.ts
import { supabase } from "../lib/supabaseClient";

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
}

interface OrcamentoItem {
  equipamento_id: number;
  quantidade: number;
  valor_unitario: number;
  subtotal: number;
}

export const salvarOrcamento = async (
  orcamento: Orcamento,
  itens: OrcamentoItem[]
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
