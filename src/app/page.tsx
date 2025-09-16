"use client";

import React from "react";
import { useEquipamentos } from "./hooks/useEquipamentos";
import Navbar from "@/components/ui/Navbar";

const Home = () => {
  const { equipamentos, loading } = useEquipamentos();
  return (
    <>
      <Navbar />

      <main className="fundo-pagina">
        <h2 className="titulo-catalogo">Catálogo de equipamentos</h2>

        {loading ? (
          <p className="text-center text-gray-600">
            Carregando equipamentos...
          </p>
        ) : (
          <div
            id="equipamentos"
            className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 justify-center place-items-center"
          >
            {equipamentos.map((item) => (
              <div key={item.id} className="card">
                <h3 className="text-xl font-bold mb-2">{item.nome}</h3>
                <p className="text-gray-600 mb-1">{item.categoria}</p>
                <p className=" font-semibold mb-6">R$ {item.preco}</p>
                <button className="px-6 py-2 bg-black text-white font-bold rounded-xl shadow-md hover:bg-gray-800 transition-all">
                  Alugar
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default Home;
