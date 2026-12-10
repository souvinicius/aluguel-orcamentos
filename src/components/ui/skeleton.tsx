import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-muted", className)} {...props} />;
}

/** Lista de cartões "carregando". */
function ListaCarregando({ itens = 5, altura = "h-16" }: { itens?: number; altura?: string }) {
  return (
    <div role="status" aria-label="Carregando" className="space-y-2">
      {Array.from({ length: itens }, (_, i) => (
        <Skeleton key={i} className={cn("w-full rounded-xl", altura)} />
      ))}
    </div>
  );
}

export { ListaCarregando, Skeleton };
