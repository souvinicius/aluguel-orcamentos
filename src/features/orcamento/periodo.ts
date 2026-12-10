/**
 * Dias entre a saída e a devolução ("AAAA-MM-DD"), no mínimo 1.
 * Serve só como SUGESTÃO de diárias: nos orçamentos reais o número de diárias
 * nem sempre bate com as datas (ex.: busca na véspera, diária só no dia do projeto).
 */
export function diasEntre(saida: string, devolucao: string): number | null {
  const a = paraDiaUtc(saida);
  const b = paraDiaUtc(devolucao);
  if (a === null || b === null || b < a) return null;
  return Math.max(1, Math.round((b - a) / 86_400_000));
}

function paraDiaUtc(data: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
