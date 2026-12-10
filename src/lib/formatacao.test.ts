import { describe, expect, it } from "vitest";
import { formatarData, formatarMoeda, formatarTelefone } from "./formatacao";

describe("formatarData", () => {
  it("não volta um dia por causa do fuso", () => {
    expect(formatarData("2026-12-10")).toBe("10/12/2026");
    expect(formatarData("2026-01-01T00:00:00+00:00")).toBe("01/01/2026");
  });

  it("lida com valores vazios ou fora do padrão", () => {
    expect(formatarData(null)).toBe("—");
    expect(formatarData("")).toBe("—");
    expect(formatarData("ontem")).toBe("ontem");
  });
});

describe("formatarMoeda", () => {
  it("formata em reais", () => {
    expect(formatarMoeda(1234.5).replace(/\s/g, " ")).toBe("R$ 1.234,50");
  });
});

describe("formatarTelefone", () => {
  it.each([
    ["", ""],
    ["1", "(1"],
    ["11", "(11"],
    ["119", "(11) 9"],
    ["1133334444", "(11) 3333-4444"],
    ["11999998888", "(11) 99999-8888"],
    ["(11) 99999-8888 ramal", "(11) 99999-8888"],
    ["119999988887777", "(11) 99999-8888"],
  ])("%s → %s", (entrada, esperado) => {
    expect(formatarTelefone(entrada)).toBe(esperado);
  });
});
