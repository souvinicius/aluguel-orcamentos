import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import { CarrinhoHidratador } from "@/features/orcamento/components/CarrinhoHidratador";
import { ProtecaoAcesso } from "@/features/auth/components/ProtecaoAcesso";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Orçamentos de Locação",
  description: "Orçamentos de locação de equipamentos audiovisuais",
  applicationName: "Orçamentos",
  appleWebApp: { capable: true, title: "Orçamentos", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f5f6fa",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ProtecaoAcesso>
          <CarrinhoHidratador />
          {children}
          <BottomNav />
        </ProtecaoAcesso>
      </body>
    </html>
  );
}
