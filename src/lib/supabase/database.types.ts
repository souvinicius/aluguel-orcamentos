/**
 * Tipos do banco Supabase — gerados a partir do schema real (projeto jkgkqxqrighmmqbpjxgv).
 * Para regenerar: ferramenta generate_typescript_types do MCP do Supabase, ou
 *   pnpm dlx supabase gen types typescript --project-id jkgkqxqrighmmqbpjxgv
 * Mantenha os aliases `Linha` / `NovaLinha` no final do arquivo.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5";
  };
  public: {
    Tables: {
      equipamentos: {
        Row: {
          categoria: string | null;
          id: number;
          nome: string;
          preco: number;
        };
        Insert: {
          categoria?: string | null;
          id?: number;
          nome: string;
          preco: number;
        };
        Update: {
          categoria?: string | null;
          id?: number;
          nome?: string;
          preco?: number;
        };
        Relationships: [];
      };
      orcamentos: {
        Row: {
          data_devolucao: string;
          data_projeto: string;
          data_saida: string;
          desconto: number | null;
          diarias: number;
          id: number;
          projeto: string | null;
          solicitador: string;
          telefone: string | null;
          valor_bruto: number | null;
          valor_total: number | null;
        };
        Insert: {
          data_devolucao: string;
          data_projeto: string;
          data_saida: string;
          desconto?: number | null;
          diarias: number;
          id?: number;
          projeto?: string | null;
          solicitador: string;
          telefone?: string | null;
          valor_bruto?: number | null;
          valor_total?: number | null;
        };
        Update: {
          data_devolucao?: string;
          data_projeto?: string;
          data_saida?: string;
          desconto?: number | null;
          diarias?: number;
          id?: number;
          projeto?: string | null;
          solicitador?: string;
          telefone?: string | null;
          valor_bruto?: number | null;
          valor_total?: number | null;
        };
        Relationships: [];
      };
      orcamentos_itens: {
        Row: {
          equipamento_id: number;
          id: number;
          orcamento_id: number;
          quantidade: number;
          subtotal: number;
          valor_unitario: number;
        };
        Insert: {
          equipamento_id: number;
          id?: number;
          orcamento_id: number;
          quantidade: number;
          subtotal: number;
          valor_unitario: number;
        };
        Update: {
          equipamento_id?: number;
          id?: number;
          orcamento_id?: number;
          quantidade?: number;
          subtotal?: number;
          valor_unitario?: number;
        };
        Relationships: [
          {
            foreignKeyName: "orcamentos_itens_equipamento_id_fkey";
            columns: ["equipamento_id"];
            isOneToOne: false;
            referencedRelation: "equipamentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orcamentos_itens_orcamento_id_fkey";
            columns: ["orcamento_id"];
            isOneToOne: false;
            referencedRelation: "orcamentos";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type Tabelas = Database["public"]["Tables"];
export type Linha<T extends keyof Tabelas> = Tabelas[T]["Row"];
export type NovaLinha<T extends keyof Tabelas> = Tabelas[T]["Insert"];
