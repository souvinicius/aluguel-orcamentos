import { describe, expect, it } from "vitest";
import { CLIENTE_VAZIO, validarCliente } from "./validacao";

const valido = {
  ...CLIENTE_VAZIO,
  solicitador: "Fulano",
  dataSaida: "2026-12-10",
  dataProjeto: "2026-12-11",
  dataDevolucao: "2026-12-12",
};

describe("validarCliente", () => {
  it("aceita dados completos", () => {
    expect(validarCliente(valido)).toEqual({});
  });

  it("aceita saída, projeto e devolução no mesmo dia", () => {
    const d = "2026-12-10";
    expect(validarCliente({ ...valido, dataSaida: d, dataProjeto: d, dataDevolucao: d })).toEqual({});
  });

  it("exige os campos obrigatórios", () => {
    expect(Object.keys(validarCliente(CLIENTE_VAZIO)).sort()).toEqual(
      ["dataDevolucao", "dataProjeto", "dataSaida", "solicitador"].sort(),
    );
  });

  it("recusa telefone incompleto, mas aceita vazio", () => {
    expect(validarCliente({ ...valido, telefone: "(11) 9999" }).telefone).toBeDefined();
    expect(validarCliente({ ...valido, telefone: "(11) 99999-8888" })).toEqual({});
  });

  it("recusa datas fora de ordem", () => {
    expect(validarCliente({ ...valido, dataDevolucao: "2026-12-09" }).dataDevolucao).toBeDefined();
    expect(validarCliente({ ...valido, dataProjeto: "2026-12-09" }).dataProjeto).toBeDefined();
    expect(validarCliente({ ...valido, dataProjeto: "2026-12-20" }).dataProjeto).toBeDefined();
  });
});
