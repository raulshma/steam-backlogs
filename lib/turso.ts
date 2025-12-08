import { createClient } from "@libsql/client";

// Singleton client instance
let client: ReturnType<typeof createClient> | null = null;

export function getTursoClient() {
  if (!client) {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (!url) {
      throw new Error("TURSO_DATABASE_URL environment variable is not set");
    }

    client = createClient({
      url,
      authToken,
    });
  }

  return client;
}

export async function initializeDatabase() {
  const db = getTursoClient();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS recent_searches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      search_query TEXT NOT NULL,
      searched_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  return db;
}
