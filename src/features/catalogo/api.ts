import { getSupabase } from "@/lib/supabase/client";
import type { Linha } from "@/lib/supabase/database.types";

export interface Equipamento {
  id: number;
  nome: string;
  categoria: string;
  /** Valor de uma diária do equipamento. */
  precoDiaria: number;
}

export function equipamentoDoBanco(linha: Linha<"equipamentos">): Equipamento {
  return {
    id: linha.id,
    nome: linha.nome,
    categoria: linha.categoria?.trim() || "Sem categoria",
    precoDiaria: Number(linha.preco),
  };
}

export async function listarEquipamentos(): Promise<Equipamento[]> {
  const { data, error } = await getSupabase()
    .from("equipamentos")
    .select("*")
    .order("categoria")
    .order("nome");

  if (error) throw new Error(`Não foi possível carregar os equipamentos: ${error.message}`);
  return data.map(equipamentoDoBanco);
}
