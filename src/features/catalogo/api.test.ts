import { describe, expect, it } from "vitest";
import { equipamentoDoBanco, validarEquipamento } from "./api";

describe("equipamentoDoBanco", () => {
  it("limpa espaços e completa categoria vazia", () => {
    expect(equipamentoDoBanco({ id: 1, nome: "Aputure 1200d ", categoria: null, preco: 1200, ativo: true })).toEqual({
      id: 1,
      nome: "Aputure 1200d",
      categoria: "Sem categoria",
      precoDiaria: 1200,
      ativo: true,
    });
  });
});

describe("validarEquipamento", () => {
  it("aceita dados completos (preço zero inclusive)", () => {
    expect(validarEquipamento({ nome: "Tripé", categoria: "Suportes", precoDiaria: 0 })).toEqual({});
  });

  it("aponta cada campo faltando", () => {
    expect(Object.keys(validarEquipamento({ nome: " ", categoria: "", precoDiaria: null })).sort()).toEqual([
      "categoria",
      "nome",
      "precoDiaria",
    ]);
  });
});
