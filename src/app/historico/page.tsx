"use client";

import { useEffect, useState } from "react";
import {
  listarOrcamentos,
  listarOrcamentoCompleto,
} from "@/app/hooks/useOrcamentos";
import { gerarPdf } from "@/components/ui/GerarPDF";

interface OrcamentoResumo {
  id: number;
  solicitador: string;
  projeto?: string;
  data_projeto: string;
  valor_total: number;
}

export default function HistoricoPage() {
  const [orcamentos, setOrcamentos] = useState<OrcamentoResumo[]>([]);
  const [loadingPdfId, setLoadingPdfId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const data = await listarOrcamentos();
      if (data) setOrcamentos(data as OrcamentoResumo[]);
    };
    fetchData();
  }, []);

  const handleVerPdf = async (orcamentoId: number) => {
    setLoadingPdfId(orcamentoId);
    try {
      const dadosCompletos = await listarOrcamentoCompleto(orcamentoId);
      if (dadosCompletos) {
        gerarPdf(dadosCompletos);
      }
    } finally {
      setLoadingPdfId(null);
    }
  };

  if (orcamentos.length === 0) {
    return <p className="historico-mensagem">Nenhum orçamento encontrado.</p>;
  }

  return (
    <main className="historico-container">
      <h1 className="historico-titulo">Histórico de Orçamentos</h1>

      <div className="historico-grid">
        {orcamentos.map((orc) => (
          <div key={orc.id} className="historico-card">
            <div className="card-top">
              <h2 className="card-solicitador">{orc.solicitador}</h2>
              <span className="card-data">
                {new Date(orc.data_projeto).toLocaleDateString("pt-BR")}
              </span>
            </div>
            <p className="card-projeto">
              <span className="label">Projeto:</span> {orc.projeto ?? "—"}
            </p>
            <p className="card-valor">R$ {orc.valor_total.toFixed(2)}</p>
            <button
              className="card-botao"
              onClick={() => handleVerPdf(orc.id)}
              disabled={loadingPdfId === orc.id}
            >
              {loadingPdfId === orc.id ? "Carregando..." : "Ver PDF"}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
