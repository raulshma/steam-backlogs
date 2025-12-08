import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Background } from "@/components/Background";
import { ProfileGames } from "@/components/ProfileGames";
import { getOwnedGames, getPlayerSummaries, getProfileItemsEquipped, resolveVanityUrl, type OwnedGame, type PlayerSummary, type ProfileItemsEquipped } from "@/lib/steam-client";

export const dynamic = "force-dynamic";

interface ProfilePageProps {
  params: Promise<{
    steamId: string;
  }>;
}

export default async function ProfileGamesPage({ params }: ProfilePageProps) {
  const { steamId: rawSteamId } = await params;
  const providedId = decodeURIComponent(rawSteamId);
  const cookieStore = await cookies();
  const apiKey = cookieStore.get("steam_api_key")?.value;
  const accessToken = cookieStore.get("steam_access_token")?.value;

  if (!apiKey || !accessToken) {
    redirect("/profile");
  }

  const resolvedSteamId = await normalizeSteamId({
    steamId: providedId,
    apiKey,
  });

  if (!resolvedSteamId) {
    redirect("/profile");
  }

  const [ownedGames, playerSummaries, profileItems] = await Promise.all([
    getOwnedGames({ steamId: resolvedSteamId, apiKey, accessToken }),
    getPlayerSummaries({ steamIds: [resolvedSteamId], apiKey }),
    getProfileItemsEquipped({ steamId: resolvedSteamId, apiKey }),
  ]);

  const games: OwnedGame[] = ownedGames.games ?? [];
  const player: PlayerSummary | undefined = playerSummaries[0];

  if (!player) {
    redirect("/profile");
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center p-6 overflow-hidden">
      <Background />
      <div className="w-full max-w-6xl z-10">
        <ProfileGames player={player} games={games} steamId={resolvedSteamId} profileItems={profileItems} />
      </div>
    </main>
  );
}

async function normalizeSteamId({ steamId, apiKey }: { steamId: string; apiKey: string }) {
  // If already a 64-bit ID, return as-is.
  if (/^\d{17}$/.test(steamId)) return steamId;

  // Try resolve vanity/custom ID to 64-bit.
  const resolved = await resolveVanityUrl({ vanity: steamId, apiKey });
  return resolved;
}
