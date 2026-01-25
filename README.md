# 📦 Sistema de Orçamentos para Locação de Equipamentos Audiovisuais

Este projeto foi desenvolvido para resolver uma necessidade real de um profissional da área de **locação de equipamentos audiovisuais**, que precisava de uma forma **rápida, simples e acessível** de gerar orçamentos completos, diretamente pelo navegador.

A solução foi criar uma **aplicação web**, acessível de qualquer dispositivo, sem necessidade de instalação de app ou uso de computador.

---

## 🚀 Funcionalidades

- Listagem de equipamentos com categorias e preços
- Seleção de equipamentos e quantidades
- Definição do número de diárias
- Aplicação de desconto percentual
- Preenchimento dos dados do cliente e do projeto
- Cálculo automático dos valores
- Geração de **PDF com o orçamento completo**
- Armazenamento dos orçamentos no banco de dados
- Tela de **histórico de orçamentos** (em desenvolvimento)

---

## 🔄 Fluxo do Sistema

1. Seleção dos equipamentos e quantidades
2. Definição do número de diárias e desconto
3. Preenchimento dos dados da locação
4. Geração do PDF com todos os detalhes do orçamento

---

## 🛠️ Tecnologias Utilizadas

- **Next.js (App Router)**
- **React**
- **TypeScript**
- **Supabase** (Database + API)
- **Vercel** (Deploy)
- **pdfMake** (geração de PDF)

---

## 📌 Observações Importantes

- O sistema **não possui autenticação** no momento
- O acesso é direto via navegador
- As regras de segurança são controladas via **Row Level Security (RLS)** no Supabase
- A tela de histórico de orçamentos ainda está em desenvolvimento

---

## ▶️ Rodando o projeto localmente

### 1. Clonar o repositório

git clone <url-do-repositorio>
cd aluguel-orcamentos

### 2. Instalar dependências

pnpm install

# ou

npm install

### 3. Configurar variáveis de ambiente

- Crie um arquivo .env.local na raiz do projeto e adicione:

NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

### 4. Rodar o projeto

pnpm dev
A aplicação estará disponível em http://localhost:3000
