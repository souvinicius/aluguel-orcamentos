"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { DadosCliente, Orcamento } from "./types";
import { CLIENTE_VAZIO } from "./validacao";

interface EstadoCarrinho {
  /** quantidade por id de equipamento */
  quantidades: Record<number, number>;
  diarias: number;
  descontoPercentual: number;
  /** rascunho dos dados do cliente (sobrevive a um F5) */
  cliente: DadosCliente;
  /** id do orçamento sendo editado; null = orçamento novo */
  editandoId: number | null;
  /** true depois que o carrinho salvo no navegador foi carregado */
  hidratado: boolean;

  definirQuantidade: (equipamentoId: number, quantidade: number) => void;
  alterarQuantidade: (equipamentoId: number, delta: number) => void;
  definirDiarias: (diarias: number) => void;
  definirDesconto: (percentual: number) => void;
  definirCliente: (dados: Partial<DadosCliente>) => void;
  /**
   * Carrega um orçamento salvo no carrinho, para editar ou para duplicar.
   * Retorna quantos itens ficaram de fora (equipamento removido do catálogo).
   */
  carregarOrcamento: (orcamento: Orcamento, modo: "editar" | "duplicar") => number;
  limpar: () => void;
}

const INICIAL = {
  quantidades: {} as Record<number, number>,
  diarias: 1,
  descontoPercentual: 0,
  cliente: CLIENTE_VAZIO,
  editandoId: null as number | null,
};

/**
 * Orçamento em andamento. Fica salvo no navegador, então sobrevive a um F5
 * ou a uma ida até o histórico.
 */
export const useCarrinho = create<EstadoCarrinho>()(
  persist(
    (set) => ({
      ...INICIAL,
      hidratado: false,

      definirQuantidade: (id, quantidade) =>
        set((estado) => {
          const quantidades = { ...estado.quantidades };
          if (quantidade <= 0) delete quantidades[id];
          else quantidades[id] = quantidade;
          return { quantidades };
        }),
      alterarQuantidade: (id, delta) =>
        set((estado) => {
          const nova = Math.max((estado.quantidades[id] ?? 0) + delta, 0);
          const quantidades = { ...estado.quantidades };
          if (nova === 0) delete quantidades[id];
          else quantidades[id] = nova;
          return { quantidades };
        }),
      definirDiarias: (diarias) => set({ diarias: Math.max(1, Math.round(diarias)) }),
      definirDesconto: (descontoPercentual) =>
        set({ descontoPercentual: Math.min(100, Math.max(0, descontoPercentual)) }),
      definirCliente: (dados) => set((estado) => ({ cliente: { ...estado.cliente, ...dados } })),
      carregarOrcamento: (orcamento, modo) => {
        const quantidades: Record<number, number> = {};
        let deFora = 0;
        for (const item of orcamento.itens) {
          if (item.equipamentoId === null) deFora++;
          else quantidades[item.equipamentoId] = (quantidades[item.equipamentoId] ?? 0) + item.quantidade;
        }
        const { cliente } = orcamento;
        set({
          quantidades,
          diarias: orcamento.diarias,
          descontoPercentual: orcamento.descontoPercentual,
          // Duplicar mantém o cliente, mas é outro evento: datas em branco.
          cliente:
            modo === "editar"
              ? { ...cliente }
              : { ...cliente, dataSaida: "", dataProjeto: "", dataDevolucao: "" },
          editandoId: modo === "editar" ? orcamento.id : null,
        });
        return deFora;
      },
      limpar: () => set(INICIAL),
    }),
    {
      name: "orcamento-em-andamento",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ quantidades, diarias, descontoPercentual, cliente, editandoId }) => ({
        quantidades,
        diarias,
        descontoPercentual,
        cliente,
        editandoId,
      }),
      // carrinhos salvos antes do rascunho do cliente existir
      merge: (salvo, atual) => {
        const s = (salvo ?? {}) as Partial<EstadoCarrinho>;
        return { ...atual, ...s, cliente: { ...CLIENTE_VAZIO, ...s.cliente }, editandoId: s.editandoId ?? null };
      },
      // Hidratação manual (ver CarrinhoHidratador) para não divergir do HTML do servidor.
      skipHydration: true,
      onRehydrateStorage: () => () => useCarrinho.setState({ hidratado: true }),
    },
  ),
);

export function totalDeItens(quantidades: Record<number, number>): number {
  return Object.values(quantidades).reduce((soma, q) => soma + q, 0);
}
