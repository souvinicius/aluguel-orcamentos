/**
 * Regra de cálculo do orçamento — fonte única da verdade.
 *
 * Tela, PDF e banco usam estas funções, então o valor exibido ao cliente
 * é sempre o mesmo valor salvo.
 *
 * subtotal da linha = preço da diária × quantidade × diárias
 * valor bruto       = soma dos subtotais
 * desconto          = valor bruto × percentual
 * total             = valor bruto − desconto
 */

export const OPCOES_DIARIAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 30] as const;
export const OPCOES_DESCONTO = [0, 10, 15, 20, 30, 50] as const;

export interface ItemParaCalculo {
  precoDiaria: number;
  quantidade: number;
}

export type LinhaCalculada<T extends ItemParaCalculo> = T & { subtotal: number };

export interface ResultadoCalculo<T extends ItemParaCalculo> {
  linhas: LinhaCalculada<T>[];
  valorBruto: number;
  valorDesconto: number;
  valorTotal: number;
}

/** Arredonda para centavos, evitando erros de ponto flutuante (ex.: 0.1 + 0.2). */
export function arredondarCentavos(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function calcularOrcamento<T extends ItemParaCalculo>(
  itens: readonly T[],
  diarias: number,
  descontoPercentual: number,
): ResultadoCalculo<T> {
  if (!Number.isInteger(diarias) || diarias < 1) {
    throw new RangeError(`Número de diárias inválido: ${diarias}`);
  }
  if (!Number.isFinite(descontoPercentual) || descontoPercentual < 0 || descontoPercentual > 100) {
    throw new RangeError(`Desconto inválido: ${descontoPercentual}%`);
  }

  const linhas = itens
    .filter((item) => item.quantidade > 0)
    .map((item) => ({
      ...item,
      subtotal: arredondarCentavos(item.precoDiaria * item.quantidade * diarias),
    }));

  const valorBruto = arredondarCentavos(linhas.reduce((soma, linha) => soma + linha.subtotal, 0));
  const valorDesconto = arredondarCentavos((valorBruto * descontoPercentual) / 100);
  const valorTotal = arredondarCentavos(valorBruto - valorDesconto);

  return { linhas, valorBruto, valorDesconto, valorTotal };
}
