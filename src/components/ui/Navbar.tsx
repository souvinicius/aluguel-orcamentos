"use client";

import React from "react";
import { ShoppingCart, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "./sheet";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center">
      {/* ESQUERDA: LOGO + MENU */}
      <div className="flex items-center gap-4">
        {/* MENU SANDUÍCHE */}
        <Sheet>
          <SheetTrigger asChild>
            <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
              <Menu size={24} />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="p-6">
            <nav className="flex flex-col gap-4">
              <a
                href="#equipamentos"
                className="text-lg font-medium text-blue-700 hover:underline"
              >
                Catálogo
              </a>
              <a
                href="#orcamentos"
                className="text-lg font-medium text-blue-700 hover:underline"
              >
                Orçamentos
              </a>
              <a
                href="#sobre"
                className="text-lg font-medium text-blue-700 hover:underline"
              >
                Sobre Nós
              </a>
            </nav>
          </SheetContent>
        </Sheet>

        {/* LOGO / TÍTULO */}
        <h1 className="text-2xl font-bold text-blue-700">
          Aluguel de Equipamentos
        </h1>
      </div>

      {/* DIREITA: CARRINHO */}
      <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
        <ShoppingCart size={20} />
        <span className="hidden sm:inline">Carrinho</span>
      </button>
    </nav>
  );
};

export default Navbar;
