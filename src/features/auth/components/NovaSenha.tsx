"use client";

import { useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "../auth-store";
import { traduzirErroAuth } from "../mensagens";

/** Mostrada depois que o usuário abre o link de "esqueci minha senha". */
export function NovaSenha() {
  const terminar = useAuth((s) => s.terminarRecuperacao);
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string>();

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setErro(undefined);
    const { error } = await getSupabase().auth.updateUser({ password: senha });
    setEnviando(false);
    if (error) setErro(traduzirErroAuth(error));
    else terminar();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form onSubmit={enviar} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-md">
        <h1 className="text-center text-xl font-bold">Criar nova senha</h1>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          aria-label="Nova senha"
          placeholder="Nova senha (mín. 6 caracteres)"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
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
          {enviando ? "Salvando..." : "Salvar senha"}
        </button>
      </form>
    </main>
  );
}
