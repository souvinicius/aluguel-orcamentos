"use client";

import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mensagemDeErro } from "@/lib/formatacao";
import { baixarPdf } from "../pdf";
import type { Orcamento } from "../types";

type PropsBotao = React.ComponentProps<typeof Button>;

interface Props extends Omit<PropsBotao, "onClick"> {
  /** O orçamento pronto, ou uma função que o carrega (usada no histórico). */
  orcamento: Orcamento | (() => Promise<Orcamento>);
  /** texto do botão; sem texto vira só ícone */
  texto?: string;
}

export function BotaoPdf({ orcamento, texto = "Baixar PDF", ...props }: Props) {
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
    <Button onClick={gerar} disabled={gerando} aria-label={texto || "Baixar PDF"} {...props}>
      {gerando ? <Loader2 className="animate-spin" /> : <FileDown />}
      {texto && (gerando ? "Gerando..." : texto)}
    </Button>
  );
}
