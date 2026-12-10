"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { erroDoLinkNaUrl, traduzirErroAuth } from "../mensagens";

type Modo = "entrar" | "criar" | "esqueci";

const TITULOS: Record<Modo, string> = {
  entrar: "Entrar",
  criar: "Primeiro acesso",
  esqueci: "Recuperar senha",
};

export function TelaLogin() {
  const [modo, setModo] = useState<Modo>("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Link de e-mail com erro (ex.: confirmação clicada duas vezes) chega como #error=... na URL.
  const [erro, setErro] = useState<string | undefined>(() =>
    typeof window === "undefined" ? undefined : erroDoLinkNaUrl(window.location.hash),
  );
  const [aviso, setAviso] = useState<string>();

  useEffect(() => {
    if (window.location.hash.includes("error")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const trocarModo = (novo: Modo) => {
    setModo(novo);
    setErro(undefined);
    setAviso(undefined);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(undefined);
    setAviso(undefined);
    setEnviando(true);

    const supabase = getSupabase();
    const emailLimpo = email.trim().toLowerCase();
    const origem = window.location.origin;

    try {
      if (modo === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({ email: emailLimpo, password: senha });
        if (error) throw error;
      } else if (modo === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email: emailLimpo,
          password: senha,
          options: { emailRedirectTo: origem },
        });
        if (error) throw error;
        if (!data.session) {
          setAviso("Conta criada! Enviamos um link de confirmação para o seu e-mail. Depois de confirmar, é só entrar.");
          setModo("entrar");
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(emailLimpo, { redirectTo: origem });
        if (error) throw error;
        setAviso("Se esse e-mail tiver acesso, você vai receber um link para criar uma nova senha.");
        setModo("entrar");
      }
    } catch (erroAuth) {
      setErro(traduzirErroAuth(erroAuth));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form onSubmit={enviar} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-md">
        <div className="text-center">
          <h1 className="text-xl font-bold">Orçamentos</h1>
          <p className="text-sm text-gray-500">{TITULOS[modo]}</p>
        </div>

        {aviso && <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">{aviso}</p>}

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        {modo !== "esqueci" && (
          <div className="space-y-1">
            <label htmlFor="senha" className="text-sm font-medium">
              {modo === "criar" ? "Crie uma senha (mín. 6 caracteres)" : "Senha"}
            </label>
            <input
              id="senha"
              type="password"
              required
              minLength={6}
              autoComplete={modo === "criar" ? "new-password" : "current-password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
        )}

        {erro && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {enviando
            ? "Aguarde..."
            : modo === "entrar"
              ? "Entrar"
              : modo === "criar"
                ? "Criar conta"
                : "Enviar link"}
        </button>

        <div className="flex flex-col items-center gap-1 text-sm">
          {modo !== "entrar" && (
            <button type="button" onClick={() => trocarModo("entrar")} className="text-blue-600 hover:underline">
              Já tenho conta — entrar
            </button>
          )}
          {modo !== "criar" && (
            <button type="button" onClick={() => trocarModo("criar")} className="text-blue-600 hover:underline">
              Primeiro acesso? Criar conta
            </button>
          )}
          {modo !== "esqueci" && (
            <button type="button" onClick={() => trocarModo("esqueci")} className="text-gray-500 hover:underline">
              Esqueci minha senha
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
