"use server";

import { revalidatePath } from "next/cache";
import { initializeDatabase } from "@/lib/turso";

export async function refreshSteamData(steamId: string) {
  revalidatePath(`/profile/${steamId}`);
}

export async function saveRecentSearch(query: string) {
  try {
    const db = await initializeDatabase();

    // Insert the new search
    await db.execute({
      sql: "INSERT INTO recent_searches (search_query) VALUES (?)",
      args: [query],
    });

    // Keep only the 10 most recent searches
    await db.execute(`
      DELETE FROM recent_searches
      WHERE id NOT IN (
        SELECT id FROM recent_searches
        ORDER BY searched_at DESC
        LIMIT 10
      )
    `);

    revalidatePath("/");
  } catch (error) {
    console.error("Failed to save recent search:", error);
  }
}

export interface RecentSearch {
  id: number;
  search_query: string;
  searched_at: string;
}

export async function getRecentSearches(): Promise<RecentSearch[]> {
  try {
    const db = await initializeDatabase();

    const result = await db.execute(`
      SELECT id, search_query, searched_at
      FROM recent_searches
      ORDER BY searched_at DESC
      LIMIT 10
    `);

    return result.rows.map((row) => ({
      id: row.id as number,
      search_query: row.search_query as string,
      searched_at: row.searched_at as string,
    }));
  } catch (error) {
    console.error("Failed to get recent searches:", error);
    return [];
  }
}
