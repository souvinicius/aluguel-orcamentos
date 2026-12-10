"use client";

import { useCarrinho } from "../carrinho-store";

export function ControleQuantidade({ equipamentoId, nome }: { equipamentoId: number; nome: string }) {
  const quantidade = useCarrinho((s) => s.quantidades[equipamentoId] ?? 0);
  const alterar = useCarrinho((s) => s.alterarQuantidade);

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => alterar(equipamentoId, -1)}
        disabled={quantidade === 0}
        aria-label={`Remover um ${nome}`}
        className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-40"
      >
        –
      </button>
      <span className="min-w-[24px] text-center" aria-live="polite">
        {quantidade}
      </span>
      <button
        onClick={() => alterar(equipamentoId, 1)}
        aria-label={`Adicionar um ${nome}`}
        className="px-3 py-1 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
      >
        +
      </button>
    </div>
  );
}
