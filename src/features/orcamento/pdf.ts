import { EMPRESA } from "@/lib/empresa";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import type { Orcamento } from "./types";

type Celula = string | number | Record<string, unknown>;

/** Monta a definição do documento pdfmake. Função pura, sem efeitos — fácil de testar. */
export function montarDocumentoPdf(orcamento: Orcamento) {
  const { cliente, diarias, itens } = orcamento;
  const rotuloDiarias = diarias === 1 ? "1 diária" : `${diarias} diárias`;

  const linhasItens: Celula[][] = itens.map((item) => [
    item.nome,
    { text: String(item.quantidade), alignment: "center" },
    { text: formatarMoeda(item.precoDiaria), alignment: "right" },
    { text: formatarMoeda(item.subtotal), alignment: "right" },
  ]);

  const linhasTotais: Celula[][] = [["Valor bruto", { text: formatarMoeda(orcamento.valorBruto), alignment: "right" }]];
  if (orcamento.valorDesconto > 0) {
    linhasTotais.push([
      `Desconto (${orcamento.descontoPercentual}%)`,
      { text: `− ${formatarMoeda(orcamento.valorDesconto)}`, alignment: "right" },
    ]);
  }
  linhasTotais.push([
    { text: "Valor total a pagar", bold: true },
    { text: formatarMoeda(orcamento.valorTotal), bold: true, alignment: "right" },
  ]);

  return {
    info: { title: `Orçamento nº ${orcamento.id} – ${cliente.solicitador}` },
    content: [
      {
        margin: [0, 0, 0, 20],
        stack: [
          { text: EMPRESA.razaoSocial, bold: true, alignment: "center" },
          { text: `CNPJ: ${EMPRESA.cnpj}`, alignment: "center" },
        ],
      },
      { text: "ORÇAMENTO DE LOCAÇÃO DE EQUIPAMENTOS", style: "header" },
      { text: `Nº ${orcamento.id}`, alignment: "center", margin: [0, 4, 0, 0] },
      {
        margin: [0, 20, 0, 20],
        table: {
          widths: ["auto", "*"],
          body: [
            ["Solicitador:", cliente.solicitador],
            ["Telefone:", cliente.telefone || "—"],
            ["Projeto:", cliente.projeto || "—"],
            ["Data de Saída:", formatarData(cliente.dataSaida)],
            ["Data do Projeto:", formatarData(cliente.dataProjeto)],
            ["Data de Devolução:", formatarData(cliente.dataDevolucao)],
            ["Período:", rotuloDiarias],
          ],
        },
        layout: "noBorders",
      },
      {
        table: {
          headerRows: 1,
          widths: ["*", "auto", "auto", "auto"],
          body: [
            [
              { text: "Equipamento", style: "tableHeader" },
              { text: "Qtd.", style: "tableHeader", alignment: "center" },
              { text: "Valor/diária", style: "tableHeader", alignment: "right" },
              { text: `Subtotal (${rotuloDiarias})`, style: "tableHeader", alignment: "right" },
            ],
            ...linhasItens,
          ],
        },
        layout: "lightHorizontalLines",
      },
      {
        margin: [0, 20, 0, 0],
        table: { widths: ["*", "auto"], body: linhasTotais },
        layout: "lightHorizontalLines",
      },
      { text: "Observações:", style: "subheader", margin: [0, 20, 0, 5] },
      {
        text: `Este orçamento é válido por ${EMPRESA.validadeOrcamentoDias} dias. Valores sujeitos a alteração sem aviso prévio.`,
        fontSize: 10,
        italics: true,
      },
      {
        text: "____________________________________\nAssinatura do Cliente",
        alignment: "center",
        margin: [0, 50, 0, 0],
      },
    ],
    styles: {
      header: { fontSize: 18, bold: true, alignment: "center" },
      subheader: { fontSize: 12, bold: true },
      tableHeader: { bold: true, fontSize: 11 },
    },
    defaultStyle: { fontSize: 11 },
  };
}

export function nomeArquivoPdf(orcamento: Orcamento): string {
  const slug = orcamento.cliente.solicitador
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `orcamento-${orcamento.id}${slug ? `-${slug}` : ""}.pdf`;
}

/** Gera e baixa o PDF. O pdfmake (~2 MB) só é carregado quando necessário. */
export async function baixarPdf(orcamento: Orcamento): Promise<void> {
  const [{ default: pdfMake }, fontes] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  // Dependendo da versão, o vfs_fonts exporta o vfs direto ou dentro de `.vfs`.
  const modulo = fontes.default ?? fontes;
  pdfMake.vfs = modulo.vfs ?? modulo;

  pdfMake.createPdf(montarDocumentoPdf(orcamento)).download(nomeArquivoPdf(orcamento));
}
