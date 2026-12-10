"use client";

import { useEffect } from "react";
import { iniciarAuth, useAuth } from "../auth-store";
import { NovaSenha } from "./NovaSenha";
import { TelaLogin } from "./TelaLogin";

/** Só mostra o app para quem está logado e na lista de acesso. */
export function ProtecaoAcesso({ children }: { children: React.ReactNode }) {
  const { carregando, sessao, autorizado, recuperandoSenha, sair } = useAuth();

  useEffect(() => {
    iniciarAuth();
  }, []);

  if (carregando) return <p className="mt-20 text-center text-gray-500">Carregando...</p>;
  if (recuperandoSenha) return <NovaSenha />;
  if (!sessao) return <TelaLogin />;
  if (autorizado === null) return <p className="mt-20 text-center text-gray-500">Verificando acesso...</p>;

  if (!autorizado) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
        <p>
          A conta <strong>{sessao.user.email}</strong> não tem acesso a este sistema.
        </p>
        <button onClick={() => void sair()} className="rounded-lg bg-gray-800 px-4 py-2 text-white">
          Sair
        </button>
      </main>
    );
  }

  return <>{children}</>;
}
