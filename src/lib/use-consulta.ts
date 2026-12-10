"use client";

import { useCallback, useEffect, useState } from "react";
import { mensagemDeErro } from "./formatacao";

interface Estado<T> {
  chave: string | null;
  tentativa: number;
  dados?: T;
  erro?: string;
}

/**
 * Carrega dados assíncronos com estados de carregando/erro.
 * `carregar` deve ser uma função estável (definida fora do componente).
 * Passe `chave = null` para não carregar nada.
 */
export function useConsulta<T>(chave: string | null, carregar: (chave: string) => Promise<T>) {
  const [tentativa, setTentativa] = useState(0);
  const [estado, setEstado] = useState<Estado<T>>({ chave: null, tentativa: -1 });

  useEffect(() => {
    if (chave === null) return;
    let ativo = true;
    carregar(chave).then(
      (dados) => ativo && setEstado({ chave, tentativa, dados }),
      (erro) => ativo && setEstado({ chave, tentativa, erro: mensagemDeErro(erro) }),
    );
    return () => {
      ativo = false;
    };
  }, [chave, carregar, tentativa]);

  const atual = estado.chave === chave && estado.tentativa === tentativa;
  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

  return {
    dados: atual ? estado.dados : undefined,
    erro: atual ? estado.erro : undefined,
    carregando: chave !== null && !atual,
    recarregar,
  };
}
