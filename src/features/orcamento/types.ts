import type { StatusOrcamento } from "./status";

export interface DadosCliente {
  solicitador: string;
  telefone: string;
  projeto: string;
  /** Datas no formato "AAAA-MM-DD". */
  dataSaida: string;
  dataProjeto: string;
  dataDevolucao: string;
}

export interface ItemOrcamento {
  id: number;
  /** null se o equipamento foi removido do catálogo depois */
  equipamentoId: number | null;
  /** nome do equipamento no momento do orçamento */
  nome: string;
  quantidade: number;
  precoDiaria: number;
  /** precoDiaria × quantidade × diárias */
  subtotal: number;
}

/** Orçamento completo, no formato usado pelas telas e pelo PDF. */
export interface Orcamento {
  id: number;
  /** null em orçamentos antigos, anteriores ao controle de status */
  status: StatusOrcamento | null;
  criadoEm: string | null;
  atualizadoEm: string | null;
  cliente: DadosCliente;
  diarias: number;
  descontoPercentual: number;
  itens: ItemOrcamento[];
  valorBruto: number;
  valorDesconto: number;
  valorTotal: number;
}

/** Linha resumida do histórico. */
export interface OrcamentoResumo {
  id: number;
  solicitador: string;
  projeto: string;
  dataProjeto: string;
  valorTotal: number;
  status: StatusOrcamento | null;
}
