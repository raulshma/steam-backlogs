import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Background } from "@/components/Background";
import { ProfileAnalytics } from "@/components/ProfileAnalytics";
import {
  getOwnedGames,
  getPlayerSummaries,
  resolveVanityUrl,
} from "@/lib/steam-client";

// Cache analytics page for 2 hours (7200 seconds)
export const revalidate = 7200;

interface AnalyticsPageProps {
  params: Promise<{
    steamId: string;
  }>;
}

export default async function AnalyticsPage({ params }: AnalyticsPageProps) {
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

  const [ownedGames, playerSummaries] = await Promise.all([
    getOwnedGames({ steamId: resolvedSteamId, apiKey, accessToken }),
    getPlayerSummaries({ steamIds: [resolvedSteamId], apiKey }),
  ]);

  const games = ownedGames.games ?? [];
  const player = playerSummaries[0];

  if (!player) {
    redirect("/profile");
  }

  // Use the current time for analytics calculations (safe in async server components)
  const currentTime = Math.floor(Date.now() / 1000);
  const lastRefreshed = new Date();

  return (
    <main className="relative min-h-screen flex flex-col items-center p-6 overflow-hidden">
      <Background />
      <div className="w-full max-w-6xl z-10 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            href={`/profile/${resolvedSteamId}`}
            className="inline-flex items-center gap-2 px-4 py-2 border border-white/10 bg-black/40 hover:bg-neon-cyan/10 hover:border-neon-cyan/60 transition-all text-sm font-display uppercase tracking-wider text-white/80 hover:text-white clip-slant-right"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Library
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold text-white">
              {player.personaname}
            </h1>
            <p className="text-sm text-white/50 font-mono">Library Analytics</p>
          </div>
        </div>

        {/* Analytics */}
        <ProfileAnalytics
          games={games}
          accountCreated={player.timecreated}
          currentTime={currentTime}
          lastRefreshed={lastRefreshed}
          steamId={resolvedSteamId}
          apiKey={apiKey}
        />
      </div>
    </main>
  );
}

async function normalizeSteamId({
  steamId,
  apiKey,
}: {
  steamId: string;
  apiKey: string;
}) {
  if (/^\d{17}$/.test(steamId)) return steamId;
  const resolved = await resolveVanityUrl({ vanity: steamId, apiKey });
  return resolved;
}
