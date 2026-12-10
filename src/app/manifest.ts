import type { MetadataRoute } from "next";

/** Permite instalar o app na tela inicial do celular (abre em tela cheia, sem barra do navegador). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Orçamentos de Locação",
    short_name: "Orçamentos",
    description: "Orçamentos de locação de equipamentos audiovisuais",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f6fa",
    theme_color: "#f5f6fa",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
