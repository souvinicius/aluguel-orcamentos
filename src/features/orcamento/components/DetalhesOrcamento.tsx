"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Copy, Loader2, MoreVertical, Pencil, Phone, Share2, Trash2 } from "lucide-react";
import { Cabecalho } from "@/components/Cabecalho";
import { MensagemErro } from "@/components/MensagemErro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Painel } from "@/components/ui/painel";
import { ListaCarregando } from "@/components/ui/skeleton";
import { formatarData, formatarMoeda, mensagemDeErro } from "@/lib/formatacao";
import { useConsulta } from "@/lib/use-consulta";
import { cn } from "@/lib/utils";
import { buscarOrcamento, definirStatusOrcamento, excluirOrcamento } from "../api";
import { totalDeItens, useCarrinho } from "../carrinho-store";
import { compartilharOrcamento } from "../compartilhar";
import { INFO_STATUS, STATUS_ORCAMENTO, type StatusOrcamento } from "../status";
import type { Orcamento } from "../types";
import { BotaoPdf } from "./BotaoPdf";

const carregar = (id: string) => buscarOrcamento(Number(id));

/** Orçamento já salvo, carregado do banco. */
export function DetalhesOrcamento({ id }: { id: string }) {
  const { dados: orcamento, carregando, erro, recarregar } = useConsulta(id, carregar);
  const [menuAberto, setMenuAberto] = useState(false);

  const cabecalho = (
    <Cabecalho
      titulo={`Orçamento nº ${id}`}
      subtitulo={orcamento?.cliente.solicitador}
      voltarPara="/historico"
      acao={
        orcamento && (
          <Button variant="ghost" size="icon" aria-label="Mais opções" onClick={() => setMenuAberto(true)}>
            <MoreVertical className="size-5" />
          </Button>
        )
      }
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

        <SeletorStatus id={orcamento.id} inicial={orcamento.status} />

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

        <p className="flex flex-col items-center gap-0.5 text-center text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" /> Projeto em {formatarData(cliente.dataProjeto)}
          </span>
          {orcamento.atualizadoEm && <span>Editado em {formatarData(orcamento.atualizadoEm.slice(0, 10))}</span>}
        </p>
      </main>

      <div className="acima-da-nav fixed inset-x-0 z-30 border-t bg-background/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl gap-2">
          <BotaoPdf orcamento={orcamento} variant="outline" size="lg" texto="PDF" className="flex-1" />
          <BotaoCompartilhar orcamento={orcamento} />
        </div>
      </div>

      <MenuAcoes orcamento={orcamento} aberto={menuAberto} onFechar={() => setMenuAberto(false)} />
    </>
  );
}

function SeletorStatus({ id, inicial }: { id: number; inicial: StatusOrcamento | null }) {
  const [status, setStatus] = useState(inicial);
  const [salvando, setSalvando] = useState<StatusOrcamento | null>(null);
  const [erro, setErro] = useState<string>();

  const mudar = async (novo: StatusOrcamento) => {
    if (novo === status || salvando) return;
    const anterior = status;
    setStatus(novo);
    setSalvando(novo);
    setErro(undefined);
    try {
      await definirStatusOrcamento(id, novo);
    } catch (e) {
      setStatus(anterior);
      setErro(mensagemDeErro(e));
    } finally {
      setSalvando(null);
    }
  };

  return (
    <div>
      <div role="radiogroup" aria-label="Status do orçamento" className="grid grid-cols-4 gap-1 rounded-xl bg-muted p-1">
        {STATUS_ORCAMENTO.map((s) => {
          const ativo = status === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={ativo}
              onClick={() => void mudar(s)}
              className={cn(
                "flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-medium transition",
                ativo ? cn("border shadow-xs", INFO_STATUS[s].classes) : "text-muted-foreground hover:text-foreground",
              )}
            >
              {salvando === s && <Loader2 className="size-3 animate-spin" />}
              {INFO_STATUS[s].rotulo}
            </button>
          );
        })}
      </div>
      {erro && <p role="alert" className="mt-1.5 text-xs text-destructive">{erro}</p>}
    </div>
  );
}

function BotaoCompartilhar({ orcamento }: { orcamento: Orcamento }) {
  const [enviando, setEnviando] = useState(false);
  const compartilhar = async () => {
    setEnviando(true);
    try {
      await compartilharOrcamento(orcamento);
    } catch (e) {
      alert(`Não foi possível compartilhar: ${mensagemDeErro(e)}`);
    } finally {
      setEnviando(false);
    }
  };
  return (
    <Button size="lg" className="flex-[2] bg-[#1fa855] hover:bg-[#1c9a4e]" onClick={compartilhar} disabled={enviando}>
      {enviando ? <Loader2 className="animate-spin" /> : <Share2 />}
      {enviando ? "Preparando..." : "Enviar no WhatsApp"}
    </Button>
  );
}

function MenuAcoes({ orcamento, aberto, onFechar }: { orcamento: Orcamento; aberto: boolean; onFechar: () => void }) {
  const router = useRouter();
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string>();

  const carregarNoCarrinho = (modo: "editar" | "duplicar") => {
    const carrinho = useCarrinho.getState();
    const emAndamento = totalDeItens(carrinho.quantidades) > 0 && carrinho.editandoId !== orcamento.id;
    if (emAndamento && !window.confirm("Já existe um orçamento em andamento. Substituir pelo deste?")) return;
    carrinho.carregarOrcamento(orcamento, modo);
    onFechar();
    router.push("/orcamento");
  };

  const excluir = async () => {
    if (
      !window.confirm(
        `Excluir o orçamento nº ${orcamento.id} de ${orcamento.cliente.solicitador.trim()}? Isso não pode ser desfeito.`,
      )
    ) {
      return;
    }
    setExcluindo(true);
    setErro(undefined);
    try {
      await excluirOrcamento(orcamento.id);
      router.replace("/historico");
    } catch (e) {
      setErro(mensagemDeErro(e));
      setExcluindo(false);
    }
  };

  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left font-medium transition hover:bg-muted";

  return (
    <Painel aberto={aberto} onFechar={onFechar} titulo={`Orçamento nº ${orcamento.id}`} descricao={orcamento.cliente.solicitador}>
      <div className="-mx-2 space-y-1 pt-1">
        <button type="button" className={item} onClick={() => carregarNoCarrinho("editar")}>
          <Pencil className="size-5 text-muted-foreground" />
          <span>
            Editar
            <span className="block text-xs font-normal text-muted-foreground">Mudar itens, datas, cliente ou desconto</span>
          </span>
        </button>
        <button type="button" className={item} onClick={() => carregarNoCarrinho("duplicar")}>
          <Copy className="size-5 text-muted-foreground" />
          <span>
            Duplicar
            <span className="block text-xs font-normal text-muted-foreground">Novo orçamento com os mesmos itens e cliente</span>
          </span>
        </button>
        <button type="button" className={cn(item, "text-destructive")} onClick={() => void excluir()} disabled={excluindo}>
          {excluindo ? <Loader2 className="size-5 animate-spin" /> : <Trash2 className="size-5" />}
          {excluindo ? "Excluindo..." : "Excluir orçamento"}
        </button>
        {erro && <p role="alert" className="px-3 text-sm text-destructive">{erro}</p>}
      </div>
    </Painel>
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
