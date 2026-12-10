"use client";

import { useState, type FormEvent } from "react";
import { formatarTelefone } from "@/lib/formatacao";
import type { DadosCliente } from "../types";
import { CLIENTE_VAZIO, validarCliente, type ErrosCliente } from "../validacao";

interface Props {
  salvando: boolean;
  erroAoSalvar?: string;
  onCancelar: () => void;
  onConfirmar: (dados: DadosCliente) => void;
}

/** Modal com os dados do cliente e da locação. */
export function FormDadosCliente({ salvando, erroAoSalvar, onCancelar, onConfirmar }: Props) {
  const [dados, setDados] = useState<DadosCliente>(CLIENTE_VAZIO);
  const [erros, setErros] = useState<ErrosCliente>({});

  const atualizar = (campo: keyof DadosCliente, valor: string) => {
    setDados((d) => ({ ...d, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const encontrados = validarCliente(dados);
    setErros(encontrados);
    if (Object.keys(encontrados).length === 0) onConfirmar(dados);
  };

  const campo = (
    nome: keyof DadosCliente,
    rotulo: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div className="form-group">
      <label htmlFor={nome}>{rotulo}</label>
      <input
        id={nome}
        value={dados[nome]}
        onChange={(e) => atualizar(nome, e.target.value)}
        aria-invalid={!!erros[nome]}
        aria-describedby={erros[nome] ? `${nome}-erro` : undefined}
        className="input-modal"
        {...props}
      />
      {erros[nome] && (
        <p id={`${nome}-erro`} className="mt-1 text-sm text-red-600">
          {erros[nome]}
        </p>
      )}
    </div>
  );

  return (
    <div className="modal-overlay">
      <form
        className="modal-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal"
        onSubmit={enviar}
        noValidate
      >
        <h2 id="titulo-modal" className="modal-title">
          Detalhes do Aluguel
        </h2>

        <div className="modal-form">
          {campo("solicitador", "Solicitador *", { type: "text", autoFocus: true, autoComplete: "name" })}
          <div className="form-group">
            <label htmlFor="telefone">Telefone</label>
            <input
              id="telefone"
              type="tel"
              inputMode="numeric"
              placeholder="(00) 00000-0000"
              value={dados.telefone}
              onChange={(e) => atualizar("telefone", formatarTelefone(e.target.value))}
              aria-invalid={!!erros.telefone}
              className="input-modal"
            />
            {erros.telefone && <p className="mt-1 text-sm text-red-600">{erros.telefone}</p>}
          </div>
          {campo("projeto", "Nome do Projeto", { type: "text" })}
          {campo("dataSaida", "Data da saída *", { type: "date" })}
          {campo("dataProjeto", "Data do Projeto *", { type: "date", min: dados.dataSaida || undefined })}
          {campo("dataDevolucao", "Data de Devolução *", { type: "date", min: dados.dataSaida || undefined })}
        </div>

        {erroAoSalvar && (
          <p role="alert" className="mb-3 rounded-md bg-red-50 p-2 text-sm text-red-700">
            {erroAoSalvar}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" onClick={onCancelar} className="btn btn-secondary" disabled={salvando}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? "Salvando..." : "Confirmar"}
          </button>
        </div>
      </form>
    </div>
  );
}
