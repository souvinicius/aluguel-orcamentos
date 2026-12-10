"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/** Cabeçalho fixo no topo de cada tela. */
export function Cabecalho({
  titulo,
  subtitulo,
  voltarPara,
  acao,
  children,
  className,
}: {
  titulo: React.ReactNode;
  subtitulo?: React.ReactNode;
  /** mostra a seta de voltar apontando para esta rota */
  voltarPara?: string;
  acao?: React.ReactNode;
  /** conteúdo extra abaixo do título (busca, filtros) */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70",
        className,
      )}
    >
      <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3">
        {voltarPara && (
          <Link
            href={voltarPara}
            aria-label="Voltar"
            className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted"
          >
            <ChevronLeft className="size-5" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight">{titulo}</h1>
          {subtitulo && <p className="truncate text-xs text-muted-foreground">{subtitulo}</p>}
        </div>
        {acao}
      </div>
      {children && <div className="mx-auto max-w-2xl px-4 pb-3">{children}</div>}
    </header>
  );
}
