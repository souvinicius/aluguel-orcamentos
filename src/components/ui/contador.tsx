"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Botões − valor + para quantidades. Alvos de toque grandes para uso no celular. */
function Contador({
  valor,
  onChange,
  minimo = 0,
  maximo = 999,
  rotulo,
  tamanho = "md",
  className,
}: {
  valor: number;
  onChange: (novo: number) => void;
  minimo?: number;
  maximo?: number;
  /** descreve o que está sendo contado, para leitores de tela */
  rotulo: string;
  tamanho?: "sm" | "md";
  className?: string;
}) {
  const botao = cn(
    "grid place-items-center rounded-full transition active:scale-90 disabled:opacity-30",
    tamanho === "sm" ? "size-8" : "size-10",
  );

  return (
    <div
      role="group"
      aria-label={rotulo}
      className={cn("inline-flex items-center gap-1 rounded-full bg-muted p-1", className)}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(valor - 1, minimo))}
        disabled={valor <= minimo}
        aria-label={`Diminuir ${rotulo}`}
        className={cn(botao, "bg-card text-foreground shadow-xs")}
      >
        <Minus className="size-4" />
      </button>
      <span
        aria-live="polite"
        className={cn("tabular text-center font-semibold", tamanho === "sm" ? "min-w-6 text-sm" : "min-w-8")}
      >
        {valor}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(valor + 1, maximo))}
        disabled={valor >= maximo}
        aria-label={`Aumentar ${rotulo}`}
        className={cn(botao, "bg-primary text-primary-foreground shadow-sm")}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

export { Contador };
