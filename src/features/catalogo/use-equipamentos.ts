"use client";

import { useConsulta } from "@/lib/use-consulta";
import { listarEquipamentos } from "./api";

export function useEquipamentos() {
  const { dados, ...resto } = useConsulta("equipamentos", listarEquipamentos);
  return { equipamentos: dados ?? [], ...resto };
}
