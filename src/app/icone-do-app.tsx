/** Ícone do app (claquete branca sobre o azul da marca), usado nos ícones gerados. */
export function IconeDoApp({ tamanho, arredondado }: { tamanho: number; arredondado: boolean }) {
  const glifo = Math.round(tamanho * 0.5);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(145deg, #4357e6 0%, #2f3fc2 100%)",
        borderRadius: arredondado ? tamanho * 0.22 : 0,
      }}
    >
      <svg
        width={glifo}
        height={glifo}
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z" />
        <path d="m6.2 5.3 3.1 3.9" />
        <path d="m12.4 3.4 3.1 4" />
        <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      </svg>
    </div>
  );
}
