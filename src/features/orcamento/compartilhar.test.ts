import { describe, expect, it } from "vitest";
import { linkWhatsApp, numeroWhatsApp, textoDoOrcamento } from "./compartilhar";
import type { Orcamento } from "./types";

const orcamento: Orcamento = {
  id: 42,
  status: "pendente",
  criadoEm: null,
  atualizadoEm: null,
  cliente: {
    solicitador: "Ju Damásio ",
    telefone: "(21) 96446-4125",
    projeto: "Orçamento Du Curve",
    dataSaida: "2025-10-15",
    dataProjeto: "2025-10-16",
    dataDevolucao: "2025-10-17",
  },
  diarias: 1,
  descontoPercentual: 30,
  itens: [],
  valorBruto: 11050,
  valorDesconto: 3315,
  valorTotal: 7735,
};

describe("compartilhar no WhatsApp", () => {
  it("monta a mensagem com o essencial", () => {
    const texto = textoDoOrcamento(orcamento);
    expect(texto).toContain("Olá, Ju!");
    expect(texto).toContain("orçamento nº 42");
    expect(texto).toContain("JCPC Silva Serviços Diversos e Locação");
    expect(texto).toContain("16/10/2025 · 1 diária");
    expect(texto).toContain("Total: R$ 7.735,00");
  });

  it.each([
    ["(21) 96446-4125", "5521964464125"],
    ["(11) 3333-4444", "551133334444"],
    ["+55 21 96446-4125", "5521964464125"],
    ["(44) 444", null],
    ["", null],
  ])("número %j → %j", (telefone, esperado) => {
    expect(numeroWhatsApp(telefone)).toBe(esperado);
  });

  it("abre a conversa com o cliente quando tem telefone", () => {
    expect(linkWhatsApp(orcamento)).toMatch(/^https:\/\/wa\.me\/5521964464125\?text=Ol%C3%A1/);
  });

  it("sem telefone, deixa escolher o contato", () => {
    const semTelefone = { ...orcamento, cliente: { ...orcamento.cliente, telefone: "" } };
    expect(linkWhatsApp(semTelefone)).toMatch(/^https:\/\/wa\.me\/\?text=/);
  });
});
