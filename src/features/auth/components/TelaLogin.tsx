"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Campo } from "@/components/ui/campo";
import { Input } from "@/components/ui/input";
import { getSupabase } from "@/lib/supabase/client";
import { erroDoLinkNaUrl, traduzirErroAuth } from "../mensagens";
import { Aviso, MolduraAuth } from "./MolduraAuth";

type Modo = "entrar" | "criar" | "esqueci";

const TEXTOS: Record<Modo, { subtitulo: string; botao: string }> = {
  entrar: { subtitulo: "Entre com seu e-mail e senha", botao: "Entrar" },
  criar: { subtitulo: "Primeiro acesso: crie sua senha", botao: "Criar conta" },
  esqueci: { subtitulo: "Enviaremos um link para criar uma nova senha", botao: "Enviar link" },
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
    <MolduraAuth subtitulo={TEXTOS[modo].subtitulo}>
      <form onSubmit={enviar} className="space-y-4">
        {aviso && <Aviso tipo="sucesso">{aviso}</Aviso>}

        <Campo id="email" rotulo="E-mail">
          <Input
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Campo>

        {modo !== "esqueci" && (
          <Campo id="senha" rotulo={modo === "criar" ? "Crie uma senha" : "Senha"} dica={modo === "criar" ? "Mínimo de 6 caracteres." : undefined}>
            <Input
              type="password"
              required
              minLength={6}
              autoComplete={modo === "criar" ? "new-password" : "current-password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </Campo>
        )}

        {erro && <Aviso tipo="erro">{erro}</Aviso>}

        <Button type="submit" size="lg" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" />}
          {enviando ? "Aguarde..." : TEXTOS[modo].botao}
        </Button>
      </form>

      <div className="mt-4 flex flex-col items-center gap-1 border-t pt-4 text-sm">
        {modo !== "entrar" && (
          <Button variant="link" size="sm" onClick={() => trocarModo("entrar")}>
            Já tenho conta — entrar
          </Button>
        )}
        {modo !== "criar" && (
          <Button variant="link" size="sm" onClick={() => trocarModo("criar")}>
            Primeiro acesso? Criar conta
          </Button>
        )}
        {modo !== "esqueci" && (
          <Button variant="link" size="sm" className="text-muted-foreground" onClick={() => trocarModo("esqueci")}>
            Esqueci minha senha
          </Button>
        )}
      </div>
    </MolduraAuth>
  );
}
