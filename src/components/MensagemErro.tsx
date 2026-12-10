interface Props {
  mensagem: string;
  onTentarNovamente?: () => void;
}

export function MensagemErro({ mensagem, onTentarNovamente }: Props) {
  return (
    <div role="alert" className="mx-auto my-6 max-w-md rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-800">
      <p>{mensagem}</p>
      {onTentarNovamente && (
        <button onClick={onTentarNovamente} className="mt-3 rounded-md bg-red-700 px-4 py-1.5 text-white hover:bg-red-800">
          Tentar novamente
        </button>
      )}
    </div>
  );
}
