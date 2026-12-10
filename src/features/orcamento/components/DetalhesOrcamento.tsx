"use client";

import Link from "next/link";
import { MensagemErro } from "@/components/MensagemErro";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import { useConsulta } from "@/lib/use-consulta";
import { buscarOrcamento } from "../api";
import { BotaoPdf } from "./BotaoPdf";

const carregar = (id: string) => buscarOrcamento(Number(id));

/** Orçamento já salvo, carregado do banco. */
export function DetalhesOrcamento({ id }: { id: string }) {
  const { dados: orcamento, carregando, erro, recarregar } = useConsulta(id, carregar);

  if (erro) return <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />;
  if (carregando || !orcamento) return <p className="mt-10 text-center text-gray-500">Carregando...</p>;

  const { cliente } = orcamento;

  return (
    <div className="resumo-container animate-fade-in">
      <h1 className="titulo-catalogo">Orçamento nº {orcamento.id}</h1>

      <section className="resumo-section">
        <h2>Informações do Cliente</h2>
        <ul>
          <li><strong>Solicitador:</strong> {cliente.solicitador}</li>
          <li><strong>Telefone:</strong> {cliente.telefone || "—"}</li>
          <li><strong>Projeto:</strong> {cliente.projeto || "—"}</li>
          <li><strong>Data Projeto:</strong> {formatarData(cliente.dataProjeto)}</li>
          <li><strong>Data Saída:</strong> {formatarData(cliente.dataSaida)}</li>
          <li><strong>Data Devolução:</strong> {formatarData(cliente.dataDevolucao)}</li>
          <li><strong>Diárias:</strong> {orcamento.diarias}</li>
        </ul>
      </section>

      <section className="resumo-section">
        <h2>Itens Selecionados</h2>
        <table className="resumo-tabela">
          <thead>
            <tr>
              <th>Qtd</th>
              <th>Descrição</th>
              <th>Valor/diária</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {orcamento.itens.map((item) => (
              <tr key={item.equipamentoId}>
                <td>{item.quantidade}</td>
                <td>{item.nome}</td>
                <td>{formatarMoeda(item.precoDiaria)}</td>
                <td>{formatarMoeda(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="total-container">
        <p className="texto-semdesconto">
          <strong>Valor sem desconto:</strong> {formatarMoeda(orcamento.valorBruto)}
        </p>
        {orcamento.valorDesconto > 0 && (
          <p className="texto-desconto">
            <strong>Desconto ({orcamento.descontoPercentual}%):</strong> − {formatarMoeda(orcamento.valorDesconto)}
          </p>
        )}
        <p className="texto-totalcomdesconto">
          <strong>Valor total a pagar:</strong> {formatarMoeda(orcamento.valorTotal)}
        </p>
      </section>

      <div className="container-botoes">
        <Link href="/" className="botao-voltar">
          Novo orçamento
        </Link>
        <BotaoPdf orcamento={orcamento} className="botao-voltar" />
      </div>
    </div>
  );
}
