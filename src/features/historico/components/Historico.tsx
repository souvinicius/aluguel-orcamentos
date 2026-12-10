"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileSearch, FileText, Search } from "lucide-react";
import { Cabecalho } from "@/components/Cabecalho";
import { EstadoVazio, MensagemErro } from "@/components/MensagemErro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListaCarregando } from "@/components/ui/skeleton";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import { useConsulta } from "@/lib/use-consulta";
import { buscarOrcamento, listarOrcamentos } from "@/features/orcamento/api";
import { BotaoPdf } from "@/features/orcamento/components/BotaoPdf";
import { SeloStatus } from "@/features/orcamento/components/SeloStatus";
import type { OrcamentoResumo } from "@/features/orcamento/types";

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/** Agrupa por mês do projeto, mais recentes primeiro (a lista já vem ordenada). */
function agruparPorMes(orcamentos: OrcamentoResumo[]) {
  const grupos: { chave: string; titulo: string; itens: OrcamentoResumo[] }[] = [];
  for (const orc of orcamentos) {
    const [ano, mes] = orc.dataProjeto.split("-");
    const chave = `${ano}-${mes}`;
    let grupo = grupos.find((g) => g.chave === chave);
    if (!grupo) {
      grupo = { chave, titulo: `${MESES[Number(mes) - 1]} de ${ano}`, itens: [] };
      grupos.push(grupo);
    }
    grupo.itens.push(orc);
  }
  return grupos;
}

export function Historico() {
  const { dados: orcamentos, carregando, erro, recarregar } = useConsulta("historico", listarOrcamentos);
  const [busca, setBusca] = useState("");

  const grupos = useMemo(() => {
    const termo = normalizar(busca);
    const filtrados = (orcamentos ?? []).filter(
      (o) =>
        !termo ||
        normalizar(o.solicitador).includes(termo) ||
        normalizar(o.projeto).includes(termo) ||
        String(o.id) === termo.replace(/\D/g, ""),
    );
    return agruparPorMes(filtrados);
  }, [orcamentos, busca]);

  return (
    <>
      <Cabecalho
        titulo="Histórico"
        subtitulo={orcamentos ? `${orcamentos.length} orçamentos` : "Carregando..."}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por cliente, projeto ou nº"
            aria-label="Buscar orçamento"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
      </Cabecalho>

      <main className="pb-com-nav mx-auto max-w-2xl px-4 pt-4">
        {erro ? (
          <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />
        ) : carregando || !orcamentos ? (
          <ListaCarregando itens={6} altura="h-20" />
        ) : orcamentos.length === 0 ? (
          <EstadoVazio Icone={FileText} titulo="Nenhum orçamento ainda" descricao="Os orçamentos salvos aparecem aqui.">
            <Button asChild>
              <Link href="/">Fazer o primeiro</Link>
            </Button>
          </EstadoVazio>
        ) : grupos.length === 0 ? (
          <EstadoVazio Icone={FileSearch} titulo="Nada encontrado" descricao={`Nenhum orçamento com “${busca}”.`} />
        ) : (
          <div className="space-y-6">
            {grupos.map((grupo) => (
              <section key={grupo.chave} aria-label={grupo.titulo}>
                <h2 className="mb-2 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {grupo.titulo}
                </h2>
                <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
                  {grupo.itens.map((orc) => (
                    <li key={orc.id} className="relative flex items-center gap-2 pr-2 transition hover:bg-muted/50">
                      <Link href={`/orcamento/${orc.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4">
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2">
                            <span className="truncate font-medium">{orc.solicitador}</span>
                            <SeloStatus status={orc.status} className="shrink-0" />
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            nº {orc.id} · {formatarData(orc.dataProjeto)}
                            {orc.projeto && ` · ${orc.projeto}`}
                          </p>
                        </div>
                        <span className="tabular text-sm font-semibold">{formatarMoeda(orc.valorTotal)}</span>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </Link>
                      <BotaoPdf
                        orcamento={() => buscarOrcamento(orc.id)}
                        texto=""
                        variant="ghost"
                        size="icon"
                        aria-label={`Baixar PDF do orçamento nº ${orc.id}`}
                        className="text-muted-foreground"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
