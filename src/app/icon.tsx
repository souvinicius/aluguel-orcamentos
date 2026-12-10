import { ImageResponse } from "next/og";
import { IconeDoApp } from "./icone-do-app";

// /icon/32 (aba do navegador), /icon/192 e /icon/512 (app instalado)
export function generateImageMetadata() {
  return [32, 192, 512].map((lado) => ({
    id: String(lado),
    size: { width: lado, height: lado },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string> | string }) {
  const lado = Number(await id);
  // Ícones grandes vão sem cantos: o sistema do celular aplica a máscara (maskable).
  return new ImageResponse(<IconeDoApp tamanho={lado} arredondado={lado <= 32} />, {
    width: lado,
    height: lado,
  });
}
