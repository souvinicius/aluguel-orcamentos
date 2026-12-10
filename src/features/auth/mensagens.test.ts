import { describe, expect, it } from "vitest";
import { traduzirErroAuth } from "./mensagens";

describe("traduzirErroAuth", () => {
  it.each([
    ["Invalid login credentials", "E-mail ou senha incorretos."],
    ["Database error saving new user", "Este e-mail não tem acesso ao sistema."],
    ["User already registered", "Já existe uma conta com esse e-mail. Use a opção Entrar."],
    ["Email not confirmed", "Seu e-mail ainda não foi confirmado"],
    ["email rate limit exceeded", "Muitas tentativas"],
    ["Password should be at least 6 characters.", "pelo menos 6 caracteres"],
  ])("%s", (original, esperado) => {
    expect(traduzirErroAuth(new Error(original))).toContain(esperado);
  });

  it("mantém mensagens desconhecidas", () => {
    expect(traduzirErroAuth(new Error("Algo estranho"))).toBe("Algo estranho");
  });
});
