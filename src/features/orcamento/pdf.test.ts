import { describe, expect, it } from "vitest";
import { montarDocumentoPdf, nomeArquivoPdf } from "./pdf";
import type { Orcamento } from "./types";

const orcamento: Orcamento = {
  id: 7,
  status: "pendente",
  criadoEm: null,
  atualizadoEm: null,
  cliente: {
    solicitador: "João da Silva",
    telefone: "",
    projeto: "Clipe",
    dataSaida: "2026-12-10",
    dataProjeto: "2026-12-11",
    dataDevolucao: "2026-12-12",
  },
  diarias: 3,
  descontoPercentual: 10,
  itens: [{ id: 1, equipamentoId: 1, nome: "Câmera", quantidade: 2, precoDiaria: 100, subtotal: 600 }],
  valorBruto: 600,
  valorDesconto: 60,
  valorTotal: 540,
};

describe("PDF do orçamento", () => {
  // 02:30 UTC de 11/12 ainda é dia 10/12 em Brasília
  const texto = JSON.stringify(montarDocumentoPdf(orcamento, new Date("2026-12-11T02:30:00Z"))).replace(/\\u00a0| /g, " ");

  it("mostra o subtotal já com as diárias", () => {
    expect(texto).toContain("R$ 600,00");
    expect(texto).toContain("Subtotal (3 diárias)");
  });

  it("mostra desconto e total", () => {
    expect(texto).toContain("Desconto (10%)");
    expect(texto).toContain("R$ 540,00");
  });

  it("formata datas sem erro de fuso", () => {
    expect(texto).toContain("10/12/2026");
  });

  it("mostra o número e a data de emissão no fuso de Brasília", () => {
    expect(texto).toContain("Nº 7");
    expect(texto).toContain("Emitido em 10/12/2026");
  });

  it("tem a logo no cabeçalho", () => {
    expect(texto).toContain("<svg");
    expect(texto).toContain("locação audiovisual");
  });

  it("gera um nome de arquivo legível", () => {
    expect(nomeArquivoPdf(orcamento)).toBe("orcamento-7-joao-da-silva.pdf");
  });
});
