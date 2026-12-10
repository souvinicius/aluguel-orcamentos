import { describe, expect, it } from "vitest";
import { montarOrcamento } from "./api";

describe("montarOrcamento", () => {
  const linha = {
    id: 42,
    solicitador: "Fulano",
    telefone: null,
    projeto: "Clipe",
    data_projeto: "2026-12-12",
    data_saida: "2026-12-11",
    data_devolucao: "2026-12-13",
    diarias: 2,
    desconto: 10,
    valor_bruto: 500,
    valor_total: 450,
  };

  const itens = [
    { orcamento_id: 42, equipamento_id: 1, quantidade: 2, valor_unitario: 100, subtotal: 400 },
    { orcamento_id: 42, equipamento_id: 9, quantidade: 1, valor_unitario: 50, subtotal: 100 },
  ];

  it("usa os valores salvos e converte para o formato das telas", () => {
    const orc = montarOrcamento(linha, itens, new Map([[1, "Câmera"]]));
    expect(orc.cliente.telefone).toBe("");
    expect(orc.valorDesconto).toBe(50);
    expect(orc.itens[0]).toEqual({
      equipamentoId: 1,
      nome: "Câmera",
      quantidade: 2,
      precoDiaria: 100,
      subtotal: 400,
    });
  });

  it("não quebra se o equipamento saiu do catálogo", () => {
    const orc = montarOrcamento(linha, itens, new Map());
    expect(orc.itens[1].nome).toContain("#9");
  });
});
