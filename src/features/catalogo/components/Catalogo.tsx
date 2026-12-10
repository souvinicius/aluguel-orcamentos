"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, PackageSearch, Search, Settings2, X } from "lucide-react";
import { Cabecalho } from "@/components/Cabecalho";
import { EstadoVazio, MensagemErro } from "@/components/MensagemErro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListaCarregando } from "@/components/ui/skeleton";
import { formatarMoeda } from "@/lib/formatacao";
import { cn } from "@/lib/utils";
import { totalDeItens, useCarrinho } from "@/features/orcamento/carrinho-store";
import { ControleQuantidade } from "@/features/orcamento/components/ControleQuantidade";
import type { Equipamento } from "../api";
import { useEquipamentos } from "../use-equipamentos";

/** minúsculas e sem acento, para a busca achar "camera" em "Câmera" */
function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function Catalogo() {
  const { equipamentos, carregando, erro, recarregar } = useEquipamentos();
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<string | null>(null);

  const categorias = useMemo(
    () => [...new Set(equipamentos.map((eq) => eq.categoria))].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [equipamentos],
  );

  const grupos = useMemo(() => {
    const termo = normalizar(busca);
    const filtrados = equipamentos.filter(
      (eq) => normalizar(eq.nome).includes(termo) && (!categoria || eq.categoria === categoria),
    );
    const mapa = new Map<string, Equipamento[]>();
    for (const eq of filtrados) mapa.set(eq.categoria, [...(mapa.get(eq.categoria) ?? []), eq]);
    return [...mapa.entries()]
      .sort(([a], [b]) => a.localeCompare(b, "pt-BR"))
      .map(([nome, itens]) => ({ nome, itens: itens.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")) }));
  }, [equipamentos, busca, categoria]);

  return (
    <>
      <Cabecalho
        titulo="Catálogo"
        subtitulo={carregando ? "Carregando..." : `${equipamentos.length} equipamentos`}
        acao={
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link href="/equipamentos">
              <Settings2 /> Gerenciar
            </Link>
          </Button>
        }
      >
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar equipamento"
            aria-label="Buscar equipamento"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pr-10 pl-9"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca("")}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {categorias.length > 0 && (
          <div className="scrollbar-oculta -mx-4 mt-3 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Categorias">
            {[null, ...categorias].map((cat) => {
              const ativa = categoria === cat;
              return (
                <button
                  key={cat ?? "todas"}
                  type="button"
                  aria-pressed={ativa}
                  onClick={() => setCategoria(cat)}
                  className={cn(
                    "h-8 shrink-0 rounded-full border px-3.5 text-sm font-medium transition",
                    ativa
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat ?? "Todas"}
                </button>
              );
            })}
          </div>
        )}
      </Cabecalho>

      <main className="pb-com-nav-e-barra mx-auto max-w-2xl px-4 pt-4">
        {erro ? (
          <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <ListaCarregando itens={8} />
        ) : grupos.length === 0 ? (
          <EstadoVazio
            Icone={PackageSearch}
            titulo="Nenhum equipamento encontrado"
            descricao={busca ? `Nada com “${busca}”${categoria ? ` em ${categoria}` : ""}.` : undefined}
          >
            <Button
              variant="outline"
              onClick={() => {
                setBusca("");
                setCategoria(null);
              }}
            >
              Limpar filtros
            </Button>
          </EstadoVazio>
        ) : (
          <div className="space-y-6">
            {grupos.map((grupo) => (
              <section key={grupo.nome} aria-labelledby={`cat-${grupo.nome}`}>
                <h2
                  id={`cat-${grupo.nome}`}
                  className="mb-2 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  {grupo.nome} <span className="font-normal">· {grupo.itens.length}</span>
                </h2>
                <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
                  {grupo.itens.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="leading-snug font-medium">{item.nome}</p>
                        <p className="tabular text-sm text-muted-foreground">
                          {formatarMoeda(item.precoDiaria)} <span className="text-xs">/ diária</span>
                        </p>
                      </div>
                      <ControleQuantidade equipamentoId={item.id} nome={item.nome} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>

      <BarraCarrinho equipamentos={equipamentos} />
    </>
  );
}

/** Barra fixa com o resumo do que já foi escolhido. */
function BarraCarrinho({ equipamentos }: { equipamentos: Equipamento[] }) {
  const quantidades = useCarrinho((s) => s.quantidades);
  const itens = totalDeItens(quantidades);
  const porDiaria = equipamentos.reduce((soma, eq) => soma + eq.precoDiaria * (quantidades[eq.id] ?? 0), 0);

  if (itens === 0) return null;

  return (
    <div className="acima-da-nav fixed inset-x-0 z-30 px-3 pb-2 animate-in fade-in slide-in-from-bottom-2">
      <Link
        href="/orcamento"
        className="mx-auto flex max-w-2xl items-center gap-3 rounded-2xl bg-foreground px-4 py-3 text-background shadow-xl transition active:scale-[0.99]"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {itens} {itens === 1 ? "item" : "itens"} no orçamento
          </p>
          <p className="tabular text-xs opacity-75">{formatarMoeda(porDiaria)} por diária</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-background/15 px-3 py-1.5 text-sm font-semibold">
          Revisar <ArrowRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}
