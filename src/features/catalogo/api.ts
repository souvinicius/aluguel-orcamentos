import { getSupabase } from "@/lib/supabase/client";
import type { Linha } from "@/lib/supabase/database.types";

export interface Equipamento {
  id: number;
  nome: string;
  categoria: string;
  /** Valor de uma diária do equipamento. */
  precoDiaria: number;
  /** desativados não aparecem para novos orçamentos */
  ativo: boolean;
}

export interface DadosEquipamento {
  nome: string;
  categoria: string;
  precoDiaria: number;
}

export const SEM_CATEGORIA = "Sem categoria";

export function equipamentoDoBanco(linha: Linha<"equipamentos">): Equipamento {
  return {
    id: linha.id,
    nome: linha.nome.trim(),
    categoria: linha.categoria?.trim() || SEM_CATEGORIA,
    precoDiaria: Number(linha.preco),
    ativo: linha.ativo,
  };
}

/** Valida os dados de um equipamento. Retorna os erros por campo (vazio = ok). */
export function validarEquipamento(dados: {
  nome: string;
  categoria: string;
  precoDiaria: number | null;
}): Partial<Record<"nome" | "categoria" | "precoDiaria", string>> {
  const erros: Partial<Record<"nome" | "categoria" | "precoDiaria", string>> = {};
  if (!dados.nome.trim()) erros.nome = "Informe o nome do equipamento.";
  if (!dados.categoria.trim()) erros.categoria = "Informe a categoria.";
  if (dados.precoDiaria === null) erros.precoDiaria = "Informe um valor válido, ex.: 150 ou 1.200,50.";
  return erros;
}

async function buscar(soAtivos: boolean): Promise<Equipamento[]> {
  let consulta = getSupabase().from("equipamentos").select("*").order("categoria").order("nome");
  if (soAtivos) consulta = consulta.eq("ativo", true);
  const { data, error } = await consulta;
  if (error) throw new Error(`Não foi possível carregar os equipamentos: ${error.message}`);
  return data.map(equipamentoDoBanco);
}

/** Equipamentos disponíveis para montar orçamentos. */
export const listarEquipamentos = () => buscar(true);

/** Todos os equipamentos, inclusive desativados (tela de gerenciar catálogo). */
export const listarTodosEquipamentos = () => buscar(false);

export async function salvarEquipamento(dados: DadosEquipamento, id?: number): Promise<Equipamento> {
  const linha = {
    nome: dados.nome.trim(),
    categoria: dados.categoria.trim(),
    preco: dados.precoDiaria,
  };
  const supabase = getSupabase();
  const { data, error } = id
    ? await supabase.from("equipamentos").update(linha).eq("id", id).select().single()
    : await supabase.from("equipamentos").insert(linha).select().single();
  if (error) throw new Error(`Não foi possível salvar o equipamento: ${error.message}`);
  return equipamentoDoBanco(data);
}

export async function definirEquipamentoAtivo(id: number, ativo: boolean): Promise<void> {
  const { error } = await getSupabase().from("equipamentos").update({ ativo }).eq("id", id);
  if (error) throw new Error(`Não foi possível atualizar o equipamento: ${error.message}`);
}
