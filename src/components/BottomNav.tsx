"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, LogOut, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/features/auth/auth-store";
import { totalDeItens, useCarrinho } from "@/features/orcamento/carrinho-store";

const ITENS = [
  {
    rotulo: "Catálogo",
    href: "/",
    Icone: Package,
    ativo: (p: string) => p === "/" || p === "/orcamento" || p.startsWith("/equipamentos"),
  },
  {
    rotulo: "Histórico",
    href: "/historico",
    Icone: History,
    ativo: (p: string) => p.startsWith("/historico") || /^\/orcamento\/\d+/.test(p),
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const sair = useAuth((s) => s.sair);
  const noCarrinho = useCarrinho((s) => totalDeItens(s.quantidades));

  const confirmarSaida = () => {
    if (window.confirm("Sair da conta?")) void sair();
  };

  const estiloItem = "relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium";

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto flex h-[var(--altura-nav)] max-w-2xl">
        {ITENS.map(({ rotulo, href, Icone, ativo }) => {
          const atual = ativo(pathname);
          return (
            <li key={href} className="flex flex-1">
              <Link
                href={href}
                aria-current={atual ? "page" : undefined}
                className={cn(estiloItem, atual ? "text-primary" : "text-muted-foreground")}
              >
                <span className={cn("relative rounded-full px-4 py-1 transition", atual && "bg-accent")}>
                  <Icone className="size-5" />
                  {href === "/" && noCarrinho > 0 && (
                    <span className="tabular absolute -top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {noCarrinho}
                    </span>
                  )}
                </span>
                {rotulo}
              </Link>
            </li>
          );
        })}
        <li className="flex flex-1">
          <button onClick={confirmarSaida} className={cn(estiloItem, "text-muted-foreground")}>
            <span className="rounded-full px-4 py-1">
              <LogOut className="size-5" />
            </span>
            Sair
          </button>
        </li>
      </ul>
    </nav>
  );
}
