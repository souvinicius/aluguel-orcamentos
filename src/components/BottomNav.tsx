"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home as HomeIcon, LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/auth-store";

const ITENS = [
  {
    rotulo: "Equipamentos",
    href: "/",
    icone: <HomeIcon size={20} />,
    ativo: (p: string) => p === "/" || p === "/orcamento",
  },
  {
    rotulo: "Histórico",
    href: "/historico",
    icone: <FileText size={20} />,
    ativo: (p: string) => p.startsWith("/historico") || /^\/orcamento\/\d+/.test(p),
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const sair = useAuth((s) => s.sair);

  const confirmarSaida = () => {
    if (window.confirm("Sair da conta?")) void sair();
  };

  return (
    <nav className="bottom-navigation" aria-label="Navegação principal">
      <ul className="flex justify-around">
        {ITENS.map((item) => {
          const ativo = item.ativo(pathname);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={`flex flex-col items-center py-2 ${
                  ativo ? "text-blue-600 font-semibold" : "text-gray-600"
                }`}
              >
                {item.icone}
                <span className="text-xs mt-1">{item.rotulo}</span>
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <button onClick={confirmarSaida} className="flex w-full flex-col items-center py-2 text-gray-600">
            <LogOut size={20} />
            <span className="text-xs mt-1">Sair</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
