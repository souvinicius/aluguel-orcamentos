// src/hooks/useEquipamentos.ts
import { useEffect, useState } from "react";
import { getSupabaseClient } from "../lib/supabaseClient";

const supabase = getSupabaseClient();

export interface Equipamento {
  id: number;
  nome: string;
  preco: number;
  categoria: string;
}

export const useEquipamentos = () => {
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEquipamentos = async () => {
      const { data, error } = await supabase.from("equipamentos").select("*");
      console.log("equipamentos:", data, error);
      if (error) {
        console.error("Erro ao buscar equipamentos:", error);
      } else {
        setEquipamentos(data as Equipamento[]);
      }
      setLoading(false);
    };

    fetchEquipamentos();
  }, []);

  return { equipamentos, loading };
};
