# 📦 Sistema de Orçamentos para Locação de Equipamentos Audiovisuais

Aplicação web (mobile-first) para gerar orçamentos de locação de equipamentos audiovisuais de forma rápida, direto do navegador, com PDF pronto para enviar ao cliente.

## 🚀 Funcionalidades

- Catálogo de equipamentos com busca (ignora acentos) e filtro por categoria
- Carrinho que fica salvo no navegador (sobrevive a F5)
- Número de diárias e desconto percentual
- Dados do cliente com validação (campos obrigatórios, telefone, ordem das datas)
- Orçamento salvo no banco, com página própria (`/orcamento/:id`)
- PDF do orçamento, inclusive de orçamentos antigos pelo histórico

## ✨ Também

- Gerenciar catálogo (`/equipamentos`): cadastrar, editar preço e desativar equipamentos
- Status do orçamento (pendente, aprovado, recusado, concluído)
- Editar, duplicar e excluir orçamentos
- Enviar no WhatsApp: no celular anexa o PDF; no computador baixa o PDF e abre a conversa
- Instalável na tela inicial (iPhone: Safari → Compartilhar → Adicionar à Tela de Início)

## 🔄 Fluxo

1. `/` — escolher equipamentos e quantidades
2. `/orcamento` — revisar itens, diárias e desconto; preencher dados do cliente
3. `/orcamento/:id` — orçamento salvo, com botão para gerar o PDF
4. `/historico` — lista de orçamentos, com acesso aos detalhes e ao PDF

## 🧮 Regra de cálculo

Tudo passa por `src/features/orcamento/calculo.ts` (tela, PDF e banco usam a mesma função):

```
subtotal do item = valor da diária × quantidade × diárias
valor bruto      = soma dos subtotais
total            = valor bruto − desconto (%)
```

## 🗂️ Estrutura

```
src/
├── app/                      # só rotas (páginas finas)
├── components/               # componentes compartilhados (BottomNav, MensagemErro)
├── features/
│   ├── catalogo/             # equipamentos: API + tela do catálogo
│   ├── orcamento/            # cálculo, validação, carrinho, API, PDF e telas
│   └── historico/            # tela do histórico
└── lib/
    ├── supabase/             # cliente e tipos do banco
    ├── formatacao.ts         # moeda, data, telefone
    ├── empresa.ts            # dados da empresa no PDF
    └── use-consulta.ts       # hook de carregamento com loading/erro
```

## 🛠️ Tecnologias

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase · Zustand · pdfmake · Vitest

## ▶️ Rodando localmente

```bash
pnpm install
```

Crie um `.env.local` na raiz:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

```bash
pnpm dev         # http://localhost:3000
pnpm test        # testes unitários
pnpm typecheck   # checagem de tipos
pnpm lint        # ESLint
pnpm build       # build de produção
```

## 🗄️ Banco de dados

O schema é versionado em `supabase/migrations/`. Para administrar o banco direto,
crie um `.env.admin.local` (fora do git) com a connection string do **Session pooler**:

```
DATABASE_URL=postgresql://postgres.<project-ref>:<senha>@aws-1-sa-east-1.pooler.supabase.com:5432/postgres
```

```bash
pnpm db "select count(*) from orcamentos"   # roda um SQL
pnpm db -f supabase/tests/acesso.sql        # testa as regras de acesso (não grava nada)
pnpm db:migrate --status                    # migrations aplicadas / pendentes
pnpm db:migrate                             # aplica as pendentes
```

Só os e-mails da tabela `usuarios_autorizados` conseguem criar conta e ver dados.

## ⏰ Projeto do Supabase sempre ativo

O plano grátis do Supabase pausa o projeto depois de 7 dias com pouca atividade no banco
(o site para até alguém clicar em *Resume project*). Para evitar isso, um agendamento da
Vercel (Schedules, em `vercel.json`) chama `/api/manter-ativo` todo dia às 9h (Brasília), que faz algumas
consultas reais pela função `ping()`. Ver em Vercel → projeto → Schedules.

Se pausar mesmo assim: Supabase → projeto → **Resume project** (dá para restaurar até 90 dias
depois da pausa, sem perder dados). Para nunca pausar, o plano Pro do Supabase não tem pausa.

## 📌 Observações

- Login por e-mail e senha (Supabase Auth), restrito à lista de acesso.
- O orçamento é salvo pela função `criar_orcamento`, numa única transação.
