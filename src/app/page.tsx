"use client";

import React from "react";
import { useEquipamentos } from "./hooks/useEquipamentos";
import Navbar from "@/components/ui/Navbar";

const Home = () => {
  const { equipamentos, loading } = useEquipamentos();
  return (
    <>
      <Navbar />

      <main className="px-6 py-16 bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-100 min-h-screen">
        {/* TÍTULO DA PÁGINA */}
        <h2 className="text-4xl md:text-5xl font-extrabold text-center text-blue-900 mb-16 tracking-tight">
          Nosso Catálogo
        </h2>

        {loading ? (
          <p className="text-center text-gray-600">
            Carregando equipamentos...
          </p>
        ) : (
          <div
            id="equipamentos"
            className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10"
          >
            {equipamentos.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-8 shadow-xl flex flex-col items-center text-center hover:scale-105 transition-transform duration-300"
              >
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6 text-blue-600 text-2xl">
                  🎥
                </div>
                <h3 className="text-xl font-bold mb-2">{item.nome}</h3>
                <p className="text-gray-600 mb-1">{item.categoria}</p>
                <p className="text-blue-700 font-semibold mb-6">
                  R$ {item.preco}
                </p>
                <button className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-md hover:from-blue-600 hover:to-cyan-500 transition-all">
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
