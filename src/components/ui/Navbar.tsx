"use client";

import React from "react";
import { ShoppingCart, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "./sheet";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="flex items-center gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
              <Menu size={30} />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="p-6">
            <nav className="itens-navbar">
              <a href="#equipamentos" className="texto-navbar">
                Catálogo
              </a>
              <a href="#orcamentos" className="texto-navbar">
                Orçamentos
              </a>
              <a href="#sobre" className="texto-navbar">
                Sobre Nós
              </a>
            </nav>
          </SheetContent>
        </Sheet>

        {/* LOGO / TÍTULO */}
        <h1 className="titulo-aluguel">Aluguel de Equipamentos</h1>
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
