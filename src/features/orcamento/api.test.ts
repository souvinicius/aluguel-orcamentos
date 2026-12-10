import { describe, expect, it } from "vitest";
import { montarOrcamento, parametrosSalvarOrcamento } from "./api";
import { CLIENTE_VAZIO } from "./validacao";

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
    criado_em: null,
    criado_por: null,
    status: "aprovado",
    atualizado_em: null,
  };

  const itens = [
    {
      id: 2,
      orcamento_id: 42,
      equipamento_id: null,
      nome_equipamento: "Refletor antigo",
      categoria_equipamento: "Iluminação",
      quantidade: 1,
      valor_unitario: 50,
      subtotal: 100,
    },
    {
      id: 1,
      orcamento_id: 42,
      equipamento_id: 1,
      nome_equipamento: "Câmera",
      categoria_equipamento: null,
      quantidade: 2,
      valor_unitario: 100,
      subtotal: 400,
    },
  ];

  it("usa os valores e nomes salvos no orçamento, na ordem em que foram adicionados", () => {
    const orc = montarOrcamento(linha, itens);
    expect(orc.cliente.telefone).toBe("");
    expect(orc.valorDesconto).toBe(50);
    expect(orc.itens.map((i) => i.nome)).toEqual(["Câmera", "Refletor antigo"]);
    expect(orc.itens[1].equipamentoId).toBeNull();
    expect(orc.status).toBe("aprovado");
  });

  it("limpa sujeira de ponto flutuante", () => {
    const orc = montarOrcamento({ ...linha, valor_total: 449.99999999999994 }, itens);
    expect(orc.valorTotal).toBe(450);
  });
});

describe("parametrosSalvarOrcamento", () => {
  const equipamento = { id: 7, nome: "Tripé", categoria: "Suportes", precoDiaria: 35, ativo: true };
  const cliente = {
    ...CLIENTE_VAZIO,
    solicitador: "  Fulano ",
    dataSaida: "2026-12-10",
    dataProjeto: "2026-12-10",
    dataDevolucao: "2026-12-11",
  };

  it("envia valores calculados pela regra única", () => {
    const p = parametrosSalvarOrcamento({
      cliente,
      diarias: 2,
      descontoPercentual: 10,
      itens: [{ equipamento, quantidade: 3 }],
    });
    expect(p.orcamento.solicitador).toBe("Fulano");
    expect(p.orcamento.valor_bruto).toBe(210);
    expect(p.orcamento.valor_total).toBe(189);
    expect(p.itens).toEqual([{ equipamento_id: 7, quantidade: 3, subtotal: 210 }]);
  });

  it("recusa orçamento sem itens", () => {
    expect(() =>
      parametrosSalvarOrcamento({ cliente, diarias: 1, descontoPercentual: 0, itens: [{ equipamento, quantidade: 0 }] }),
    ).toThrow(/pelo menos um equipamento/);
  });
});
