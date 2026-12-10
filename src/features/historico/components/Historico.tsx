"use client";

import Link from "next/link";
import { MensagemErro } from "@/components/MensagemErro";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import { useConsulta } from "@/lib/use-consulta";
import { buscarOrcamento, listarOrcamentos } from "@/features/orcamento/api";
import { BotaoPdf } from "@/features/orcamento/components/BotaoPdf";

export function Historico() {
  const { dados: orcamentos, carregando, erro, recarregar } = useConsulta("historico", listarOrcamentos);

  if (erro) return <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />;
  if (carregando || !orcamentos) return <p className="historico-mensagem">Carregando...</p>;
  if (orcamentos.length === 0) return <p className="historico-mensagem">Nenhum orçamento encontrado.</p>;

  return (
    <main className="historico-container">
      <h1 className="historico-titulo">Histórico de Orçamentos</h1>

      <div className="historico-grid">
        {orcamentos.map((orc) => (
          <div key={orc.id} className="historico-card">
            <div className="card-top">
              <h2 className="card-solicitador">{orc.solicitador}</h2>
              <span className="card-data">{formatarData(orc.dataProjeto)}</span>
            </div>
            <p className="card-projeto">
              <span className="label">Projeto:</span> {orc.projeto || "—"}
            </p>
            <p className="card-valor">{formatarMoeda(orc.valorTotal)}</p>
            <div className="flex gap-2">
              <Link href={`/orcamento/${orc.id}`} className="card-botao flex-1 text-center">
                Ver
              </Link>
              <BotaoPdf orcamento={() => buscarOrcamento(orc.id)} className="card-botao flex-1">
                PDF
              </BotaoPdf>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
