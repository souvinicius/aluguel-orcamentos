export const STATUS_ORCAMENTO = ["pendente", "aprovado", "recusado", "concluido"] as const;
export type StatusOrcamento = (typeof STATUS_ORCAMENTO)[number];

export const INFO_STATUS: Record<StatusOrcamento, { rotulo: string; classes: string }> = {
  pendente: { rotulo: "Pendente", classes: "bg-amber-100 text-amber-800 border-amber-200" },
  aprovado: { rotulo: "Aprovado", classes: "bg-success-soft text-success border-success/20" },
  recusado: { rotulo: "Recusado", classes: "bg-destructive-soft text-destructive border-destructive/20" },
  concluido: { rotulo: "Concluído", classes: "bg-muted text-muted-foreground border-border" },
};

export function lerStatus(valor: string | null | undefined): StatusOrcamento | null {
  return (STATUS_ORCAMENTO as readonly string[]).includes(valor ?? "") ? (valor as StatusOrcamento) : null;
}
