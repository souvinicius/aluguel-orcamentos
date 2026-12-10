"use client";

import { useEffect } from "react";
import { useCarrinho } from "../carrinho-store";

/** Carrega o carrinho salvo no navegador depois da primeira renderização. */
export function CarrinhoHidratador() {
  useEffect(() => {
    void useCarrinho.persist.rehydrate();
  }, []);
  return null;
}
