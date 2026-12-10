import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

let cliente: SupabaseClient<Database> | null = null;

/**
 * Cliente Supabase criado sob demanda (só no navegador, na primeira consulta).
 * Assim o build não quebra quando as variáveis de ambiente não estão presentes.
 */
export function getSupabase(): SupabaseClient<Database> {
  if (cliente) return cliente;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) {
    throw new Error(
      "Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local",
    );
  }

  cliente = createClient<Database>(url, chave);
  return cliente;
}
