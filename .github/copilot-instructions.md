# Instruções para agentes de IA

Leia o `README.md` antes de mudanças grandes.

- **Rotas** ficam em `src/app/` e só renderizam componentes de `src/features/`.
- **Features** (`src/features/<nome>/`) agrupam API, regras, estado e componentes de uma área.
- **Cálculo** do orçamento: sempre via `calcularOrcamento` em `src/features/orcamento/calculo.ts`. Nunca recalcule valores em outro lugar.
- **Banco**: use `getSupabase()` de `src/lib/supabase/client.ts` (tipado com `database.types.ts`). Acesso ao banco só nos arquivos `api.ts` das features; erros são lançados como `Error` com mensagem em português.
- **Formatação** de moeda, data e telefone: `src/lib/formatacao.ts`. Não use `new Date()` para datas "AAAA-MM-DD" (problema de fuso).
- **Carrinho**: store Zustand em `src/features/orcamento/carrinho-store.ts`.
- Antes de terminar: `pnpm test`, `pnpm typecheck`, `pnpm lint`.
