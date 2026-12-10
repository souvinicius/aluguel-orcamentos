"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { iniciarAuth, useAuth } from "../auth-store";
import { MolduraAuth } from "./MolduraAuth";
import { NovaSenha } from "./NovaSenha";
import { TelaLogin } from "./TelaLogin";

function Carregando({ texto }: { texto: string }) {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" />
      {texto}
    </div>
  );
}

/** Só mostra o app para quem está logado e na lista de acesso. */
export function ProtecaoAcesso({ children }: { children: React.ReactNode }) {
  const { carregando, sessao, autorizado, recuperandoSenha, sair } = useAuth();

  useEffect(() => {
    iniciarAuth();
  }, []);

  if (carregando) return <Carregando texto="Carregando..." />;
  if (recuperandoSenha) return <NovaSenha />;
  if (!sessao) return <TelaLogin />;
  if (autorizado === null) return <Carregando texto="Verificando acesso..." />;

  if (!autorizado) {
    return (
      <MolduraAuth subtitulo="Acesso não liberado">
        <p className="text-center text-sm">
          A conta <strong className="break-all">{sessao.user.email}</strong> não tem acesso a este sistema.
        </p>
        <Button variant="outline" className="mt-4 w-full" onClick={() => void sair()}>
          Sair
        </Button>
      </MolduraAuth>
    );
  }

  return <>{children}</>;
}
