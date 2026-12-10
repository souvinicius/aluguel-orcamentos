/**
 * Tipos do banco Supabase.
 *
 * Escritos à mão a partir das colunas que o app usa. Quando tiver acesso ao
 * projeto pela CLI, dá pra substituir por tipos gerados automaticamente:
 *   pnpm dlx supabase gen types typescript --project-id <id> > src/lib/supabase/database.types.ts
 */

export type Database = {
  public: {
    Tables: {
      equipamentos: {
        Row: {
          id: number;
          nome: string;
          preco: number;
          categoria: string;
        };
        Insert: {
          id?: number;
          nome: string;
          preco: number;
          categoria: string;
        };
        Update: Partial<Database["public"]["Tables"]["equipamentos"]["Insert"]>;
        Relationships: [];
      };
      orcamentos: {
        Row: {
          id: number;
          solicitador: string;
          telefone: string | null;
          projeto: string | null;
          data_projeto: string;
          data_saida: string;
          data_devolucao: string;
          diarias: number;
          desconto: number;
          valor_bruto: number;
          valor_total: number;
        };
        Insert: {
          id?: number;
          solicitador: string;
          telefone?: string | null;
          projeto?: string | null;
          data_projeto: string;
          data_saida: string;
          data_devolucao: string;
          diarias: number;
          desconto: number;
          valor_bruto: number;
          valor_total: number;
        };
        Update: Partial<Database["public"]["Tables"]["orcamentos"]["Insert"]>;
        Relationships: [];
      };
      orcamentos_itens: {
        Row: {
          orcamento_id: number;
          equipamento_id: number;
          quantidade: number;
          valor_unitario: number;
          subtotal: number;
        };
        Insert: {
          orcamento_id: number;
          equipamento_id: number;
          quantidade: number;
          valor_unitario: number;
          subtotal: number;
        };
        Update: Partial<Database["public"]["Tables"]["orcamentos_itens"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

type Tabelas = Database["public"]["Tables"];
export type Linha<T extends keyof Tabelas> = Tabelas[T]["Row"];
export type NovaLinha<T extends keyof Tabelas> = Tabelas[T]["Insert"];
