import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Background } from "@/components/Background";
import { getPlayerSummaries, resolveVanityUrl } from "@/lib/steam-client";
import { CardPreview } from "@/components/CardPreview";

export const dynamic = "force-dynamic";

interface CardPageProps {
  params: Promise<{
    steamId: string;
  }>;
}

export default async function CardPage({ params }: CardPageProps) {
  const { steamId: rawSteamId } = await params;
  const providedId = decodeURIComponent(rawSteamId);
  const cookieStore = await cookies();
  const apiKey = cookieStore.get("steam_api_key")?.value;
  const accessToken = cookieStore.get("steam_access_token")?.value;

  if (!apiKey || !accessToken) {
    redirect("/profile");
  }

  const resolvedSteamId = await normalizeSteamId(providedId, apiKey);
  if (!resolvedSteamId) {
    redirect("/profile");
  }

  const playerSummaries = await getPlayerSummaries({ steamIds: [resolvedSteamId], apiKey });
  const player = playerSummaries[0];

  if (!player) {
    redirect("/profile");
  }

  // Generate base URL for the card
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const cardUrl = `${baseUrl}/api/card/${resolvedSteamId}`;

  return (
    <main className="relative min-h-screen flex flex-col items-center p-6 overflow-hidden">
      <Background />
      <div className="w-full max-w-3xl z-10 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Link 
              href={`/profile/${resolvedSteamId}`}
              className="text-xs font-mono uppercase tracking-[0.2em] text-white/50 hover:text-neon-cyan transition-colors"
            >
              ← Back to Profile
            </Link>
            <h1 className="text-3xl font-display font-black text-white mt-2">
              Embeddable Card
            </h1>
            <p className="text-sm text-white/50 mt-1">
              Share your Steam stats anywhere with this embeddable card
            </p>
          </div>
        </div>

        {/* Card Preview Component */}
        <CardPreview 
          player={player}
          cardUrl={cardUrl}
        />
      </div>
    </main>
  );
}

async function normalizeSteamId(steamId: string, apiKey: string) {
  if (/^\d{17}$/.test(steamId)) return steamId;
  return resolveVanityUrl({ vanity: steamId, apiKey });
}
