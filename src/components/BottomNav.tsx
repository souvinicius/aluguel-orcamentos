"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home as HomeIcon } from "lucide-react";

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
      </ul>
    </nav>
  );
}
