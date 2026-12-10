import * as React from "react";
import { cn } from "@/lib/utils";

/** Rótulo + controle + mensagem de erro, com os atributos de acessibilidade ligados. */
function Campo({
  id,
  rotulo,
  obrigatorio,
  erro,
  dica,
  className,
  children,
}: {
  id: string;
  rotulo: string;
  obrigatorio?: boolean;
  erro?: string;
  dica?: React.ReactNode;
  className?: string;
  children: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>;
}) {
  const idErro = `${id}-erro`;
  const controle = React.cloneElement(children, {
    id,
    "aria-invalid": erro ? true : undefined,
    "aria-describedby": erro ? idErro : undefined,
  });

  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
        {obrigatorio && <span className="text-destructive"> *</span>}
      </label>
      {controle}
      {erro ? (
        <p id={idErro} className="text-xs font-medium text-destructive">
          {erro}
        </p>
      ) : (
        dica && <p className="text-xs text-muted-foreground">{dica}</p>
      )}
    </div>
  );
}

export { Campo };
