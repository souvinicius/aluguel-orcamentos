"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Painel modal: sobe de baixo no celular, aparece centralizado no computador.
 * Fecha com Esc, com o X ou tocando fora. Devolve o foco ao fechar.
 */
export function Painel({
  aberto,
  onFechar,
  titulo,
  descricao,
  children,
  rodape,
}: {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  descricao?: string;
  children: React.ReactNode;
  /** botões fixos no fim do painel */
  rodape?: React.ReactNode;
}) {
  const idTitulo = useId();
  const painel = useRef<HTMLDivElement>(null);
  // Guarda a versão mais recente de onFechar sem reexecutar o efeito de abertura
  // (senão o foco voltaria ao primeiro campo a cada tecla digitada).
  const fechar = useRef(onFechar);
  useEffect(() => {
    fechar.current = onFechar;
  });

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // foca o primeiro campo (ou o próprio painel)
    const primeiro = painel.current?.querySelector<HTMLElement>("input, select, textarea, button:not([data-fechar])");
    (primeiro ?? painel.current)?.focus();

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar.current();
    };
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 animate-in fade-in" onClick={onFechar} aria-hidden />
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        className={cn(
          "relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-card shadow-2xl outline-none sm:max-w-md sm:rounded-2xl",
          "animate-in slide-in-from-bottom-8 fade-in duration-200",
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border sm:hidden" aria-hidden />
        <div className="flex items-start gap-3 px-5 pt-3 pb-2 sm:pt-5">
          <div className="min-w-0 flex-1">
            <h2 id={idTitulo} className="text-lg font-semibold tracking-tight">
              {titulo}
            </h2>
            {descricao && <p className="text-sm text-muted-foreground">{descricao}</p>}
          </div>
          <button
            type="button"
            data-fechar
            onClick={onFechar}
            aria-label="Fechar"
            className="-mr-2 grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className={cn("overflow-y-auto px-5", rodape ? "pb-4" : "pb-[max(env(safe-area-inset-bottom),1.25rem)]")}>
          {children}
        </div>
        {rodape && (
          <div className="border-t px-5 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">{rodape}</div>
        )}
      </div>
    </div>
  );
}
