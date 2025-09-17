"use client";

import React, { useState, useMemo } from "react";
import { useEquipamentos, Equipamento } from "./hooks/useEquipamentos";
import Resumo from "./equipamentos/resumo";

const Home = () => {
  const { equipamentos, loading } = useEquipamentos();

  // estado de quantidades selecionadas
  const [quantidades, setQuantidades] = useState<Record<number, number>>({});

  // estado da etapa (catálogo ou resumo)
  const [etapa, setEtapa] = useState<"catalogo" | "resumo">("catalogo");

  // filtros
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");

  // aplicar filtros (useMemo pra não recalcular sempre)
  const equipamentosFiltrados = useMemo(() => {
    return equipamentos.filter((eq) => {
      const matchNome = eq.nome
        .toLowerCase()
        .includes(filtroNome.toLowerCase());
      const matchCategoria = filtroCategoria
        ? eq.categoria.toLowerCase() === filtroCategoria.toLowerCase()
        : true;
      return matchNome && matchCategoria;
    });
  }, [equipamentos, filtroNome, filtroCategoria]);

  // alterar quantidade
  const alterarQtd = (id: number, delta: number) => {
    setQuantidades((prev) => {
      const atual = prev[id] || 0;
      const novaQtd = Math.max(atual + delta, 0);
      return { ...prev, [id]: novaQtd };
    });
  };

  if (etapa === "resumo") {
    return (
      <Resumo
        equipamentos={equipamentos}
        quantidades={quantidades}
        onAlterarQtd={alterarQtd}
        onVoltar={() => setEtapa("catalogo")}
        onConfirmar={() => console.log("Confirmado!", quantidades)}
      />
    );
  }

  return (
    <main className="p-4 max-w-2xl mx-auto">
      <h1 className="texto-catalogo">Catálogo de Equipamentos</h1>

      {/* filtros */}
      <div className="caixa-filtro-nome">
        <input
          type="text"
          placeholder="Buscar por nome..."
          value={filtroNome}
          onChange={(e) => setFiltroNome(e.target.value)}
          className="caixa-filtro"
        />

        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="filtro-categoria"
        >
          <option value="">Todas as categorias</option>
          {Array.from(new Set(equipamentos.map((eq) => eq.categoria))).map(
            (cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            )
          )}
        </select>
      </div>

      {/* lista de equipamentos */}
      {loading ? (
        <p className="text-center text-gray-500">Carregando...</p>
      ) : equipamentosFiltrados.length === 0 ? (
        <p className="text-center text-gray-500">
          Nenhum equipamento encontrado.
        </p>
      ) : (
        <ul className="espaço-lista">
          {equipamentosFiltrados.map((item) => (
            <li key={item.id} className="caixa-equipamento">
              <div>
                <p className="font-semibold">{item.nome}</p>
                <p className="text-sm text-gray-600">
                  {item.categoria} – R$ {item.preco}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => alterarQtd(item.id, -1)}
                  className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  –
                </button>
                <span className="min-w-[24px] text-center">
                  {quantidades[item.id] || 0}
                </span>
                <button
                  onClick={() => alterarQtd(item.id, 1)}
                  className="px-3 py-1 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
                >
                  +
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* botão próximo */}
      <div className="botao-proximo-container">
        <button onClick={() => setEtapa("resumo")} className="botao-proximo">
          Próximo →
        </button>
      </div>
    </main>
  );
};

export default Home;
