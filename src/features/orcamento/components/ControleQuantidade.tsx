"use client";

import { Plus } from "lucide-react";
import { Contador } from "@/components/ui/contador";
import { useCarrinho } from "../carrinho-store";

/** "Adicionar" quando o item não está no orçamento; contador − n + quando está. */
export function ControleQuantidade({ equipamentoId, nome }: { equipamentoId: number; nome: string }) {
  const quantidade = useCarrinho((s) => s.quantidades[equipamentoId] ?? 0);
  const definir = useCarrinho((s) => s.definirQuantidade);

  if (quantidade === 0) {
    return (
      <button
        type="button"
        onClick={() => definir(equipamentoId, 1)}
        aria-label={`Adicionar ${nome}`}
        className="grid size-10 place-items-center rounded-full border border-primary/25 bg-accent text-accent-foreground transition active:scale-90"
      >
        <Plus className="size-5" />
      </button>
    );
  }

  return <Contador valor={quantidade} onChange={(n) => definir(equipamentoId, n)} rotulo={`quantidade de ${nome}`} />;
}
