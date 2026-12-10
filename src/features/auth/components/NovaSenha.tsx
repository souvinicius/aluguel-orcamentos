"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Campo } from "@/components/ui/campo";
import { Input } from "@/components/ui/input";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "../auth-store";
import { traduzirErroAuth } from "../mensagens";
import { Aviso, MolduraAuth } from "./MolduraAuth";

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
    <MolduraAuth subtitulo="Crie uma nova senha">
      <form onSubmit={enviar} className="space-y-4">
        <Campo id="nova-senha" rotulo="Nova senha" dica="Mínimo de 6 caracteres.">
          <Input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </Campo>
        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <Button type="submit" size="lg" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" />}
          {enviando ? "Salvando..." : "Salvar senha"}
        </Button>
      </form>
    </MolduraAuth>
  );
}
