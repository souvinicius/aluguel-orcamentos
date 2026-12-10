import { Clapperboard } from "lucide-react";

/** Moldura das telas sem login (entrar, nova senha, sem acesso). */
export function MolduraAuth({ subtitulo, children }: { subtitulo: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-accent/60 to-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
            <Clapperboard className="size-7" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Orçamentos de Locação</h1>
          <p className="text-sm text-muted-foreground">{subtitulo}</p>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-sm">{children}</div>
      </div>
    </main>
  );
}

export function Aviso({ tipo, children }: { tipo: "erro" | "sucesso"; children: React.ReactNode }) {
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={
        tipo === "erro"
          ? "rounded-lg bg-destructive-soft p-3 text-sm text-destructive"
          : "rounded-lg bg-success-soft p-3 text-sm text-success"
      }
    >
      {children}
    </p>
  );
}
