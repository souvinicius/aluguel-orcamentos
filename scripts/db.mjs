#!/usr/bin/env node
/**
 * Acesso administrativo direto ao Postgres do Supabase (usa DATABASE_URL do .env.admin.local).
 *
 *   pnpm db "select count(*) from orcamentos"   roda um SQL e mostra o resultado
 *   pnpm db -f caminho/arquivo.sql              roda um arquivo SQL (numa transação)
 *   pnpm db:migrate                             aplica as migrations pendentes de supabase/migrations
 *   pnpm db:migrate --status                    só lista o que está aplicado/pendente
 *
 * Migrations são registradas em supabase_migrations.schema_migrations (mesma tabela
 * usada pela CLI e pelo MCP do Supabase), então os três jeitos convivem.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ARQUIVO_ENV = join(RAIZ, ".env.admin.local");
const PASTA_MIGRATIONS = join(RAIZ, "supabase", "migrations");

if (existsSync(ARQUIVO_ENV)) process.loadEnvFile(ARQUIVO_ENV);
if (!process.env.DATABASE_URL) {
  console.error("Defina DATABASE_URL no .env.admin.local (connection string do Session pooler).");
  process.exit(1);
}

const cliente = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  // O certificado do pooler é assinado pela CA própria do Supabase, que não está no
  // repositório do sistema. A conexão continua criptografada.
  ssl: { rejectUnauthorized: false },
});

function mostrar(resultados) {
  const lista = Array.isArray(resultados) ? resultados : [resultados];
  for (const r of lista) {
    if (r.rows?.length) console.table(r.rows);
    else if (r.command) console.log(`${r.command}${r.rowCount != null ? ` ${r.rowCount}` : ""}`);
  }
}

async function emTransacao(sql) {
  await cliente.query("begin");
  try {
    const r = await cliente.query(sql);
    await cliente.query("commit");
    return r;
  } catch (erro) {
    await cliente.query("rollback");
    throw erro;
  }
}

async function migrar(soStatus) {
  await cliente.query(`
    create schema if not exists supabase_migrations;
    create table if not exists supabase_migrations.schema_migrations (
      version text primary key, statements text[], name text
    );`);
  const { rows } = await cliente.query("select version from supabase_migrations.schema_migrations");
  const aplicadas = new Set(rows.map((r) => r.version));

  const arquivos = readdirSync(PASTA_MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
  let novas = 0;
  for (const arquivo of arquivos) {
    const [versao, ...resto] = basename(arquivo, ".sql").split("_");
    const nome = resto.join("_");
    if (aplicadas.has(versao)) {
      console.log(`✓ ${arquivo}`);
      continue;
    }
    if (soStatus) {
      console.log(`… ${arquivo} (pendente)`);
      continue;
    }
    const sql = readFileSync(join(PASTA_MIGRATIONS, arquivo), "utf8");
    await emTransacao(
      sql +
        `\n;insert into supabase_migrations.schema_migrations (version, name, statements)
          values ('${versao}', '${nome.replace(/'/g, "''")}', array[]::text[]);`,
    );
    console.log(`→ aplicada ${arquivo}`);
    novas++;
  }
  if (novas > 0) {
    // A API (PostgREST) guarda o schema em cache: sem isso, funções/colunas novas
    // só aparecem para o app depois de um tempo.
    await cliente.query("notify pgrst, 'reload schema'");
    console.log("↻ cache da API recarregado");
  }
}

const args = process.argv.slice(2);
try {
  await cliente.connect();
  if (args[0] === "--migrate") {
    await migrar(args.includes("--status"));
  } else if (args[0] === "-f") {
    mostrar(await emTransacao(readFileSync(args[1], "utf8")));
  } else if (args.length) {
    mostrar(await cliente.query(args.join(" ")));
  } else {
    console.error('Uso: pnpm db "SQL" | pnpm db -f arquivo.sql | pnpm db:migrate [--status]');
    process.exitCode = 1;
  }
} catch (erro) {
  console.error(`Erro: ${erro.message}`);
  process.exitCode = 1;
} finally {
  await cliente.end();
}
