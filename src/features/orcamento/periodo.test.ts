import { describe, expect, it } from "vitest";
import { diasEntre } from "./periodo";

describe("diasEntre", () => {
  it("conta os dias entre saída e devolução", () => {
    expect(diasEntre("2026-12-10", "2026-12-12")).toBe(2);
    expect(diasEntre("2026-12-30", "2027-01-02")).toBe(3);
  });

  it("mesmo dia conta como 1 diária", () => {
    expect(diasEntre("2026-12-10", "2026-12-10")).toBe(1);
  });

  it("atravessa o horário de verão e fevereiro sem erro", () => {
    expect(diasEntre("2028-02-27", "2028-03-01")).toBe(3);
  });

  it("não sugere nada com datas incompletas ou invertidas", () => {
    expect(diasEntre("", "2026-12-12")).toBeNull();
    expect(diasEntre("2026-12-12", "2026-12-10")).toBeNull();
  });
});
