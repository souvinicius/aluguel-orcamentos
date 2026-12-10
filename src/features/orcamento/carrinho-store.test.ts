import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Orcamento } from "./types";

// O store usa localStorage (persist); um armazenamento em memória basta no teste.
const memoria = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => memoria.get(k) ?? null,
  setItem: (k: string, v: string) => void memoria.set(k, v),
  removeItem: (k: string) => void memoria.delete(k),
});

const { useCarrinho } = await import("./carrinho-store");

const orcamento: Orcamento = {
  id: 60,
  status: "aprovado",
  criadoEm: null,
  atualizadoEm: null,
  cliente: {
    solicitador: "Silva",
    telefone: "(21) 96446-4125",
    projeto: "Neutrogena",
    dataSaida: "2025-11-11",
    dataProjeto: "2025-11-12",
    dataDevolucao: "2025-11-13",
  },
  diarias: 2,
  descontoPercentual: 50,
  itens: [
    { id: 1, equipamentoId: 41, nome: "Butterfly 2x2", quantidade: 1, precoDiaria: 500, subtotal: 1000 },
    { id: 2, equipamentoId: 48, nome: "Tripé", quantidade: 4, precoDiaria: 50, subtotal: 400 },
    { id: 3, equipamentoId: null, nome: "Equipamento removido", quantidade: 2, precoDiaria: 10, subtotal: 40 },
  ],
  valorBruto: 1440,
  valorDesconto: 720,
  valorTotal: 720,
};

describe("carregarOrcamento", () => {
  beforeEach(() => useCarrinho.getState().limpar());

  it("editar: copia tudo e marca o orçamento sendo editado", () => {
    const deFora = useCarrinho.getState().carregarOrcamento(orcamento, "editar");
    const s = useCarrinho.getState();
    expect(deFora).toBe(1);
    expect(s.editandoId).toBe(60);
    expect(s.quantidades).toEqual({ 41: 1, 48: 4 });
    expect(s.diarias).toBe(2);
    expect(s.descontoPercentual).toBe(50);
    expect(s.cliente.dataSaida).toBe("2025-11-11");
  });

  it("duplicar: mantém cliente e itens, mas é um orçamento novo e sem datas", () => {
    useCarrinho.getState().carregarOrcamento(orcamento, "duplicar");
    const s = useCarrinho.getState();
    expect(s.editandoId).toBeNull();
    expect(s.cliente.solicitador).toBe("Silva");
    expect(s.cliente.dataSaida).toBe("");
    expect(s.quantidades).toEqual({ 41: 1, 48: 4 });
  });

  it("limpar sai do modo de edição", () => {
    useCarrinho.getState().carregarOrcamento(orcamento, "editar");
    useCarrinho.getState().limpar();
    expect(useCarrinho.getState().editandoId).toBeNull();
    expect(useCarrinho.getState().quantidades).toEqual({});
  });
});
