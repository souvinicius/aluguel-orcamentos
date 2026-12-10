"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MensagemErro } from "@/components/MensagemErro";
import { formatarMoeda } from "@/lib/formatacao";
import { totalDeItens, useCarrinho } from "@/features/orcamento/carrinho-store";
import { ControleQuantidade } from "@/features/orcamento/components/ControleQuantidade";
import { useEquipamentos } from "../use-equipamentos";

export function Catalogo() {
  const { equipamentos, carregando, erro, recarregar } = useEquipamentos();
  const itensNoCarrinho = useCarrinho((s) => totalDeItens(s.quantidades));

  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");

  const categorias = useMemo(
    () => [...new Set(equipamentos.map((eq) => eq.categoria))].sort((a, b) => a.localeCompare(b, "pt-BR")),
    [equipamentos],
  );

  const filtrados = useMemo(() => {
    const termo = normalizar(busca);
    return equipamentos.filter(
      (eq) => normalizar(eq.nome).includes(termo) && (!categoria || eq.categoria === categoria),
    );
  }, [equipamentos, busca, categoria]);

  return (
    <main className="p-4 max-w-2xl mx-auto">
      <h1 className="texto-catalogo">Catálogo de Equipamentos</h1>

      <div className="caixa-filtro-nome">
        <input
          type="search"
          placeholder="Buscar por nome..."
          aria-label="Buscar equipamento por nome"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="caixa-filtro"
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          aria-label="Filtrar por categoria"
          className="filtro-categoria"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {erro ? (
        <MensagemErro mensagem={erro} onTentarNovamente={recarregar} />
      ) : carregando ? (
        <p className="text-center text-gray-500">Carregando...</p>
      ) : filtrados.length === 0 ? (
        <p className="text-center text-gray-500">Nenhum equipamento encontrado.</p>
      ) : (
        <ul className="espaço-lista">
          {filtrados.map((item) => (
            <li key={item.id} className="caixa-equipamento">
              <div>
                <p className="font-semibold">{item.nome}</p>
                <p className="text-sm text-gray-600">
                  {item.categoria} – {formatarMoeda(item.precoDiaria)}/diária
                </p>
              </div>
              <ControleQuantidade equipamentoId={item.id} nome={item.nome} />
            </li>
          ))}
        </ul>
      )}

      <div className="botao-proximo-container">
        {itensNoCarrinho > 0 ? (
          <Link href="/orcamento" className="botao-proximo">
            Próximo ({itensNoCarrinho}) →
          </Link>
        ) : (
          <button className="botao-proximo opacity-50" disabled>
            Selecione equipamentos
          </button>
        )}
      </div>
    </main>
  );
}

/** minúsculas e sem acento, para a busca achar "camera" em "Câmera" */
function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
