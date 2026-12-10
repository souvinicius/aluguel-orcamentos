"use client";

import { useState } from "react";
import { mensagemDeErro } from "@/lib/formatacao";
import { baixarPdf } from "../pdf";
import type { Orcamento } from "../types";

interface Props {
  /** O orçamento pronto, ou uma função que o carrega (usada no histórico). */
  orcamento: Orcamento | (() => Promise<Orcamento>);
  className?: string;
  children?: React.ReactNode;
}

export function BotaoPdf({ orcamento, className, children = "Gerar PDF" }: Props) {
  const [gerando, setGerando] = useState(false);

  const gerar = async () => {
    setGerando(true);
    try {
      await baixarPdf(typeof orcamento === "function" ? await orcamento() : orcamento);
    } catch (e) {
      alert(`Não foi possível gerar o PDF: ${mensagemDeErro(e)}`);
    } finally {
      setGerando(false);
    }
  };

  return (
    <button onClick={gerar} disabled={gerando} className={className}>
      {gerando ? "Gerando..." : children}
    </button>
  );
}
