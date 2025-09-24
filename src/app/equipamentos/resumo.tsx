// src/Resumo.tsx
"use client";

import React, { useState } from "react";
import { Equipamento } from "../hooks/useEquipamentos";
import ModalConfirmacao from "./ModalConfirmacao";
import { useRouter } from "next/navigation";
import { salvarOrcamento } from "../hooks/useOrcamentos";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [diarias, setDiarias] = useState<number>(1);

  const router = useRouter();

  const selecionados = equipamentos.filter(
    (eq) => (quantidades[eq.id] || 0) > 0
  );

  // Soma dos equipamentos SEM diárias
  const totalEquipamentos = selecionados.reduce(
    (acc, eq) => acc + eq.preco * (quantidades[eq.id] || 0),
    0
  );

  // Multiplica pelo número de diárias
  const totalComDiarias = totalEquipamentos * diarias;

  // Aplica desconto (se houver)
  const totalFinal =
    desconto > 0 ? totalComDiarias * (1 - desconto / 100) : totalComDiarias;

  return (
    <main className="resumo-container">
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

            {/* Totais e controles */}
            <div className="total-container text-left space-y-3">
              {/* Diárias */}
              <div className="flex items-center gap-3">
                <label htmlFor="diarias" className="texto-diarias">
                  Número de diárias:
                </label>
                <select
                  id="diarias"
                  value={diarias}
                  onChange={(e) => setDiarias(Number(e.target.value))}
                  className="caixa-select"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                  <option value={6}>6</option>
                  <option value={7}>7</option>
                  <option value={8}>8</option>
                  <option value={9}>9</option>
                  <option value={10}>10</option>
                  <option value={11}>11</option>
                  <option value={12}>12</option>
                  <option value={13}>13</option>
                  <option value={14}>14</option>
                  <option value={15}>15</option>
                  <option value={30}>30</option>
                </select>
              </div>

              {/* Seleção de desconto */}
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

              {/* Total sem desconto */}
              <p className="texto-semdesconto">
                Total sem desconto:{" "}
                <span className="font-bold">
                  R$ {totalComDiarias.toFixed(2)}
                </span>
              </p>

              {/* Total com desconto */}
              {desconto > 0 && (
                <p className="texto-totalcomdesconto">
                  Total com desconto: R$ {totalFinal.toFixed(2)}
                </p>
              )}
            </div>
          </ul>
        </>
      )}

      {/* Botões de ação */}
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
          onConfirm={async (data) => {
            const pedidoFinal = {
              solicitador: data.solicitador,
              telefone: data.telefone,
              projeto: data.projeto,
              data_projeto: data.dataProjeto,
              data_saida: data.dataSaida,
              data_devolucao: data.dataDevolucao,
              diarias,
              desconto,
              valor_total: totalFinal,
              valor_bruto: totalComDiarias,
            };

            const itens = selecionados.map((eq) => ({
              equipamento_id: eq.id,
              quantidade: quantidades[eq.id],
              valor_unitario: eq.preco,
              subtotal: eq.preco * quantidades[eq.id] * diarias, // já multiplicado pelas diárias
            }));

            const orcamentoId = await salvarOrcamento(pedidoFinal, itens);

            if (orcamentoId) {
              localStorage.setItem(
                "pedidoDados",
                JSON.stringify({
                  info: pedidoFinal,
                  equipamentos: selecionados.map((eq) => ({
                    id: eq.id,
                    nome: eq.nome,
                    preco: eq.preco,
                    categoria: eq.categoria,
                    quantidade: quantidades[eq.id],
                  })),
                  desconto,
                  total: totalFinal,
                })
              );

              router.push("/equipamentos/resumao");
            } else {
              alert("Erro ao salvar o orçamento. Tente novamente.");
            }
          }}
        />
      </div>
    </main>
  );
};

export default Resumo;
