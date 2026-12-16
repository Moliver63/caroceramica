import path from "path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "../db";
import { ENV } from "./env";

// Aplica as migrations da pasta drizzle/ toda vez que o servidor sobe.
// O Drizzle guarda o que já rodou na tabela drizzle.__drizzle_migrations,
// então em um banco que já está atualizado isso não faz nada; num banco
// novo e vazio, cria todas as tabelas. Assim, trocar de banco no Render
// (ou subir um ambiente novo) só exige apontar a DATABASE_URL e publicar.
//
// Se falhar (banco fora do ar, URL errada), registra o erro e deixa o
// site subir mesmo assim, pra não derrubar as páginas que não usam banco.
export async function aplicarMigrations(): Promise<void> {
  if (!ENV.databaseUrl) {
    console.warn("[migrations] DATABASE_URL vazia, migrations não aplicadas.");
    return;
  }
  const migrationsFolder = path.resolve(process.cwd(), "drizzle");
  try {
    await migrate(db, { migrationsFolder });
    console.log("[migrations] Banco atualizado com as migrations de", migrationsFolder);
  } catch (err) {
    console.error("[migrations] Falha ao aplicar migrations:", err);
  }
}
