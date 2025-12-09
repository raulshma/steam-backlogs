import { NextResponse } from "next/server";
import { getMostPlayedGames, type MostPlayedGame } from "@/lib/steam-client";

export type { MostPlayedGame };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.min(parseInt(limitParam, 10), 100) : 25;

  try {
    const games = await getMostPlayedGames(limit);

    if (games.length === 0) {
      return NextResponse.json(
        { error: "Failed to fetch most played games", games: [] },
        { 
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
          }
        }
      );
    }

    return NextResponse.json(
      { 
        games, 
        lastUpdated: Date.now(),
        count: games.length 
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        }
      }
    );
  } catch (error) {
    console.error("Error in /api/most-played:", error);
    return NextResponse.json(
      { error: "Failed to fetch most played games", games: [] },
      { status: 500 }
    );
  }
}
