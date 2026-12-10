import { describe, expect, it } from "vitest";
import { arredondarCentavos, calcularOrcamento } from "./calculo";

describe("calcularOrcamento", () => {
  const itens = [
    { id: 1, precoDiaria: 150, quantidade: 2 },
    { id: 2, precoDiaria: 80, quantidade: 1 },
  ];

  it("multiplica cada linha pelas diárias", () => {
    const r = calcularOrcamento(itens, 3, 0);
    expect(r.linhas.map((l) => l.subtotal)).toEqual([900, 240]);
    expect(r.valorBruto).toBe(1140);
    expect(r.valorTotal).toBe(1140);
  });

  it("a soma das linhas sempre bate com o valor bruto", () => {
    const r = calcularOrcamento(itens, 7, 15);
    const soma = r.linhas.reduce((s, l) => s + l.subtotal, 0);
    expect(arredondarCentavos(soma)).toBe(r.valorBruto);
  });

  it("aplica o desconto sobre o valor bruto", () => {
    const r = calcularOrcamento(itens, 2, 10);
    expect(r.valorBruto).toBe(760);
    expect(r.valorDesconto).toBe(76);
    expect(r.valorTotal).toBe(684);
  });

  it("ignora itens com quantidade zero", () => {
    const r = calcularOrcamento([...itens, { id: 3, precoDiaria: 999, quantidade: 0 }], 1, 0);
    expect(r.linhas).toHaveLength(2);
  });

  it("arredonda centavos corretamente", () => {
    const r = calcularOrcamento([{ precoDiaria: 33.33, quantidade: 3 }], 1, 15);
    expect(r.valorBruto).toBe(99.99);
    expect(r.valorDesconto).toBe(15);
    expect(r.valorTotal).toBe(84.99);
  });

  it("orçamento vazio dá zero", () => {
    const r = calcularOrcamento([], 1, 0);
    expect(r).toEqual({ linhas: [], valorBruto: 0, valorDesconto: 0, valorTotal: 0 });
  });

  it("rejeita diárias e desconto inválidos", () => {
    expect(() => calcularOrcamento(itens, 0, 0)).toThrow(RangeError);
    expect(() => calcularOrcamento(itens, 1.5, 0)).toThrow(RangeError);
    expect(() => calcularOrcamento(itens, 1, -5)).toThrow(RangeError);
    expect(() => calcularOrcamento(itens, 1, 120)).toThrow(RangeError);
  });
});
