// src/Resumo.tsx
"use client";

import React, { useState } from "react";
import { Equipamento } from "../hooks/useEquipamentos";
import ModalConfirmacao from "./ModalConfirmacao";
import { useRouter } from "next/navigation";

interface ResumoProps {
  equipamentos: Equipamento[];
  quantidades: Record<number, number>;
  onAlterarQtd: (id: number, delta: number) => void;
  onVoltar: () => void;
  onConfirmar: () => void;
}

const Resumo: React.FC<ResumoProps> = ({
  equipamentos,
  quantidades,
  onAlterarQtd,
  onVoltar,
  onConfirmar,
}) => {
  const [desconto, setDesconto] = useState<number>(0);

  const selecionados = equipamentos.filter(
    (eq) => (quantidades[eq.id] || 0) > 0
  );

  const total = selecionados.reduce(
    (acc, eq) => acc + eq.preco * (quantidades[eq.id] || 0),
    0
  );

  const [isModalOpen, setIsModalOpen] = useState(false);

  const totalComDesconto = desconto > 0 ? total * (1 - desconto / 100) : total;

  const router = useRouter();

  return (
    <main className="p-4 max-w-2xl mx-auto">
      <h1 className="texto-catalogo">Resumo do Pedido</h1>

      {selecionados.length > 0 && (
        <>
          <ul className="espaço-lista">
            {selecionados.map((item) => (
              <li key={item.id} className="caixa-equipamento">
                <div>
                  <p className="font-semibold">{item.nome}</p>
                  <p className="text-sm text-gray-600">
                    {item.categoria} – R$ {item.preco}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onAlterarQtd(item.id, -1)}
                    className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    –
                  </button>
                  <span className="min-w-[24px] text-center">
                    {quantidades[item.id] || 0}
                  </span>
                  <button
                    onClick={() => onAlterarQtd(item.id, 1)}
                    className="px-3 py-1 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}

            {/* Total com desconto */}
            <div className="total-container text-left space-y-2">
              <p className="texto-semdesconto">
                Total sem desconto:{" "}
                <span className="font-bold">R$ {total.toFixed(2)}</span>
              </p>

              <div className="flex items-center gap-2">
                <label htmlFor="desconto" className="texto-desconto">
                  Aplicar desconto:
                </label>
                <select
                  id="desconto"
                  value={desconto}
                  onChange={(e) => setDesconto(Number(e.target.value))}
                  className="caixa-select"
                >
                  <option value={0}>Nenhum</option>
                  <option value={10}>10%</option>
                  <option value={15}>15%</option>
                  <option value={20}>20%</option>
                  <option value={30}>30%</option>
                  <option value={50}>50%</option>
                </select>
              </div>

              {desconto > 0 && (
                <p className="texto-totalcomdesconto">
                  Total com desconto: R$ {totalComDesconto.toFixed(2)}
                </p>
              )}
            </div>
          </ul>
        </>
      )}

      {/* botões de ação */}
      <div className="container-botoes">
        <button onClick={onVoltar} className="botao-voltar bg-gray-500">
          Voltar
        </button>
        <button
          onClick={() => setIsModalOpen(true)}
          className="botao-confirmar"
        >
          Confirmar
        </button>
        <ModalConfirmacao
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={(data) => {
            // monta objeto final com tudo
            const pedidoFinal = {
              info: {
                nome: data.solicitador,
                telefone: data.telefone,
                projeto: data.projeto,
                dataSaida: data.dataSaida,
                dataDevolucao: data.dataProjeto, // ou renomeia se quiser
                diarias: data.diarias,
              },
              equipamentos: selecionados.map((eq) => ({
                id: eq.id,
                nome: eq.nome,
                preco: eq.preco,
                categoria: eq.categoria,
                quantidade: quantidades[eq.id],
              })),
              desconto,
            };

            // salva no localStorage
            localStorage.setItem("pedidoDados", JSON.stringify(pedidoFinal));

            // redireciona para a página de Resumo
            router.push("/equipamentos/resumao");
          }}
        />
      </div>
    </main>
  );
};

export default Resumo;
