import { cookies } from "next/headers";
import { getOwnedGames, getGameDetails, getPlayerSummaries, getFeaturedGames } from "@/lib/steam-client";
import { Discovery } from "@/components/discovery/Discovery";
import { redirect } from "next/navigation";

export const revalidate = 3600; // Revalidate every hour

export interface DiscoveryGame {
  appid: number;
  name: string;
  playtime_forever: number;
  details: Awaited<ReturnType<typeof getGameDetails>>;
  isFromLibrary?: boolean;
}

interface PageProps {
  searchParams: Promise<{ steamId?: string; mode?: string }>;
}

export default async function DiscoveryPage({ searchParams }: PageProps) {
  const { steamId: steamIdParam, mode } = await searchParams;
  const cookieStore = await cookies();
  
  // Priority: query param > cookie > env variable
  const steamId = steamIdParam || cookieStore.get("steam_id")?.value || process.env.STEAM_ID;
  const apiKey = process.env.STEAM_API_KEY || cookieStore.get("steam_api_key")?.value;
  const accessToken = cookieStore.get("steam_access_token")?.value;

  if (!steamId) {
    redirect("/");
  }

  // Fetch player summary for country code
  const [player] = await getPlayerSummaries({ steamIds: [steamId], apiKey });
  const countryCode = player?.loccountrycode;

  // Determine which mode to use - "featured" for top-rated games, "library" for user's library
  const discoveryMode = mode === "featured" ? "featured" : "library";

  let discoveryGames: DiscoveryGame[] = [];

  if (discoveryMode === "featured") {
    // Fetch featured/popular games from Steam
    const featuredGames = await getFeaturedGames();

    if (featuredGames.length === 0) {
      return (
        <main className="min-h-screen bg-deep-bg text-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-display font-bold text-neon-cyan mb-4">
              No Featured Games Found
            </h1>
            <p className="text-white/60">
              We couldn&apos;t fetch featured games. Please try again later.
            </p>
          </div>
        </main>
      );
    }

    // Fetch game details in parallel
    const detailsPromises = featuredGames.map((game) =>
      getGameDetails(String(game.id), countryCode)
    );
    const detailsResults = await Promise.all(detailsPromises);

    // Combine data
    discoveryGames = featuredGames
      .map((game, index) => ({
        appid: game.id,
        name: game.name,
        playtime_forever: 0, // Featured games have no playtime
        details: detailsResults[index],
        isFromLibrary: false,
      }))
      .filter((g) => g.details !== null);
  } else {
    // Fetch owned games (original behavior)
    const ownedGamesResponse = await getOwnedGames({
      steamId,
      apiKey,
      accessToken,
      language: "english",
    });

    if (!ownedGamesResponse.games || ownedGamesResponse.games.length === 0) {
      return (
        <main className="min-h-screen bg-deep-bg text-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-display font-bold text-neon-cyan mb-4">
              No Games Found
            </h1>
            <p className="text-white/60">
              We couldn&apos;t find any games in your library.
            </p>
          </div>
        </main>
      );
    }

    // Sort by playtime and take top 20 games with the most playtime
    const topGames = ownedGamesResponse.games
      .filter((g) => g.playtime_forever && g.playtime_forever > 0)
      .sort((a, b) => (b.playtime_forever || 0) - (a.playtime_forever || 0))
      .slice(0, 20);

    // Fetch game details in parallel (limit to avoid rate limiting)
    const detailsPromises = topGames.map((game) =>
      getGameDetails(String(game.appid), countryCode)
    );
    const detailsResults = await Promise.all(detailsPromises);

    // Combine data
    discoveryGames = topGames
      .map((game, index) => ({
        appid: game.appid,
        name: game.name || `Game ${game.appid}`,
        playtime_forever: game.playtime_forever || 0,
        details: detailsResults[index],
        isFromLibrary: true,
      }))
      .filter((g) => g.details !== null);
  }

  if (discoveryGames.length === 0) {
    return (
      <main className="min-h-screen bg-deep-bg text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-display font-bold text-neon-cyan mb-4">
            Unable to Load Games
          </h1>
          <p className="text-white/60">
            We couldn&apos;t fetch game details. Please try again later.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-deep-bg text-white overflow-hidden">
      <Discovery games={discoveryGames} steamId={steamId} initialMode={discoveryMode} />
    </main>
  );
}
