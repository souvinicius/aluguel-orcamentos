"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home as HomeIcon, FileText } from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Equipamentos",
      href: "/",
      icon: <HomeIcon size={20} />,
    },
    {
      label: "Histórico",
      href: "/historico",
      icon: <FileText size={20} />,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-white border-t shadow-inner">
      <ul className="flex justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={`flex flex-col items-center py-2 ${
                  isActive ? "text-blue-600 font-semibold" : "text-gray-600"
                }`}
              >
                {item.icon}
                <span className="text-xs mt-1">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
