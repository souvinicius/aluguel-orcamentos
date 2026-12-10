"use client";

import type { Session } from "@supabase/supabase-js";
import { create } from "zustand";
import { getSupabase } from "@/lib/supabase/client";
import { useCarrinho } from "@/features/orcamento/carrinho-store";

interface EstadoAuth {
  /** true até a sessão salva no navegador ser lida */
  carregando: boolean;
  sessao: Session | null;
  /** o e-mail logado está na lista de acesso? (null = ainda verificando) */
  autorizado: boolean | null;
  /** usuário abriu o link de "esqueci minha senha" e precisa definir uma nova */
  recuperandoSenha: boolean;
  terminarRecuperacao: () => void;
  sair: () => Promise<void>;
}

export const useAuth = create<EstadoAuth>()((set) => ({
  carregando: true,
  sessao: null,
  autorizado: null,
  recuperandoSenha: false,
  terminarRecuperacao: () => set({ recuperandoSenha: false }),
  sair: async () => {
    await getSupabase().auth.signOut();
    useCarrinho.getState().limpar();
  },
}));

async function verificarAutorizacao(sessao: Session | null) {
  if (!sessao) {
    useAuth.setState({ sessao: null, autorizado: null, carregando: false });
    return;
  }
  useAuth.setState({ sessao, carregando: false });
  const { data, error } = await getSupabase().rpc("usuario_autorizado");
  // Só atualiza se a sessão não mudou enquanto a consulta rodava.
  if (useAuth.getState().sessao?.user.id === sessao.user.id) {
    useAuth.setState({ autorizado: !error && data === true });
  }
}

let iniciado = false;

/** Começa a acompanhar a sessão (login, logout, renovação de token). Chamar uma vez. */
export function iniciarAuth() {
  if (iniciado) return;
  iniciado = true;

  const supabase = getSupabase();
  supabase.auth.onAuthStateChange((evento, sessao) => {
    if (evento === "PASSWORD_RECOVERY") useAuth.setState({ recuperandoSenha: true });
    // Fora do callback para não travar o cliente do Supabase (recomendação da lib).
    setTimeout(() => {
      const atual = useAuth.getState().sessao;
      const mudouUsuario = atual?.user.id !== sessao?.user.id;
      if (mudouUsuario || evento === "INITIAL_SESSION" || evento === "SIGNED_IN") {
        void verificarAutorizacao(sessao);
      } else {
        useAuth.setState({ sessao });
      }
    }, 0);
  });
}
