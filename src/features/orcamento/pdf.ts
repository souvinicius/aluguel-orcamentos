import { EMPRESA } from "@/lib/empresa";
import { formatarData, formatarMoeda } from "@/lib/formatacao";
import type { Orcamento } from "./types";

type Celula = string | number | Record<string, unknown>;

const COR = {
  primaria: "#23232b",
  destaque: "#ffc83d",
  texto: "#1c1c22",
  suave: "#6b6b75",
  fundo: "#f5f5f6",
} as const;

/** Símbolo da logo (refletor projetando luz), usado só no PDF. */
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">
<path d="M24 19 L58 5 L58 55 L24 41 Z" fill="${COR.destaque}"/>
<rect x="3" y="15" width="23" height="30" rx="5" fill="${COR.primaria}"/>
<rect x="10" y="45" width="9" height="11" rx="2" fill="${COR.primaria}"/>
</svg>`;

/** Data de hoje (fuso de Brasília) no formato AAAA-MM-DD. */
function hojeEmBrasilia(agora: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
}

function rotulo(texto: string): Celula {
  return { text: texto.toUpperCase(), fontSize: 7.5, bold: true, color: COR.suave, characterSpacing: 0.6 };
}

function blocoInfo(titulo: string, linhas: [string, string][]): Celula {
  return {
    stack: [
      { ...(rotulo(titulo) as object), margin: [0, 0, 0, 6] },
      {
        table: {
          widths: ["auto", "*"],
          body: linhas.map(([k, v]) => [
            { text: k, color: COR.suave, fontSize: 9 },
            { text: v, fontSize: 9.5, bold: true },
          ]),
        },
        layout: { defaultBorder: false, paddingLeft: () => 0, paddingRight: () => 8, paddingTop: () => 2, paddingBottom: () => 2 },
      },
    ],
  };
}

/** Monta a definição do documento pdfmake. Função pura (testável). */
export function montarDocumentoPdf(orcamento: Orcamento, emitidoEm: Date = new Date()) {
  const { cliente, diarias, itens } = orcamento;
  const rotuloDiarias = diarias === 1 ? "1 diária" : `${diarias} diárias`;

  const linhasItens: Celula[][] = itens.map((item) => [
    { text: item.nome },
    { text: String(item.quantidade), alignment: "center" },
    { text: formatarMoeda(item.precoDiaria), alignment: "right" },
    { text: formatarMoeda(item.subtotal), alignment: "right", bold: true },
  ]);

  const linhasTotais: Celula[][] = [
    [{ text: "Valor bruto", color: COR.suave }, { text: formatarMoeda(orcamento.valorBruto), alignment: "right" }],
  ];
  if (orcamento.valorDesconto > 0) {
    linhasTotais.push([
      { text: `Desconto (${orcamento.descontoPercentual}%)`, color: COR.suave },
      { text: `− ${formatarMoeda(orcamento.valorDesconto)}`, alignment: "right" },
    ]);
  }

  return {
    pageSize: "A4",
    pageMargins: [40, 40, 40, 56],
    info: { title: `Orçamento nº ${orcamento.id} – ${cliente.solicitador}`, author: EMPRESA.razaoSocial },
    defaultStyle: { fontSize: 10, color: COR.texto, lineHeight: 1.15 },

    footer: (paginaAtual: number, totalPaginas: number) => ({
      margin: [40, 16, 40, 0],
      columns: [
        { text: `${EMPRESA.razaoSocial} · CNPJ ${EMPRESA.cnpj}`, fontSize: 7.5, color: COR.suave },
        { text: `Página ${paginaAtual} de ${totalPaginas}`, fontSize: 7.5, color: COR.suave, alignment: "right" },
      ],
    }),

    content: [
      // Cabeçalho
      {
        columns: [
          { width: 46, svg: LOGO_SVG, fit: [46, 46] },
          {
            width: "*",
            margin: [10, 2, 0, 0],
            stack: [
              { text: "JCPC", bold: true, fontSize: 20, characterSpacing: 0.8, color: COR.primaria },
              { text: "locação audiovisual", fontSize: 8.5, characterSpacing: 1.2, color: COR.suave },
              { text: `${EMPRESA.nomeExibicao} · CNPJ ${EMPRESA.cnpj}`, fontSize: 7.5, color: COR.suave, margin: [0, 5, 0, 0] },
            ],
          },
          {
            width: "auto",
            alignment: "right",
            stack: [
              { text: "ORÇAMENTO", bold: true, fontSize: 16, color: COR.primaria, characterSpacing: 1 },
              { text: `Nº ${orcamento.id}`, fontSize: 10, bold: true, margin: [0, 2, 0, 0] },
              { text: `Emitido em ${formatarData(hojeEmBrasilia(emitidoEm))}`, fontSize: 8.5, color: COR.suave },
            ],
          },
        ],
      },
      {
        canvas: [{ type: "rect", x: 0, y: 0, w: 515, h: 3, color: COR.destaque }],
        margin: [0, 12, 0, 18],
      },

      // Cliente e período
      {
        columns: [
          blocoInfo("Cliente", [
            ["Solicitante", cliente.solicitador],
            ["Telefone", cliente.telefone || "—"],
            ["Projeto", cliente.projeto || "—"],
          ]),
          blocoInfo("Período", [
            ["Saída", formatarData(cliente.dataSaida)],
            ["Dia do projeto", formatarData(cliente.dataProjeto)],
            ["Devolução", formatarData(cliente.dataDevolucao)],
            ["Diárias", rotuloDiarias],
          ]),
        ],
        columnGap: 24,
        margin: [0, 0, 0, 20],
      },

      // Itens
      {
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ["*", 36, 78, 92],
          body: [
            [
              { text: "Equipamento", style: "cabecalhoTabela" },
              { text: "Qtd.", style: "cabecalhoTabela", alignment: "center" },
              { text: "Valor/diária", style: "cabecalhoTabela", alignment: "right" },
              { text: `Subtotal (${rotuloDiarias})`, style: "cabecalhoTabela", alignment: "right" },
            ],
            ...linhasItens,
          ],
        },
        layout: {
          fillColor: (linha: number) => (linha === 0 ? COR.primaria : linha % 2 === 0 ? COR.fundo : null),
          hLineWidth: () => 0,
          vLineWidth: () => 0,
          paddingLeft: () => 8,
          paddingRight: () => 8,
          paddingTop: () => 6,
          paddingBottom: () => 6,
        },
      },

      // Totais
      {
        columns: [
          { width: "*", text: "" },
          {
            width: 230,
            stack: [
              {
                table: { widths: ["*", "auto"], body: linhasTotais },
                layout: {
                  defaultBorder: false,
                  paddingLeft: () => 8,
                  paddingRight: () => 8,
                  paddingTop: () => 3,
                  paddingBottom: () => 3,
                },
              },
              {
                table: {
                  widths: ["*", "auto"],
                  body: [
                    [
                      { text: "Total a pagar", bold: true, color: "#ffffff", fontSize: 11 },
                      {
                        text: formatarMoeda(orcamento.valorTotal),
                        bold: true,
                        color: "#ffffff",
                        fontSize: 13,
                        alignment: "right",
                      },
                    ],
                  ],
                },
                layout: {
                  fillColor: () => COR.texto,
                  defaultBorder: false,
                  paddingLeft: () => 10,
                  paddingRight: () => 10,
                  paddingTop: () => 8,
                  paddingBottom: () => 8,
                },
                margin: [0, 4, 0, 0],
              },
            ],
          },
        ],
        margin: [0, 14, 0, 0],
      },

      // Observações e assinatura
      {
        unbreakable: true,
        stack: [
          { ...(rotulo("Observações") as object), margin: [0, 28, 0, 4] },
          {
            text: `Este orçamento é válido por ${EMPRESA.validadeOrcamentoDias} dias a partir da emissão. Valores sujeitos a alteração sem aviso prévio.`,
            fontSize: 9,
            color: COR.suave,
          },
          {
            margin: [0, 56, 0, 0],
            columns: [
              { width: "*", text: "" },
              {
                width: 220,
                stack: [
                  { canvas: [{ type: "line", x1: 0, y1: 0, x2: 220, y2: 0, lineWidth: 0.8, lineColor: COR.suave }] },
                  { text: "Assinatura do cliente", alignment: "center", fontSize: 9, color: COR.suave, margin: [0, 4, 0, 0] },
                ],
              },
              { width: "*", text: "" },
            ],
          },
        ],
      },
    ],

    styles: {
      cabecalhoTabela: { bold: true, fontSize: 8.5, color: "#ffffff" },
    },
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

/** Cria o documento pdfmake. A biblioteca (~2 MB) só é carregada quando necessário. */
async function criarPdf(orcamento: Orcamento) {
  const [{ default: pdfMake }, fontes] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  // Dependendo da versão, o vfs_fonts exporta o vfs direto ou dentro de `.vfs`.
  const modulo = fontes.default ?? fontes;
  pdfMake.vfs = modulo.vfs ?? modulo;
  return pdfMake.createPdf(montarDocumentoPdf(orcamento));
}

/** Gera e baixa o PDF. */
export async function baixarPdf(orcamento: Orcamento): Promise<void> {
  (await criarPdf(orcamento)).download(nomeArquivoPdf(orcamento));
}

/** Gera o PDF como arquivo (para compartilhar). */
export async function gerarArquivoPdf(orcamento: Orcamento): Promise<File> {
  const pdf = await criarPdf(orcamento);
  const blob = await new Promise<Blob>((resolve) => pdf.getBlob(resolve));
  return new File([blob], nomeArquivoPdf(orcamento), { type: "application/pdf" });
}
