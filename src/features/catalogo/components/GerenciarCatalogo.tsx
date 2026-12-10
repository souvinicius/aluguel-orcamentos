"use client";

import { useMemo, useState } from "react";
import { ChevronRight, PackageSearch, Plus, Search } from "lucide-react";
import { Cabecalho } from "@/components/Cabecalho";
import { EstadoVazio, MensagemErro } from "@/components/MensagemErro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListaCarregando } from "@/components/ui/skeleton";
import { formatarMoeda } from "@/lib/formatacao";
import { useConsulta } from "@/lib/use-consulta";
import { cn } from "@/lib/utils";
import { listarTodosEquipamentos, type Equipamento } from "../api";
import { FormEquipamento } from "./FormEquipamento";

const carregar = () => listarTodosEquipamentos();

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function GerenciarCatalogo() {
  const { dados, carregando, erro, recarregar } = useConsulta("todos-equipamentos", carregar);
  const [busca, setBusca] = useState("");
  const [mostrarDesativados, setMostrarDesativados] = useState(false);
  // undefined = fechado, null = novo, Equipamento = editando
  const [editando, setEditando] = useState<Equipamento | null>();

  const equipamentos = useMemo(() => dados ?? [], [dados]);
  const ativos = equipamentos.filter((e) => e.ativo).length;
  const desativados = equipamentos.length - ativos;
  const categorias = useMemo(
    () => [...new Set(equipamentos.map((e) => e.categoria))].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [equipamentos],
  );

  const grupos = useMemo(() => {
    const termo = normalizar(busca);
    const mapa = new Map<string, Equipamento[]>();
    for (const eq of equipamentos) {
      if (!mostrarDesativados && !eq.ativo) continue;
      if (termo && !normalizar(eq.nome).includes(termo)) continue;
      mapa.set(eq.categoria, [...(mapa.get(eq.categoria) ?? []), eq]);
    }
    return [...mapa.entries()].sort(([a], [b]) => a.localeCompare(b, "pt-BR"));
  }, [equipamentos, busca, mostrarDesativados]);

  return (
    <>
      <Cabecalho
        titulo="Gerenciar catálogo"
        subtitulo={dados ? `${ativos} ativos${desativados ? ` · ${desativados} desativados` : ""}` : "Carregando..."}
        voltarPara="/"
        acao={
          <Button size="sm" onClick={() => setEditando(null)}>
            <Plus /> Novo
          </Button>
        }
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar equipamento"
              aria-label="Buscar equipamento"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9"
            />
          </div>
          {desativados > 0 && (
            <button
              type="button"
              aria-pressed={mostrarDesativados}
              onClick={() => setMostrarDesativados((v) => !v)}
              className={cn(
                "h-11 shrink-0 rounded-lg border px-3 text-sm font-medium transition",
                mostrarDesativados ? "border-primary bg-accent text-accent-foreground" : "bg-card text-muted-foreground",
              )}
            >
              Desativados
            </button>
          )}
        </div>
      </Cabecalho>

      <main className="pb-com-nav mx-auto max-w-2xl px-4 pt-4">
        {erro ? (
          <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando ? (
          <ListaCarregando itens={8} altura="h-14" />
        ) : grupos.length === 0 ? (
          <EstadoVazio Icone={PackageSearch} titulo="Nenhum equipamento encontrado" />
        ) : (
          <div className="space-y-6">
            {grupos.map(([categoria, itens]) => (
              <section key={categoria} aria-label={categoria}>
                <h2 className="mb-2 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {categoria} <span className="font-normal">· {itens.length}</span>
                </h2>
                <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
                  {itens.map((eq) => (
                    <li key={eq.id}>
                      <button
                        type="button"
                        onClick={() => setEditando(eq)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-muted/50"
                      >
                        <div className={cn("min-w-0 flex-1", !eq.ativo && "opacity-50")}>
                          <p className="truncate font-medium">{eq.nome}</p>
                          <p className="tabular text-sm text-muted-foreground">
                            {formatarMoeda(eq.precoDiaria)} / diária
                          </p>
                        </div>
                        {!eq.ativo && (
                          <span className="rounded-full border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            Desativado
                          </span>
                        )}
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>

      {editando !== undefined && (
        <FormEquipamento
          key={editando?.id ?? "novo"}
          equipamento={editando ?? undefined}
          categorias={categorias}
          onFechar={() => setEditando(undefined)}
          onSalvo={() => {
            setEditando(undefined);
            recarregar();
          }}
        />
      )}
    </>
  );
}
