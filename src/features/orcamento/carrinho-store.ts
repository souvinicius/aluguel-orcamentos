"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface EstadoCarrinho {
  /** quantidade por id de equipamento */
  quantidades: Record<number, number>;
  diarias: number;
  descontoPercentual: number;
  /** true depois que o carrinho salvo no navegador foi carregado */
  hidratado: boolean;

  alterarQuantidade: (equipamentoId: number, delta: number) => void;
  definirDiarias: (diarias: number) => void;
  definirDesconto: (percentual: number) => void;
  limpar: () => void;
}

const INICIAL = { quantidades: {}, diarias: 1, descontoPercentual: 0 };

/**
 * Carrinho do orçamento em andamento. Fica salvo no navegador, então
 * sobrevive a um F5 ou a uma ida até o histórico.
 */
export const useCarrinho = create<EstadoCarrinho>()(
  persist(
    (set) => ({
      ...INICIAL,
      hidratado: false,

      alterarQuantidade: (id, delta) =>
        set((estado) => {
          const nova = Math.max((estado.quantidades[id] ?? 0) + delta, 0);
          const quantidades = { ...estado.quantidades };
          if (nova === 0) delete quantidades[id];
          else quantidades[id] = nova;
          return { quantidades };
        }),
      definirDiarias: (diarias) => set({ diarias }),
      definirDesconto: (descontoPercentual) => set({ descontoPercentual }),
      limpar: () => set(INICIAL),
    }),
    {
      name: "orcamento-em-andamento",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ quantidades, diarias, descontoPercentual }) => ({
        quantidades,
        diarias,
        descontoPercentual,
      }),
      // Hidratação manual (ver CarrinhoHidratador) para não divergir do HTML do servidor.
      skipHydration: true,
      onRehydrateStorage: () => () => useCarrinho.setState({ hidratado: true }),
    },
  ),
);

export function totalDeItens(quantidades: Record<number, number>): number {
  return Object.values(quantidades).reduce((soma, q) => soma + q, 0);
}
