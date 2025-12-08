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

export async function getGamePrices(appIds: number[]): Promise<Record<number, string>> {
  if (appIds.length === 0) return {};

  try {
    // Steam Store API allows comma-separated appids
    // Limiting to chunks of 25 to be safe with URL length and server limits
    const chunks = [];
    for (let i = 0; i < appIds.length; i += 25) {
      chunks.push(appIds.slice(i, i + 25));
    }

    const results: Record<number, string> = {};

    for (const chunk of chunks) {
      const url = `https://store.steampowered.com/api/appdetails?appids=${chunk.join(",")}&filters=price_overview`;
      
      const res = await fetch(url, { next: { revalidate: 3600 } }); // Cache for 1 hour
      if (!res.ok) continue;

      const data = await res.json();
      
      for (const appId of chunk) {
        if (data[appId] && data[appId].success && data[appId].data && data[appId].data.price_overview) {
          results[appId] = data[appId].data.price_overview.final_formatted;
        } else if (data[appId] && data[appId].success && data[appId].data && data[appId].data.is_free) {
           results[appId] = "Free";
        }
      }
    }

    return results;
  } catch (error) {
    console.error("Failed to fetch game prices:", error);
    return {};
  }
}
