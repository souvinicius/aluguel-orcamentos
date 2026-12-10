import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MensagemErro({ mensagem, onTentarNovamente }: { mensagem: string; onTentarNovamente?: () => void }) {
  return (
    <div
      role="alert"
      className="mx-auto my-6 flex max-w-md flex-col items-center gap-3 rounded-xl border border-destructive/20 bg-destructive-soft p-5 text-center"
    >
      <AlertTriangle className="size-6 text-destructive" />
      <p className="text-sm text-foreground">{mensagem}</p>
      {onTentarNovamente && (
        <Button variant="outline" size="sm" onClick={onTentarNovamente}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

/** Estado vazio de uma lista, com ícone, texto e ação opcional. */
export function EstadoVazio({
  Icone,
  titulo,
  descricao,
  children,
}: {
  Icone: React.ComponentType<{ className?: string }>;
  titulo: string;
  descricao?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <div className="mb-1 grid size-14 place-items-center rounded-full bg-muted">
        <Icone className="size-6 text-muted-foreground" />
      </div>
      <p className="font-semibold">{titulo}</p>
      {descricao && <p className="max-w-xs text-sm text-muted-foreground">{descricao}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
