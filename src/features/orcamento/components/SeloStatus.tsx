import { cn } from "@/lib/utils";
import { INFO_STATUS, type StatusOrcamento } from "../status";

export function SeloStatus({ status, className }: { status: StatusOrcamento | null; className?: string }) {
  if (!status) return null;
  const { rotulo, classes } = INFO_STATUS[status];
  return (
    <span className={cn("inline-flex h-5 items-center rounded-full border px-2 text-[11px] font-semibold", classes, className)}>
      {rotulo}
    </span>
  );
}
