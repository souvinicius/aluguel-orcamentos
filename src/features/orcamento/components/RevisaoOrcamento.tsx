"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MensagemErro } from "@/components/MensagemErro";
import { formatarMoeda, mensagemDeErro } from "@/lib/formatacao";
import { useEquipamentos } from "@/features/catalogo/use-equipamentos";
import { salvarOrcamento } from "../api";
import { calcularOrcamento, OPCOES_DESCONTO, OPCOES_DIARIAS } from "../calculo";
import { useCarrinho } from "../carrinho-store";
import type { DadosCliente } from "../types";
import { ControleQuantidade } from "./ControleQuantidade";
import { FormDadosCliente } from "./FormDadosCliente";

/** Etapa 2: revisar itens, escolher diárias/desconto e preencher os dados do cliente. */
export function RevisaoOrcamento() {
  const router = useRouter();
  const { equipamentos, carregando, erro, recarregar } = useEquipamentos();
  const { quantidades, diarias, descontoPercentual, hidratado } = useCarrinho();
  const { definirDiarias, definirDesconto, limpar } = useCarrinho.getState();

  const [formAberto, setFormAberto] = useState(false);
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

  const confirmar = async (cliente: DadosCliente) => {
    setSalvando(true);
    setErroAoSalvar(undefined);
    try {
      const id = await salvarOrcamento({ cliente, diarias, descontoPercentual, itens: selecionados });
      setIdSalvo(id);
      limpar();
      router.replace(`/orcamento/${id}`);
    } catch (e) {
      setErroAoSalvar(mensagemDeErro(e));
      setSalvando(false);
    }
  };

  if (idSalvo) return <p className="mt-10 text-center text-gray-500">Orçamento salvo! Abrindo...</p>;
  if (erro) return <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />;
  if (carregando || !hidratado) return <p className="mt-10 text-center text-gray-500">Carregando...</p>;

  if (calculo.linhas.length === 0) {
    return (
      <main className="resumo-container text-center">
        <h1 className="texto-catalogo">Resumo do Pedido</h1>
        <p className="text-gray-500">Nenhum equipamento selecionado.</p>
        <Link href="/" className="botao-voltar mt-4 inline-block">
          Ir para o catálogo
        </Link>
      </main>
    );
  }

  return (
    <main className="resumo-container">
      <h1 className="texto-catalogo">Resumo do Pedido</h1>

      <ul className="espaço-lista">
        {calculo.linhas.map(({ equipamento, quantidade, subtotal }) => (
          <li key={equipamento.id} className="caixa-equipamento">
            <div>
              <p className="font-semibold">{equipamento.nome}</p>
              <p className="text-sm text-gray-600">
                {formatarMoeda(equipamento.precoDiaria)} × {quantidade} × {diarias}{" "}
                {diarias === 1 ? "diária" : "diárias"} = {formatarMoeda(subtotal)}
              </p>
            </div>
            <ControleQuantidade equipamentoId={equipamento.id} nome={equipamento.nome} />
          </li>
        ))}

        <div className="total-container text-left space-y-3">
          <div className="flex items-center gap-3">
            <label htmlFor="diarias" className="texto-diarias">
              Número de diárias:
            </label>
            <select
              id="diarias"
              value={diarias}
              onChange={(e) => definirDiarias(Number(e.target.value))}
              className="caixa-select"
            >
              {OPCOES_DIARIAS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="desconto" className="texto-desconto">
              Aplicar desconto:
            </label>
            <select
              id="desconto"
              value={descontoPercentual}
              onChange={(e) => definirDesconto(Number(e.target.value))}
              className="caixa-select"
            >
              {OPCOES_DESCONTO.map((p) => (
                <option key={p} value={p}>
                  {p === 0 ? "Nenhum" : `${p}%`}
                </option>
              ))}
            </select>
          </div>

          <p className="texto-semdesconto">
            Total sem desconto: <span className="font-bold">{formatarMoeda(calculo.valorBruto)}</span>
          </p>
          {descontoPercentual > 0 && (
            <p className="texto-totalcomdesconto">Total com desconto: {formatarMoeda(calculo.valorTotal)}</p>
          )}
        </div>
      </ul>

      <div className="container-botoes">
        <Link href="/" className="botao-voltar bg-gray-500">
          Voltar
        </Link>
        <button onClick={() => setFormAberto(true)} className="botao-confirmar">
          Confirmar
        </button>
      </div>

      {formAberto && (
        <FormDadosCliente
          salvando={salvando}
          erroAoSalvar={erroAoSalvar}
          onCancelar={() => {
            setFormAberto(false);
            setErroAoSalvar(undefined);
          }}
          onConfirmar={confirmar}
        />
      )}
    </main>
  );
}
