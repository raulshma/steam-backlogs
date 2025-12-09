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

  await db.execute(`
    CREATE TABLE IF NOT EXISTS ai_request_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      model_name TEXT NOT NULL,
      request_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      response_time_ms INTEGER,
      input_tokens INTEGER,
      output_tokens INTEGER,
      total_tokens INTEGER,
      success BOOLEAN DEFAULT 1,
      error_type TEXT
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS game_recommendations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      steam_id TEXT NOT NULL,
      recommendations TEXT NOT NULL,
      generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      model_name TEXT,
      input_tokens INTEGER,
      output_tokens INTEGER,
      total_tokens INTEGER,
      generation_count INTEGER DEFAULT 1,
      week_start_date TEXT,
      UNIQUE(steam_id)
    )
  `);

  // Cache for game genres/categories from Steam Store API
  await db.execute(`
    CREATE TABLE IF NOT EXISTS game_genres (
      appid INTEGER PRIMARY KEY,
      name TEXT,
      genres TEXT,
      categories TEXT,
      is_free BOOLEAN DEFAULT 0,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Cache for user achievement data
  await db.execute(`
    CREATE TABLE IF NOT EXISTS achievement_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      steam_id TEXT NOT NULL,
      appid INTEGER NOT NULL,
      game_name TEXT,
      total_achievements INTEGER DEFAULT 0,
      unlocked_achievements INTEGER DEFAULT 0,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(steam_id, appid)
    )
  `);

  return db;
}
