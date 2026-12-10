import type { DadosCliente } from "./types";

export type ErrosCliente = Partial<Record<keyof DadosCliente, string>>;

export const CLIENTE_VAZIO: DadosCliente = {
  solicitador: "",
  telefone: "",
  projeto: "",
  dataSaida: "",
  dataProjeto: "",
  dataDevolucao: "",
};

/** Valida os dados do cliente. Retorna um objeto vazio se estiver tudo certo. */
export function validarCliente(dados: DadosCliente): ErrosCliente {
  const erros: ErrosCliente = {};

  if (!dados.solicitador.trim()) erros.solicitador = "Informe quem está solicitando.";

  const digitos = dados.telefone.replace(/\D/g, "");
  if (digitos.length > 0 && digitos.length < 10) {
    erros.telefone = "Telefone incompleto (inclua o DDD).";
  }

  if (!dados.dataSaida) erros.dataSaida = "Informe a data de saída.";
  if (!dados.dataProjeto) erros.dataProjeto = "Informe a data do projeto.";
  if (!dados.dataDevolucao) erros.dataDevolucao = "Informe a data de devolução.";

  // Datas "AAAA-MM-DD" podem ser comparadas como texto.
  if (dados.dataSaida && dados.dataDevolucao && dados.dataDevolucao < dados.dataSaida) {
    erros.dataDevolucao = "A devolução não pode ser antes da saída.";
  }
  if (dados.dataSaida && dados.dataProjeto && dados.dataProjeto < dados.dataSaida) {
    erros.dataProjeto = "O projeto não pode ser antes da saída do equipamento.";
  } else if (dados.dataDevolucao && dados.dataProjeto && dados.dataProjeto > dados.dataDevolucao) {
    erros.dataProjeto = "O projeto não pode ser depois da devolução.";
  }

  return erros;
}
