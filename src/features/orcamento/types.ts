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
  equipamentoId: number;
  nome: string;
  quantidade: number;
  precoDiaria: number;
  /** precoDiaria × quantidade × diárias */
  subtotal: number;
}

/** Orçamento completo, no formato usado pelas telas e pelo PDF. */
export interface Orcamento {
  id: number;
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
}
