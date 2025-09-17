"use client";

import React, { useState } from "react";

interface ModalConfirmacaoProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: {
    solicitador: string;
    telefone?: string;
    projeto?: string;
    dataSaida: string;
    dataProjeto: string;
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

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!solicitador || !dataSaida || !dataProjeto || !diarias) {
      alert("Preencha os campos obrigatórios!");
      return;
    }
    onConfirm({
      solicitador,
      telefone: telefone || undefined,
      projeto: projeto || undefined,
      dataSaida,
      dataProjeto,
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
              onChange={(e) => setTelefone(e.target.value)}
              className="input-modal"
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
            <label>Quantidade de diárias *</label>
            <input
              type="number"
              min={1}
              value={diarias}
              onChange={(e) => setDiarias(Number(e.target.value))}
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
