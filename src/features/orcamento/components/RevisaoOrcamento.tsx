"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CalendarRange, Loader2, PackagePlus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Cabecalho } from "@/components/Cabecalho";
import { EstadoVazio, MensagemErro } from "@/components/MensagemErro";
import { Button } from "@/components/ui/button";
import { Campo } from "@/components/ui/campo";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Contador } from "@/components/ui/contador";
import { Input } from "@/components/ui/input";
import { ListaCarregando } from "@/components/ui/skeleton";
import { formatarMoeda, formatarTelefone, mensagemDeErro } from "@/lib/formatacao";
import { cn } from "@/lib/utils";
import { useEquipamentos } from "@/features/catalogo/use-equipamentos";
import { salvarOrcamento } from "../api";
import { calcularOrcamento, OPCOES_DESCONTO } from "../calculo";
import { useCarrinho } from "../carrinho-store";
import { diasEntre } from "../periodo";
import type { DadosCliente } from "../types";
import { validarCliente, type ErrosCliente } from "../validacao";

/** Ordem em que os campos aparecem na tela (o foco vai para o primeiro com erro). */
const ORDEM_DOS_CAMPOS: (keyof DadosCliente)[] = [
  "solicitador",
  "telefone",
  "projeto",
  "dataSaida",
  "dataProjeto",
  "dataDevolucao",
];

