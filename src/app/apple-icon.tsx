import { ImageResponse } from "next/og";
import { IconeDoApp } from "./icone-do-app";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Ícone da tela inicial do iPhone (o iOS arredonda os cantos sozinho). */
export default function AppleIcon() {
  return new ImageResponse(<IconeDoApp tamanho={180} arredondado={false} />, size);
}
