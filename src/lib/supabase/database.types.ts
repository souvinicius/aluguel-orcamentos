/**
 * Tipos do banco Supabase — gerados a partir do schema real (projeto jkgkqxqrighmmqbpjxgv),
 * já com as mudanças da migration supabase/migrations/20261210060000_fase2_acesso_rls_snapshot.sql.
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
          ativo: boolean;
          categoria: string | null;
          id: number;
          nome: string;
          preco: number;
        };
        Insert: {
          ativo?: boolean;
          categoria?: string | null;
          id?: number;
          nome: string;
          preco: number;
        };
        Update: {
          ativo?: boolean;
          categoria?: string | null;
          id?: number;
          nome?: string;
          preco?: number;
        };
        Relationships: [];
      };
      orcamentos: {
        Row: {
          atualizado_em: string | null;
          status: string | null;
          criado_em: string | null;
          criado_por: string | null;
          data_devolucao: string;
          data_projeto: string;
          data_saida: string;
          desconto: number;
          diarias: number;
          id: number;
          projeto: string | null;
          solicitador: string;
          telefone: string | null;
          valor_bruto: number;
          valor_total: number;
        };
        Insert: {
          atualizado_em?: string | null;
          status?: string | null;
          criado_em?: string | null;
          criado_por?: string | null;
          data_devolucao: string;
          data_projeto: string;
          data_saida: string;
          desconto?: number;
          diarias: number;
          id?: number;
          projeto?: string | null;
          solicitador: string;
          telefone?: string | null;
          valor_bruto: number;
          valor_total: number;
        };
        Update: {
          atualizado_em?: string | null;
          status?: string | null;
          criado_em?: string | null;
          criado_por?: string | null;
          data_devolucao?: string;
          data_projeto?: string;
          data_saida?: string;
          desconto?: number;
          diarias?: number;
          id?: number;
          projeto?: string | null;
          solicitador?: string;
          telefone?: string | null;
          valor_bruto?: number;
          valor_total?: number;
        };
        Relationships: [];
      };
      orcamentos_itens: {
        Row: {
          categoria_equipamento: string | null;
          equipamento_id: number | null;
          id: number;
          nome_equipamento: string;
          orcamento_id: number;
          quantidade: number;
          subtotal: number;
          valor_unitario: number;
        };
        Insert: {
          categoria_equipamento?: string | null;
          equipamento_id?: number | null;
          id?: number;
          nome_equipamento: string;
          orcamento_id: number;
          quantidade: number;
          subtotal: number;
          valor_unitario: number;
        };
        Update: {
          categoria_equipamento?: string | null;
          nome_equipamento?: string;
          equipamento_id?: number | null;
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
      usuarios_autorizados: {
        Row: { criado_em: string; email: string };
        Insert: { criado_em?: string; email: string };
        Update: { criado_em?: string; email?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      criar_orcamento: {
        Args: { itens: Json; orcamento: Json };
        Returns: number;
      };
      salvar_orcamento: {
        Args: { id_orcamento?: number; itens: Json; orcamento: Json };
        Returns: number;
      };
      usuario_autorizado: {
        Args: never;
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type Tabelas = Database["public"]["Tables"];
export type Linha<T extends keyof Tabelas> = Tabelas[T]["Row"];
export type NovaLinha<T extends keyof Tabelas> = Tabelas[T]["Insert"];
