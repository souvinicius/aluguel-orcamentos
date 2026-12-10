import { EMPRESA } from "@/lib/empresa";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import { gerarArquivoPdf } from "./pdf";
import type { Orcamento } from "./types";

/** Nome curto para a saudação: "Ju Damásio " → "Ju". */
function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? "";
}

/** Mensagem que acompanha o PDF. */
export function textoDoOrcamento(orcamento: Orcamento): string {
  const nome = primeiroNome(orcamento.cliente.solicitador);
  const diarias = orcamento.diarias === 1 ? "1 diária" : `${orcamento.diarias} diárias`;
  const projeto = orcamento.cliente.projeto ? ` (${orcamento.cliente.projeto.trim()})` : "";
  return [
    `Olá${nome ? `, ${nome}` : ""}! Segue o orçamento nº ${orcamento.id} da ${EMPRESA.nomeExibicao}${projeto}.`,
    `Projeto em ${formatarData(orcamento.cliente.dataProjeto)} · ${diarias}`,
    `Total: ${formatarMoeda(orcamento.valorTotal).replace(/\s/g, " ")}`,
    `Válido por ${EMPRESA.validadeOrcamentoDias} dias.`,
  ].join("\n");
}

/** Número no formato do WhatsApp (55 + DDD + número), ou null se incompleto. */
export function numeroWhatsApp(telefone: string): string | null {
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) return digitos;
  return null;
}

export function linkWhatsApp(orcamento: Orcamento): string {
  const numero = numeroWhatsApp(orcamento.cliente.telefone);
  const texto = encodeURIComponent(textoDoOrcamento(orcamento));
  return numero ? `https://wa.me/${numero}?text=${texto}` : `https://wa.me/?text=${texto}`;
}

export type ResultadoCompartilhar = "compartilhado" | "cancelado" | "whatsapp-web";

/**
 * No celular: abre o compartilhamento do sistema com o PDF anexado (escolhe WhatsApp e contato).
 * Onde não dá para compartilhar arquivo (computador): baixa o PDF e abre o WhatsApp com a mensagem.
 */
export async function compartilharOrcamento(orcamento: Orcamento): Promise<ResultadoCompartilhar> {
  const arquivo = await gerarArquivoPdf(orcamento);
  const dados = { files: [arquivo], title: `Orçamento nº ${orcamento.id}`, text: textoDoOrcamento(orcamento) };

  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [arquivo] })) {
    try {
      await navigator.share(dados);
      return "compartilhado";
    } catch (erro) {
      if (erro instanceof DOMException && erro.name === "AbortError") return "cancelado";
      throw erro;
    }
  }

  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = url;
  link.download = arquivo.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  window.open(linkWhatsApp(orcamento), "_blank", "noopener");
  return "whatsapp-web";
}
