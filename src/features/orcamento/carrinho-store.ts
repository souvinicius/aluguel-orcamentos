"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { DadosCliente } from "./types";
import { CLIENTE_VAZIO } from "./validacao";

interface EstadoCarrinho {
  /** quantidade por id de equipamento */
  quantidades: Record<number, number>;
  diarias: number;
  descontoPercentual: number;
  /** rascunho dos dados do cliente (sobrevive a um F5) */
  cliente: DadosCliente;
  /** true depois que o carrinho salvo no navegador foi carregado */
  hidratado: boolean;

  definirQuantidade: (equipamentoId: number, quantidade: number) => void;
  alterarQuantidade: (equipamentoId: number, delta: number) => void;
  definirDiarias: (diarias: number) => void;
  definirDesconto: (percentual: number) => void;
  definirCliente: (dados: Partial<DadosCliente>) => void;
  limpar: () => void;
}

const INICIAL = { quantidades: {}, diarias: 1, descontoPercentual: 0, cliente: CLIENTE_VAZIO };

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
      limpar: () => set(INICIAL),
    }),
    {
      name: "orcamento-em-andamento",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ quantidades, diarias, descontoPercentual, cliente }) => ({
        quantidades,
        diarias,
        descontoPercentual,
        cliente,
      }),
      // carrinhos salvos antes do rascunho do cliente existir
      merge: (salvo, atual) => {
        const s = (salvo ?? {}) as Partial<EstadoCarrinho>;
        return { ...atual, ...s, cliente: { ...CLIENTE_VAZIO, ...s.cliente } };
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
