"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Trava a rolagem da página enquanto `ativo` for true.
 *
 * `overflow: hidden` no body não basta no Safari do iPhone: a página continua
 * rolando por baixo do modal. Fixar o body na posição atual funciona em todos
 * os navegadores; ao destravar, a rolagem volta exatamente para onde estava.
 */
export function useTravarRolagem(ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    const { body, documentElement } = document;
    const y = window.scrollY;
    const anterior = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      overflow: body.style.overflow,
      overscroll: documentElement.style.overscrollBehavior,
    };

    body.style.position = "fixed";
    body.style.top = `-${y}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.overflow = "hidden";
    documentElement.style.overscrollBehavior = "none";

    return () => {
      body.style.position = anterior.position;
      body.style.top = anterior.top;
      body.style.left = anterior.left;
      body.style.right = anterior.right;
      body.style.overflow = anterior.overflow;
      documentElement.style.overscrollBehavior = anterior.overscroll;
      window.scrollTo(0, y);
    };
  }, [ativo]);
}

/**
 * Área da tela realmente visível (descontando o teclado no celular).
 * No iPhone o teclado não diminui a página: ele só cobre a parte de baixo.
 * Posicionar o modal nesta área deixa ele sempre logo acima do teclado.
 */
export function useAreaVisivel(): { top: number; height: number } | null {
  const valor = useSyncExternalStore(assinarAreaVisivel, lerAreaVisivel, () => "");
  if (!valor) return null;
  const [top, height] = valor.split("|").map(Number);
  return { top, height };
}

function assinarAreaVisivel(avisar: () => void) {
  const vv = window.visualViewport;
  vv?.addEventListener("resize", avisar);
  vv?.addEventListener("scroll", avisar);
  return () => {
    vv?.removeEventListener("resize", avisar);
    vv?.removeEventListener("scroll", avisar);
  };
}

/** Texto (valor estável) para o useSyncExternalStore comparar. */
function lerAreaVisivel(): string {
  const vv = window.visualViewport;
  return vv ? `${Math.round(vv.offsetTop)}|${Math.round(vv.height)}` : "";
}
