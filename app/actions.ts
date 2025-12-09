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

export interface GamePriceData {
  appid: number;
  priceCents: number; // Price in cents (e.g., 1999 = $19.99)
  currency: string;
  formatted: string;
  isFree: boolean;
}

export async function getGamePricesNumeric(
  appIds: number[]
): Promise<Record<number, GamePriceData>> {
  if (appIds.length === 0) return {};

  try {
    const results: Record<number, GamePriceData> = {};
    
    // Batch in chunks of 10 to avoid rate limiting
    const CHUNK_SIZE = 10;
    const chunks: number[][] = [];
    for (let i = 0; i < appIds.length; i += CHUNK_SIZE) {
      chunks.push(appIds.slice(i, i + CHUNK_SIZE));
    }

    // Limit to first 5 chunks (50 games) per request
    const chunksToProcess = chunks.slice(0, 5);

    for (const chunk of chunksToProcess) {
      const promises = chunk.map(async (appId) => {
        try {
          const url = `https://store.steampowered.com/api/appdetails?appids=${appId}&filters=price_overview,basic`;
          const res = await fetch(url, { next: { revalidate: 86400 } }); // Cache for 24 hours
          if (!res.ok) return null;

          const data = await res.json();
          if (!data[appId] || !data[appId].success) return null;

          const gameData = data[appId].data;
          
          if (gameData.is_free) {
            return {
              appid: appId,
              priceCents: 0,
              currency: "USD",
              formatted: "Free",
              isFree: true,
            };
          }
          
          if (gameData.price_overview) {
            return {
              appid: appId,
              priceCents: gameData.price_overview.final, // Already in cents
              currency: gameData.price_overview.currency,
              formatted: gameData.price_overview.final_formatted,
              isFree: false,
            };
          }
          
          return null;
        } catch {
          return null;
        }
      });

      const chunkResults = await Promise.all(promises);
      for (const priceData of chunkResults) {
        if (priceData) {
          results[priceData.appid] = priceData;
        }
      }

      // Small delay between chunks
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    return results;
  } catch (error) {
    console.error("Failed to fetch numeric prices:", error);
    return {};
  }
}

export async function logAIRequest(params: {
  modelName: string;
  responseTimeMs: number;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  success: boolean;
  errorType?: string;
}): Promise<void> {
  try {
    const db = await initializeDatabase();

    await db.execute({
      sql: `INSERT INTO ai_request_logs 
        (model_name, response_time_ms, input_tokens, output_tokens, total_tokens, success, error_type) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        params.modelName,
        params.responseTimeMs,
        params.inputTokens ?? null,
        params.outputTokens ?? null,
        params.totalTokens ?? null,
        params.success ? 1 : 0,
        params.errorType ?? null,
      ],
    });
  } catch (error) {
    console.error("Failed to log AI request:", error);
    // Don't throw - logging failures shouldn't break the main flow
  }
}

interface CachedRecommendation {
  recommendations: string; // JSON string
  generatedAt: string;
  modelName: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  generationCount: number | null;
  weekStartDate: string | null;
}

export async function getCachedRecommendations(
  steamId: string
): Promise<CachedRecommendation | null> {
  try {
    const db = await initializeDatabase();

    const result = await db.execute({
      sql: `SELECT recommendations, generated_at as generatedAt, model_name as modelName, 
             input_tokens as inputTokens, output_tokens as outputTokens, total_tokens as totalTokens,
             generation_count as generationCount, week_start_date as weekStartDate
            FROM game_recommendations 
            WHERE steam_id = ?`,
      args: [steamId],
    });

    if (result.rows.length === 0) {
      return null;
    }

    return {
      recommendations: result.rows[0].recommendations as string,
      generatedAt: result.rows[0].generatedAt as string,
      modelName: result.rows[0].modelName as string | null,
      inputTokens: result.rows[0].inputTokens as number | null,
      outputTokens: result.rows[0].outputTokens as number | null,
      totalTokens: result.rows[0].totalTokens as number | null,
      generationCount: result.rows[0].generationCount as number | null,
      weekStartDate: result.rows[0].weekStartDate as string | null,
    };
  } catch (error) {
    console.error("Failed to get cached recommendations:", error);
    return null;
  }
}

export async function saveRecommendations(params: {
  steamId: string;
  recommendations: Array<{
    appid: number;
    name: string;
    reasoning: string;
    confidenceScore: number;
  }>;
  modelName: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}): Promise<void> {
  try {
    const db = await initializeDatabase();
    const cached = await getCachedRecommendations(params.steamId);
    
    // Calculate week start (Monday)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust for Monday start
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() + diff);
    weekStart.setHours(0, 0, 0, 0);
    const weekStartStr = weekStart.toISOString().split('T')[0];
    
    let generationCount = 1;
    
    // Check if we have existing data
    if (cached) {
      const cachedWeekStart = cached.weekStartDate;
      
      // If same week, increment count; otherwise reset to 1
      if (cachedWeekStart === weekStartStr) {
        generationCount = (cached.generationCount || 0) + 1;
      }
    }

    await db.execute({
      sql: `INSERT OR REPLACE INTO game_recommendations 
        (steam_id, recommendations, model_name, input_tokens, output_tokens, total_tokens, generated_at, generation_count, week_start_date) 
        VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?)`,
      args: [
        params.steamId,
        JSON.stringify(params.recommendations),
        params.modelName,
        params.inputTokens ?? null,
        params.outputTokens ?? null,
        params.totalTokens ?? null,
        generationCount,
        weekStartStr,
      ],
    });
  } catch (error) {
    console.error("Failed to save recommendations:", error);
    throw error;
  }
}

export async function canRefreshRecommendations(
  steamId: string
): Promise<{ 
  allowed: boolean; 
  nextRefreshDate?: string; 
  daysRemaining?: number;
  generationCount?: number;
  generationsRemaining?: number;
  weeklyLimitReached?: boolean;
}> {
  try {
    const cached = await getCachedRecommendations(steamId);

    if (!cached) {
      return { allowed: true, generationCount: 0, generationsRemaining: 5 };
    }

    // Check weekly generation limit
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() + diff);
    weekStart.setHours(0, 0, 0, 0);
    const weekStartStr = weekStart.toISOString().split('T')[0];
    
    let currentGenerationCount = cached.generationCount || 0;
    const cachedWeekStart = cached.weekStartDate;
    
    // Reset count if new week
    if (cachedWeekStart !== weekStartStr) {
      currentGenerationCount = 0;
    }
    
    const WEEKLY_LIMIT = 5;
    const weeklyLimitReached = currentGenerationCount >= WEEKLY_LIMIT;
    
    if (weeklyLimitReached) {
      // Calculate next Monday
      const nextMonday = new Date(weekStart);
      nextMonday.setDate(nextMonday.getDate() + 7);
      
      return {
        allowed: false,
        weeklyLimitReached: true,
        generationCount: currentGenerationCount,
        generationsRemaining: 0,
        nextRefreshDate: nextMonday.toISOString(),
        daysRemaining: Math.ceil((nextMonday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      };
    }

    // Check 7-day cache limit
    const generatedAt = new Date(cached.generatedAt);
    const daysSinceGenerated = Math.floor(
      (now.getTime() - generatedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    const REFRESH_DAYS = 7;
    const cacheExpired = daysSinceGenerated >= REFRESH_DAYS;

    if (cacheExpired) {
      return { 
        allowed: true, 
        generationCount: currentGenerationCount,
        generationsRemaining: WEEKLY_LIMIT - currentGenerationCount,
      };
    }

    const nextRefresh = new Date(generatedAt);
    nextRefresh.setDate(nextRefresh.getDate() + REFRESH_DAYS);

    return {
      allowed: false,
      weeklyLimitReached: false,
      generationCount: currentGenerationCount,
      generationsRemaining: WEEKLY_LIMIT - currentGenerationCount,
      nextRefreshDate: nextRefresh.toISOString(),
      daysRemaining: REFRESH_DAYS - daysSinceGenerated,
    };
  } catch (error) {
    console.error("Failed to check refresh status:", error);
    return { allowed: true, generationCount: 0, generationsRemaining: 5 };
  }
}


export async function getLatestRecommendations(): Promise<{
  steamId: string;
  recommendations: Array<{
    appid: number;
    name: string;
    reasoning: string;
    confidenceScore: number;
  }>;
  generatedAt: string;
} | null> {
  try {
    const db = await initializeDatabase();

    const result = await db.execute(`
      SELECT steam_id, recommendations, generated_at
      FROM game_recommendations
      ORDER BY generated_at DESC
      LIMIT 1
    `);

    if (result.rows.length === 0) {
      return null;
    }

    return {
      steamId: result.rows[0].steam_id as string,
      recommendations: JSON.parse(result.rows[0].recommendations as string),
      generatedAt: result.rows[0].generated_at as string,
    };
  } catch (error) {
    console.error("Failed to get latest recommendations:", error);
    return null;
  }
}

export interface GameGenreData {
  appid: number;
  name: string;
  genres: string[];
  categories: string[];
  isFree: boolean;
}

export async function getGameGenres(
  appIds: number[]
): Promise<Record<number, GameGenreData>> {
  if (appIds.length === 0) return {};

  try {
    const db = await initializeDatabase();
    const results: Record<number, GameGenreData> = {};

    // First, check cache for existing data
    const placeholders = appIds.map(() => "?").join(",");
    const cachedResult = await db.execute({
      sql: `SELECT appid, name, genres, categories, is_free FROM game_genres WHERE appid IN (${placeholders})`,
      args: appIds,
    });

    const cachedAppIds = new Set<number>();
    for (const row of cachedResult.rows) {
      const appid = row.appid as number;
      cachedAppIds.add(appid);
      results[appid] = {
        appid,
        name: row.name as string,
        genres: JSON.parse((row.genres as string) || "[]"),
        categories: JSON.parse((row.categories as string) || "[]"),
        isFree: Boolean(row.is_free),
      };
    }

    // Find which appIds need to be fetched
    const uncachedAppIds = appIds.filter((id) => !cachedAppIds.has(id));

    if (uncachedAppIds.length === 0) {
      return results;
    }

    // Fetch uncached games in chunks (Steam API limits)
    // Using smaller chunks to avoid rate limiting
    const CHUNK_SIZE = 10;
    const chunks: number[][] = [];
    for (let i = 0; i < uncachedAppIds.length; i += CHUNK_SIZE) {
      chunks.push(uncachedAppIds.slice(i, i + CHUNK_SIZE));
    }

    // Limit to first 5 chunks (50 games) per request to avoid timeout
    const chunksToProcess = chunks.slice(0, 5);

    for (const chunk of chunksToProcess) {
      // Fetch each game individually (Steam API doesn't support batch for full details)
      const promises = chunk.map(async (appId) => {
        try {
          const url = `https://store.steampowered.com/api/appdetails?appids=${appId}&filters=genres,categories,basic`;
          const res = await fetch(url, { next: { revalidate: 86400 * 7 } }); // Cache for 7 days
          if (!res.ok) return null;

          const data = await res.json();
          if (!data[appId] || !data[appId].success) return null;

          const gameData = data[appId].data;
          const genreData: GameGenreData = {
            appid: appId,
            name: gameData.name || "",
            genres: (gameData.genres || []).map((g: { description: string }) => g.description),
            categories: (gameData.categories || []).map((c: { description: string }) => c.description),
            isFree: gameData.is_free || false,
          };

          // Cache in database
          await db.execute({
            sql: `INSERT OR REPLACE INTO game_genres (appid, name, genres, categories, is_free, fetched_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            args: [
              appId,
              genreData.name,
              JSON.stringify(genreData.genres),
              JSON.stringify(genreData.categories),
              genreData.isFree ? 1 : 0,
            ],
          });

          return genreData;
        } catch {
          return null;
        }
      });

      const chunkResults = await Promise.all(promises);
      for (const genreData of chunkResults) {
        if (genreData) {
          results[genreData.appid] = genreData;
        }
      }

      // Small delay between chunks to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    return results;
  } catch (error) {
    console.error("Failed to fetch game genres:", error);
    return {};
  }
}

export interface AchievementData {
  appid: number;
  gameName: string;
  totalAchievements: number;
  unlockedAchievements: number;
  completionPercent: number;
}

export async function getAchievementStats(params: {
  steamId: string;
  appIds: number[];
  apiKey: string;
}): Promise<Record<number, AchievementData>> {
  const { steamId, appIds, apiKey } = params;
  
  if (appIds.length === 0 || !apiKey) return {};

  try {
    const db = await initializeDatabase();
    const results: Record<number, AchievementData> = {};
    
    // Check cache first (data less than 24 hours old)
    const placeholders = appIds.map(() => "?").join(",");
    const cachedResult = await db.execute({
      sql: `SELECT appid, game_name, total_achievements, unlocked_achievements, fetched_at 
            FROM achievement_cache 
            WHERE steam_id = ? AND appid IN (${placeholders})
            AND datetime(fetched_at) > datetime('now', '-24 hours')`,
      args: [steamId, ...appIds],
    });

    const cachedAppIds = new Set<number>();
    for (const row of cachedResult.rows) {
      const appid = row.appid as number;
      const total = row.total_achievements as number;
      const unlocked = row.unlocked_achievements as number;
      cachedAppIds.add(appid);
      results[appid] = {
        appid,
        gameName: row.game_name as string,
        totalAchievements: total,
        unlockedAchievements: unlocked,
        completionPercent: total > 0 ? Math.round((unlocked / total) * 100) : 0,
      };
    }

    // Find which appIds need to be fetched
    const uncachedAppIds = appIds.filter((id) => !cachedAppIds.has(id));

    if (uncachedAppIds.length === 0) {
      return results;
    }

    // Fetch uncached games in chunks (rate limited)
    const CHUNK_SIZE = 10;
    const MAX_CHUNKS = 3; // Max 30 games per call
    const chunks: number[][] = [];
    for (let i = 0; i < uncachedAppIds.length; i += CHUNK_SIZE) {
      chunks.push(uncachedAppIds.slice(i, i + CHUNK_SIZE));
    }

    const chunksToProcess = chunks.slice(0, MAX_CHUNKS);

    for (const chunk of chunksToProcess) {
      const promises = chunk.map(async (appId) => {
        try {
          // Fetch user stats (achievements)
          const statsUrl = `https://api.steampowered.com/ISteamUserStats/GetUserStatsForGame/v2/?appid=${appId}&key=${apiKey}&steamid=${steamId}`;
          const schemaUrl = `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${apiKey}&appid=${appId}`;
          
          const [statsRes, schemaRes] = await Promise.all([
            fetch(statsUrl, { next: { revalidate: 86400 } }),
            fetch(schemaUrl, { next: { revalidate: 86400 * 7 } }), // Schema rarely changes
          ]);

          // Game may not have achievements or user may not own it
          if (!statsRes.ok && !schemaRes.ok) return null;

          let gameName = "";
          let totalAchievements = 0;
          let unlockedAchievements = 0;

          // Parse schema for total achievement count
          if (schemaRes.ok) {
            const schemaData = await schemaRes.json();
            if (schemaData.game?.availableGameStats?.achievements) {
              totalAchievements = schemaData.game.availableGameStats.achievements.length;
              gameName = schemaData.game.gameName || "";
            }
          }

          // Parse user stats for unlocked achievements
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            if (statsData.playerstats?.achievements) {
              unlockedAchievements = statsData.playerstats.achievements.filter(
                (a: { achieved: number }) => a.achieved === 1
              ).length;
              if (!gameName) gameName = statsData.playerstats.gameName || "";
            }
          }

          // Only return if game has achievements
          if (totalAchievements === 0) return null;

          const achievementData: AchievementData = {
            appid: appId,
            gameName,
            totalAchievements,
            unlockedAchievements,
            completionPercent: Math.round((unlockedAchievements / totalAchievements) * 100),
          };

          // Cache in database
          await db.execute({
            sql: `INSERT OR REPLACE INTO achievement_cache 
                  (steam_id, appid, game_name, total_achievements, unlocked_achievements, fetched_at) 
                  VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            args: [steamId, appId, gameName, totalAchievements, unlockedAchievements],
          });

          return achievementData;
        } catch {
          // Silently skip games that fail (may not have achievements)
          return null;
        }
      });

      const chunkResults = await Promise.all(promises);
      for (const data of chunkResults) {
        if (data) {
          results[data.appid] = data;
        }
      }

      // Delay between chunks to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    return results;
  } catch (error) {
    console.error("Failed to fetch achievement stats:", error);
    return {};
  }
}

