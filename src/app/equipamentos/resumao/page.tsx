"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface PedidoInfo {
  nome: string;
  telefone?: string;
  projeto?: string;
  dataSaida: string;
  dataDevolucao: string;
  diarias: number;
}

interface PedidoDados {
  info: PedidoInfo;
  equipamentos: {
    id: number;
    nome: string;
    preco: number;
    categoria: string;
    quantidade: number;
  }[];
  desconto: number;
}

export default function ResumoPedidoPage() {
  const [pedido, setPedido] = useState<PedidoDados | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("pedidoDados");
    if (stored) {
      setPedido(JSON.parse(stored));
    }
  }, []);

  if (!pedido) {
    return <p style={{ textAlign: "center" }}>Nenhum pedido encontrado.</p>;
  }

  const totalSemDesconto = pedido.equipamentos.reduce(
    (acc, eq) => acc + eq.preco * eq.quantidade,
    0
  );

  const totalComDesconto =
    pedido.desconto > 0
      ? totalSemDesconto * (1 - pedido.desconto / 100)
      : totalSemDesconto;

  return (
    <div className="resumo-container animate-fade-in">
      <h1 className="titulo-catalogo">Resumo do Pedido</h1>

      {/* Informações */}
      <section className="resumo-section">
        <h2>Informações do Cliente</h2>
        <ul>
          <li>
            <strong>Solicitador:</strong> {pedido.info.nome}
          </li>
          <li>
            <strong>Telefone:</strong> {pedido.info.telefone || "—"}
          </li>
          <li>
            <strong>Projeto:</strong> {pedido.info.projeto || "—"}
          </li>
          <li>
            <strong>Data Saída:</strong> {pedido.info.dataSaida}
          </li>
          <li>
            <strong>Data Devolução:</strong> {pedido.info.dataDevolucao}
          </li>
          <li>
            <strong>Diárias:</strong> {pedido.info.diarias}
          </li>
        </ul>
      </section>

      {/* Itens */}
      <section className="resumo-section">
        <h2>Itens Selecionados</h2>
        <table className="resumo-tabela">
          <thead>
            <tr>
              <th>Qtd</th>
              <th>Descrição</th>
              <th>Valor Unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {pedido.equipamentos.map((item) => (
              <tr key={item.id}>
                <td>{item.quantidade}</td>
                <td>{item.nome}</td>
                <td>R$ {item.preco.toFixed(2)}</td>
                <td>R$ {(item.quantidade * item.preco).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Totais */}
      <section className="total-container">
        <p className="texto-semdesconto">
          <strong>Valor sem desconto:</strong> R$ {totalSemDesconto.toFixed(2)}
        </p>
        {pedido.desconto > 0 && (
          <p className="texto-desconto">
            <strong>Desconto aplicado:</strong> {pedido.desconto}%
          </p>
        )}
        <p className="texto-totalcomdesconto">
          <strong>Valor total a pagar:</strong> R$ {totalComDesconto.toFixed(2)}
        </p>
      </section>

      {/* Botões fixos */}
      <div className="container-botoes">
        <button className="botao-voltar" onClick={() => router.push("/")}>
          Voltar
        </button>
        <button
          className="botao-confirmar"
          onClick={() => alert("Gerar PDF em breve...")}
        >
          Gerar PDF
        </button>
      </div>
    </div>
  );
}
