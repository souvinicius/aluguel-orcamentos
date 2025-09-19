"use client";

import React, { useState } from "react";
import { salvarOrcamento } from "../hooks/useOrcamentos";

interface ModalConfirmacaoProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: {
    solicitador: string;
    telefone?: string;
    projeto?: string;
    dataSaida: string;
    dataProjeto: string;
    dataDevolucao: string;
    diarias: number;
  }) => void;
}

const ModalConfirmacao: React.FC<ModalConfirmacaoProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [solicitador, setSolicitador] = useState("");
  const [telefone, setTelefone] = useState("");
  const [projeto, setProjeto] = useState("");
  const [dataSaida, setDataSaida] = useState("");
  const [dataProjeto, setDataProjeto] = useState("");
  const [diarias, setDiarias] = useState(1);
  const [dataDevolucao, setDataDevolucao] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (
      !solicitador ||
      !dataSaida ||
      !dataProjeto ||
      !dataDevolucao ||
      !diarias
    ) {
      alert("Preencha os campos obrigatórios!");
      return;
    }
    onConfirm({
      solicitador,
      telefone: telefone || undefined,
      projeto: projeto || undefined,
      dataSaida,
      dataProjeto,
      dataDevolucao,
      diarias,
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <h2 className="modal-title">Detalhes do Aluguel</h2>

        <div className="modal-form">
          <div className="form-group">
            <label>Solicitador *</label>
            <input
              type="text"
              value={solicitador}
              onChange={(e) => setSolicitador(e.target.value)}
              className="input-modal"
            />
          </div>

          <div className="form-group">
            <label>Telefone</label>
            <input
              type="tel"
              value={telefone}
              onChange={(e) => {
                let valor = e.target.value.replace(/\D/g, ""); // só números
                if (valor.length > 11) valor = valor.slice(0, 11); // limita 11 dígitos (com DDD)

                let formatado = valor;
                if (valor.length > 2 && valor.length <= 6) {
                  formatado = `(${valor.slice(0, 2)}) ${valor.slice(2)}`;
                } else if (valor.length > 6 && valor.length <= 10) {
                  formatado = `(${valor.slice(0, 2)}) ${valor.slice(
                    2,
                    6
                  )}-${valor.slice(6)}`;
                } else if (valor.length === 11) {
                  formatado = `(${valor.slice(0, 2)}) ${valor.slice(
                    2,
                    7
                  )}-${valor.slice(7)}`;
                } else if (valor.length > 0) {
                  formatado = `(${valor}`;
                }

                setTelefone(formatado);
              }}
              className="input-modal"
              placeholder="(00) 00000-0000"
              inputMode="numeric"
            />
          </div>

          <div className="form-group">
            <label>Nome do Projeto</label>
            <input
              type="text"
              value={projeto}
              onChange={(e) => setProjeto(e.target.value)}
              className="input-modal"
            />
          </div>

          <div className="form-group">
            <label>Data da saída *</label>
            <input
              type="date"
              value={dataSaida}
              onChange={(e) => setDataSaida(e.target.value)}
              className="input-modal"
            />
          </div>

          <div className="form-group">
            <label>Data do Projeto *</label>
            <input
              type="date"
              value={dataProjeto}
              onChange={(e) => setDataProjeto(e.target.value)}
              className="input-modal"
            />
          </div>
          <div className="form-group">
            <label>Data de Devolução *</label>
            <input
              type="date"
              value={dataDevolucao}
              onChange={(e) => setDataDevolucao(e.target.value)}
              className="input-modal"
            />
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="btn btn-secondary">
            Cancelar
          </button>
          <button onClick={handleConfirm} className="btn btn-primary">
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmacao;