/** Etapa 2: revisar itens, período, cliente e desconto — e salvar. */
export function RevisaoOrcamento() {
  const router = useRouter();
  const { equipamentos, carregando, erro, recarregar } = useEquipamentos();
  const { quantidades, diarias, descontoPercentual, cliente, editandoId, hidratado } = useCarrinho();
  const { definirQuantidade, definirDiarias, definirDesconto, definirCliente, limpar } = useCarrinho.getState();

  const [erros, setErros] = useState<ErrosCliente>({});
  const [salvando, setSalvando] = useState(false);
  const [erroAoSalvar, setErroAoSalvar] = useState<string>();
  const [idSalvo, setIdSalvo] = useState<number>();

  const selecionados = useMemo(
    () =>
      equipamentos
        .filter((eq) => (quantidades[eq.id] ?? 0) > 0)
        .map((eq) => ({ equipamento: eq, precoDiaria: eq.precoDiaria, quantidade: quantidades[eq.id] })),
    [equipamentos, quantidades],
  );
  const calculo = calcularOrcamento(selecionados, diarias, descontoPercentual);
  // Itens no carrinho cujo equipamento foi desativado/removido do catálogo.
  const indisponiveis = carregando
    ? []
    : Object.keys(quantidades)
        .map(Number)
        .filter((id) => !equipamentos.some((eq) => eq.id === id));
  const voltarPara = editandoId ? `/orcamento/${editandoId}` : "/";
  const sugestaoDiarias = diasEntre(cliente.dataSaida, cliente.dataDevolucao);

  const atualizarCliente = (campo: keyof DadosCliente, valor: string) => {
    definirCliente({ [campo]: valor });
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    const encontrados = validarCliente(cliente);
    setErros(encontrados);
    const primeiro = ORDEM_DOS_CAMPOS.find((campo) => encontrados[campo]);
    if (primeiro) {
      document.getElementById(primeiro)?.focus();
      return;
    }

    setSalvando(true);
    setErroAoSalvar(undefined);
    try {
      const id = await salvarOrcamento(
        { cliente, diarias, descontoPercentual, itens: selecionados },
        editandoId ?? undefined,
      );
      setIdSalvo(id);
      limpar();
      router.replace(`/orcamento/${id}`);
    } catch (falha) {
      setErroAoSalvar(mensagemDeErro(falha));
      setSalvando(false);
    }
  };

  const descartar = () => {
    const pergunta = editandoId
      ? `Descartar as alterações do orçamento nº ${editandoId}? Ele continua salvo como estava.`
      : "Descartar este orçamento? Os itens e os dados do cliente serão apagados.";
    if (window.confirm(pergunta)) {
      limpar();
      router.push(voltarPara);
    }
  };

  const cabecalho = (
    <Cabecalho
      titulo={editandoId ? `Editar orçamento nº ${editandoId}` : "Novo orçamento"}
      subtitulo={calculo.linhas.length > 0 ? `${calculo.linhas.length} equipamentos` : undefined}
      voltarPara={voltarPara}
      acao={
        (calculo.linhas.length > 0 || editandoId) && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={editandoId ? "Descartar alterações" : "Descartar orçamento"}
            onClick={descartar}
          >
            <Trash2 className="text-muted-foreground" />
          </Button>
        )
      }
    />
  );

  if (idSalvo) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Orçamento salvo! Abrindo...
      </div>
    );
  }
  if (erro) return (<>{cabecalho}<MensagemErro mensagem={erro} onTentarNovamente={recarregar} /></>);
  if (carregando || !hidratado) {
    return (
      <>
        {cabecalho}
        <main className="mx-auto max-w-2xl px-4 pt-4">
          <ListaCarregando itens={4} altura="h-28" />
        </main>
      </>
    );
  }

  if (calculo.linhas.length === 0) {
    return (
      <>
        {cabecalho}
        <EstadoVazio
          Icone={ShoppingBag}
          titulo="Nenhum equipamento no orçamento"
          descricao="Escolha os equipamentos no catálogo para montar o orçamento."
        >
          <Button asChild>
            <Link href="/">Ir para o catálogo</Link>
          </Button>
        </EstadoVazio>
      </>
    );
  }

  return (
    <>
      {cabecalho}
      <form onSubmit={salvar} noValidate className="pb-com-nav-e-barra mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {indisponiveis.length > 0 && (
          <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p className="flex-1">
              {indisponiveis.length === 1 ? "1 equipamento" : `${indisponiveis.length} equipamentos`} deste orçamento
              não {indisponiveis.length === 1 ? "está" : "estão"} mais disponível no catálogo e{" "}
              {indisponiveis.length === 1 ? "ficou" : "ficaram"} de fora.
            </p>
            <button
              type="button"
              className="font-medium underline"
              onClick={() => indisponiveis.forEach((id) => definirQuantidade(id, 0))}
            >
              Ok
            </button>
          </div>
        )}
        {/* Equipamentos */}
        <Card>
          <CardHeader
            titulo="Equipamentos"
            acao={
              <Button asChild variant="ghost" size="sm" className="-mt-1 -mr-2 text-primary">
                <Link href="/">
                  <Plus /> Adicionar
                </Link>
              </Button>
            }
          />
          <ul className="divide-y">
            {calculo.linhas.map(({ equipamento, quantidade, subtotal }) => (
              <li key={equipamento.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-medium">{equipamento.nome}</p>
                  <p className="tabular text-xs text-muted-foreground">
                    {formatarMoeda(equipamento.precoDiaria)} × {quantidade} × {diarias}{" "}
                    {diarias === 1 ? "diária" : "diárias"}
                  </p>
                  <p className="tabular text-sm font-semibold">{formatarMoeda(subtotal)}</p>
                </div>
                <Contador
                  tamanho="sm"
                  valor={quantidade}
                  onChange={(n) => definirQuantidade(equipamento.id, n)}
                  rotulo={`quantidade de ${equipamento.nome}`}
                />
              </li>
            ))}
          </ul>
        </Card>

        {/* Cliente */}
        <Card>
          <CardHeader titulo="Cliente" />
          <CardContent className="space-y-3">
            <Campo id="solicitador" rotulo="Solicitante" obrigatorio erro={erros.solicitador}>
              <Input
                autoComplete="name"
                autoCapitalize="words"
                value={cliente.solicitador}
                onChange={(e) => atualizarCliente("solicitador", e.target.value)}
              />
            </Campo>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Campo id="telefone" rotulo="Telefone" erro={erros.telefone}>
                <Input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="(00) 00000-0000"
                  value={cliente.telefone}
                  onChange={(e) => atualizarCliente("telefone", formatarTelefone(e.target.value))}
                />
              </Campo>
              <Campo id="projeto" rotulo="Nome do projeto">
                <Input value={cliente.projeto} onChange={(e) => atualizarCliente("projeto", e.target.value)} />
              </Campo>
            </div>
          </CardContent>
        </Card>

        {/* Período */}
        <Card>
          <CardHeader titulo="Período" descricao="Datas da locação e número de diárias cobradas." />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Campo id="dataSaida" rotulo="Saída" obrigatorio erro={erros.dataSaida}>
                <Input type="date" value={cliente.dataSaida} onChange={(e) => atualizarCliente("dataSaida", e.target.value)} />
              </Campo>
              <Campo id="dataProjeto" rotulo="Dia do projeto" obrigatorio erro={erros.dataProjeto}>
                <Input
                  type="date"
                  min={cliente.dataSaida || undefined}
                  value={cliente.dataProjeto}
                  onChange={(e) => atualizarCliente("dataProjeto", e.target.value)}
                />
              </Campo>
              <Campo id="dataDevolucao" rotulo="Devolução" obrigatorio erro={erros.dataDevolucao}>
                <Input
                  type="date"
                  min={cliente.dataSaida || undefined}
                  value={cliente.dataDevolucao}
                  onChange={(e) => atualizarCliente("dataDevolucao", e.target.value)}
                />
              </Campo>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 p-3">
              <div>
                <p className="text-sm font-medium">Diárias</p>
                {sugestaoDiarias !== null && sugestaoDiarias !== diarias ? (
                  <button
                    type="button"
                    onClick={() => definirDiarias(sugestaoDiarias)}
                    className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-primary"
                  >
                    <CalendarRange className="size-3.5" />
                    Usar {sugestaoDiarias} pelas datas
                  </button>
                ) : (
                  <p className="text-xs text-muted-foreground">Quantas diárias serão cobradas</p>
                )}
              </div>
              <Contador valor={diarias} onChange={definirDiarias} minimo={1} maximo={365} rotulo="diárias" />
            </div>
          </CardContent>
        </Card>

        {/* Desconto */}
        <Card>
          <CardHeader titulo="Desconto" />
          <CardContent>
            <SeletorDesconto valor={descontoPercentual} onChange={definirDesconto} />
          </CardContent>
        </Card>

        {/* Resumo */}
        <Card className="bg-foreground text-background">
          <CardContent className="space-y-1.5">
            <Linha rotulo="Valor bruto" valor={formatarMoeda(calculo.valorBruto)} />
            {descontoPercentual > 0 && (
              <Linha rotulo={`Desconto (${descontoPercentual}%)`} valor={`− ${formatarMoeda(calculo.valorDesconto)}`} />
            )}
            <div className="flex items-baseline justify-between border-t border-background/15 pt-2">
              <span className="text-sm font-medium">Total</span>
              <span className="tabular text-2xl font-bold">{formatarMoeda(calculo.valorTotal)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Botão fixo */}
        <div className="acima-da-nav fixed inset-x-0 z-30 border-t bg-background/90 px-4 pt-3 pb-3 backdrop-blur-md">
          <div className="mx-auto max-w-2xl space-y-2">
            {erroAoSalvar && (
              <p role="alert" className="rounded-lg bg-destructive-soft p-2.5 text-sm text-destructive">
                {erroAoSalvar}
              </p>
            )}
            {Object.values(erros).some(Boolean) && (
              <p role="alert" className="text-center text-xs font-medium text-destructive">
                Confira os campos destacados.
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={salvando}>
              {salvando ? <Loader2 className="animate-spin" /> : <PackagePlus />}
              {salvando
                ? "Salvando..."
                : `${editandoId ? "Salvar alterações" : "Salvar orçamento"} · ${formatarMoeda(calculo.valorTotal)}`}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex justify-between text-sm opacity-80">
      <span>{rotulo}</span>
      <span className="tabular">{valor}</span>
    </div>
  );
}

function SeletorDesconto({ valor, onChange }: { valor: number; onChange: (n: number) => void }) {
  const personalizado = !(OPCOES_DESCONTO as readonly number[]).includes(valor);
  const [mostrarOutro, setMostrarOutro] = useState(personalizado);

  const chip = (ativo: boolean) =>
    cn(
      "h-10 rounded-full border px-4 text-sm font-medium transition active:scale-95",
      ativo ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Percentual de desconto">
        {OPCOES_DESCONTO.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={!mostrarOutro && valor === p}
            className={chip(!mostrarOutro && valor === p)}
            onClick={() => {
              setMostrarOutro(false);
              onChange(p);
            }}
          >
            {p === 0 ? "Sem desconto" : `${p}%`}
          </button>
        ))}
        <button type="button" aria-pressed={mostrarOutro} className={chip(mostrarOutro)} onClick={() => setMostrarOutro(true)}>
          Outro
        </button>
      </div>
      {mostrarOutro && (
        <Campo id="desconto-outro" rotulo="Desconto personalizado (%)">
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="0.5"
            autoFocus
            value={valor}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
          />
        </Campo>
      )}
    </div>
  );
}
