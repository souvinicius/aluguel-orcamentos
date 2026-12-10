const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarMoeda(valor: number): string {
  return formatadorMoeda.format(valor);
}

/**
 * Formata uma data "AAAA-MM-DD" (como vem do banco / input date) para "DD/MM/AAAA".
 * Não usa `new Date()` de propósito: isso converteria para o fuso local e
 * mostraria o dia anterior no horário de Brasília.
 */
export function formatarData(data: string | null | undefined): string {
  if (!data) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(data);
  if (!match) return data;
  const [, ano, mes, dia] = match;
  return `${dia}/${mes}/${ano}`;
}

/** Máscara de telefone brasileiro: (00) 0000-0000 ou (00) 00000-0000. */
export function formatarTelefone(entrada: string): string {
  const digitos = entrada.replace(/\D/g, "").slice(0, 11);
  if (digitos.length === 0) return "";
  if (digitos.length <= 2) return `(${digitos}`;
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

/**
 * Lê um valor em reais digitado pelo usuário: "1.234,56", "35", "35,5", "R$ 18,00", "18.5".
 * Retorna null se não for um número válido e não negativo.
 */
export function lerValorEmReais(texto: string): number | null {
  let limpo = texto.replace(/[R$\s]/g, "");
  if (!limpo) return null;
  if (limpo.includes(",")) {
    // padrão brasileiro: ponto é milhar (em grupos de 3), vírgula é decimal
    if (!/^(\d+|\d{1,3}(\.\d{3})+),\d+$/.test(limpo)) return null;
    limpo = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    // "1.234" sem vírgula = mil duzentos e trinta e quatro
    limpo = limpo.replace(/\./g, "");
  }
  if (!/^\d+(\.\d+)?$/.test(limpo)) return null;
  return Math.round(Number(limpo) * 100) / 100;
}

/** Valor para preencher um campo de edição: 1234.5 → "1234,50". */
export function valorParaCampo(valor: number): string {
  return valor.toFixed(2).replace(".", ",");
}

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof Error) return erro.message;
  if (typeof erro === "string") return erro;
  return "Erro inesperado.";
}
