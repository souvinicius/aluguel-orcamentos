"use client";

import Link from "next/link";
import { CalendarDays, Phone, Plus } from "lucide-react";
import { Cabecalho } from "@/components/Cabecalho";
import { MensagemErro } from "@/components/MensagemErro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ListaCarregando } from "@/components/ui/skeleton";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import { useConsulta } from "@/lib/use-consulta";
import { buscarOrcamento } from "../api";
import { BotaoPdf } from "./BotaoPdf";

const carregar = (id: string) => buscarOrcamento(Number(id));

/** Orçamento já salvo, carregado do banco. */
export function DetalhesOrcamento({ id }: { id: string }) {
  const { dados: orcamento, carregando, erro, recarregar } = useConsulta(id, carregar);

  const cabecalho = (
    <Cabecalho
      titulo={`Orçamento nº ${id}`}
      subtitulo={orcamento?.cliente.solicitador}
      voltarPara="/historico"
    />
  );

  if (erro) return (<>{cabecalho}<MensagemErro mensagem={erro} onTentarNovamente={recarregar} /></>);
  if (carregando || !orcamento) {
    return (
      <>
        {cabecalho}
        <main className="mx-auto max-w-2xl px-4 pt-4">
          <ListaCarregando itens={3} altura="h-32" />
        </main>
      </>
    );
  }

  const { cliente, diarias } = orcamento;
  const telefone = cliente.telefone.replace(/\D/g, "");

  return (
    <>
      {cabecalho}
      <main className="pb-com-nav-e-barra mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {/* Total */}
        <Card className="bg-foreground text-background">
          <CardContent>
            <p className="text-xs opacity-70">Valor total</p>
            <p className="tabular text-3xl font-bold tracking-tight">{formatarMoeda(orcamento.valorTotal)}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs opacity-75">
              <span className="tabular">Bruto {formatarMoeda(orcamento.valorBruto)}</span>
              {orcamento.valorDesconto > 0 && (
                <span className="tabular">
                  Desconto {orcamento.descontoPercentual}% (− {formatarMoeda(orcamento.valorDesconto)})
                </span>
              )}
              <span>
                {diarias} {diarias === 1 ? "diária" : "diárias"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Cliente e período */}
        <Card>
          <CardContent className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Info rotulo="Solicitante" valor={cliente.solicitador} className="col-span-2" />
            <Info rotulo="Projeto" valor={cliente.projeto || "—"} />
            <Info
              rotulo="Telefone"
              valor={
                telefone ? (
                  <a href={`tel:${telefone}`} className="inline-flex items-center gap-1 text-primary">
                    <Phone className="size-3.5" /> {cliente.telefone}
                  </a>
                ) : (
                  "—"
                )
              }
            />
            <div className="col-span-2 grid grid-cols-3 gap-2 rounded-lg bg-muted/60 p-3">
              <Info rotulo="Saída" valor={formatarData(cliente.dataSaida)} />
              <Info rotulo="Projeto" valor={formatarData(cliente.dataProjeto)} />
              <Info rotulo="Devolução" valor={formatarData(cliente.dataDevolucao)} />
            </div>
          </CardContent>
        </Card>

        {/* Itens */}
        <Card>
          <CardHeader titulo="Equipamentos" descricao={`${orcamento.itens.length} itens`} />
          <ul className="divide-y">
            {orcamento.itens.map((item) => (
              <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                <span className="tabular mt-0.5 grid h-6 min-w-6 place-items-center rounded-md bg-accent px-1.5 text-xs font-semibold text-accent-foreground">
                  {item.quantidade}×
                </span>
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-medium">{item.nome}</p>
                  <p className="tabular text-xs text-muted-foreground">{formatarMoeda(item.precoDiaria)} / diária</p>
                </div>
                <span className="tabular text-sm font-semibold">{formatarMoeda(item.subtotal)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" /> Projeto em {formatarData(cliente.dataProjeto)}
        </p>
      </main>

      <div className="acima-da-nav fixed inset-x-0 z-30 border-t bg-background/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl gap-2">
          <Button asChild variant="outline" size="lg" className="flex-1">
            <Link href="/">
              <Plus /> Novo
            </Link>
          </Button>
          <BotaoPdf orcamento={orcamento} size="lg" className="flex-[2]" />
        </div>
      </div>
    </>
  );
}

function Info({ rotulo, valor, className }: { rotulo: string; valor: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-xs text-muted-foreground">{rotulo}</p>
      <div className="font-medium break-words">{valor}</div>
    </div>
  );
}
