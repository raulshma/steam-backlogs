
import { notFound } from "next/navigation";
import { getGameDetails, getGameNews, getUserGameStats, getGameSchema, getPlayerSummaries } from "@/lib/steam-client";
import { GameHeader } from "@/components/GameHeader";
import { GameStats } from "@/components/GameStats";
import { GameNews } from "@/components/GameNews";
import { GameMedia } from "@/components/GameMedia";
import { GameDescription } from "@/components/GameDescription";

export const revalidate = 3600; // Revalidate every hour

interface PageProps {
  params: Promise<{ appid: string }>;
  searchParams: Promise<{ steamId?: string }>;
}

import { cookies } from "next/headers";

export default async function GamePage({ params, searchParams }: PageProps) {
  const { appid } = await params;
  const { steamId: steamIdParam } = await searchParams;
  
  // Note: In a real app, we'd probably want to get the Steam ID from a session or context.
  // For this demo/extension of the existing app, I'll hardcode the known Steam ID or try to resolve it from the environment if available.
  // Since the previous page uses a specific steamId, we should ideally pass it or store it.
  // However, looking at the codebase, the main page uses "76561197972494985" (from env or default).
  // Let's grab it from the default env var if possible, otherwise we might need a workaround.
  // Reading `next.config.ts` or `app/actions.ts` might reveal the default ID.
  // For now, I'll use the ID `76561197972494985` as a fallback if not provided in env.
  // Or better, let's fetch the environment variable inside the component if it's server-side.
  
  const steamId = process.env.STEAM_ID || "76561197972494985";
  const cookieStore = await cookies();
  const apiKey = process.env.STEAM_API_KEY || cookieStore.get("steam_api_key")?.value;

  // Parallel data fetching
  const newsPromise = getGameNews(appid);
  const userStatsPromise = getUserGameStats({ steamId, appId: appid, apiKey });
  const schemaPromise = getGameSchema({ appId: appid, apiKey });
  
  // Fetch player summary to get country code
  const playerPromise = getPlayerSummaries({ steamIds: [steamId], apiKey }).then(players => players[0]);

  const [news, stats, schema, player] = await Promise.all([
    newsPromise,
    userStatsPromise,
    schemaPromise,
    playerPromise
  ]);

  // Pass country code to getGameDetails if available
  const game = await getGameDetails(appid, player?.loccountrycode);

  if (!game) {
    return notFound();
  }

  return (
    <main className="min-h-screen bg-deep-bg text-white selection:bg-neon-cyan selection:text-black pb-20 relative overflow-hidden">
        {/* Background Fix - Pass the full game object to header but we might need a separate background component if we want it fixed 
            For now, GameHeader handles the background. We need to make sure it covers properly.
        */}
      <GameHeader game={game} steamId={steamIdParam} />
      
      <div className="container mx-auto px-4 mt-8 relative z-10">
        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6 auto-rows-min">
            
            {/* Row 1: Left Stats & Main Media Scope */}
            
            {/* Media Area - Large Feature */}
            <div className="col-span-1 md:col-span-6 lg:col-span-8 row-span-2 space-y-6">
                 {/* Glass container for media */}
                 <div className="p-1 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                    <GameMedia game={game} />
                 </div>

                 {/* Description below media for reading flow */}
                 <div className="p-8 rounded-xl bg-black/60 border border-white/10 backdrop-blur-md">
                    <GameDescription game={game} />
                 </div>
            </div>

            {/* Sidebar / Right Column - Sticky-ish */}
            <div className="col-span-1 md:col-span-6 lg:col-span-4 space-y-6 flex flex-col h-full">
                
                {/* Purchase / Actions Card */}
                <div className="p-6 rounded-xl bg-neon-cyan/5 border border-neon-cyan/20 backdrop-blur-md shadow-[0_0_30px_rgba(0,243,255,0.1)]">
                     <div className="flex justify-between items-end mb-4">
                        <div className="text-xs font-mono uppercase text-neon-cyan/80 tracking-widest">Access Node</div>
                        {game.is_free ? (
                             <div className="text-xl font-bold font-display text-neon-cyan drop-shadow-[0_0_10px_rgba(0,243,255,0.5)]">
                                 FREE TO PLAY
                             </div>
                        ) : game.price_overview && (
                            <div className="flex flex-col items-end">
                                {game.price_overview.discount_percent > 0 && (
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="bg-[#4c6b22] text-[#beee11] px-1.5 py-0.5 text-xs font-bold rounded">
                                            -{game.price_overview.discount_percent}%
                                        </span>
                                        <span className="text-xs text-white/40 line-through font-mono">
                                            {game.price_overview.initial_formatted}
                                        </span>
                                    </div>
                                )}
                                <div className="text-3xl font-bold font-display text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                                    {game.price_overview.final_formatted}
                                </div>
                            </div>
                        )}
                     </div>
                     
                     <a 
                        href={`https://store.steampowered.com/app/${game.steam_appid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full py-4 text-center bg-neon-cyan/80 text-black font-bold font-display text-xl uppercase tracking-widest hover:bg-neon-cyan hover:scale-[1.02] transition-all rounded-lg shadow-[0_0_20px_rgba(0,243,255,0.4)]"
                     >
                        Initialize
                     </a>
                     <div className="mt-3 text-center text-[10px] uppercase font-mono text-white/40">
                         App ID: {game.steam_appid}
                     </div>
                </div>

                {/* Game Stats Compact */}
                <div className="p-6 rounded-xl bg-black/40 border border-white/10 backdrop-blur-sm">
                    <GameStats stats={stats} schema={schema} />
                </div>

                 {/* Features / Categories */}
                 <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <h3 className="text-xs font-bold font-display uppercase tracking-widest text-white/50 mb-4 border-b border-white/10 pb-2">
                        System Modules
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {game.categories?.map(c => (
                            <span key={c.id} className="text-[10px] px-2 py-1 rounded bg-black/50 border border-white/10 text-white/60 uppercase hover:text-neon-cyan hover:border-neon-cyan/30 transition-colors cursor-default">
                                {c.description}
                            </span>
                        ))}
                    </div>
                </div>

                {/* News Feed - Scrollable potentially */}
                <div className="flex-1 min-h-[300px] p-6 rounded-xl bg-linear-to-b from-black/60 to-black/40 border border-white/10 backdrop-blur-sm">
                    <GameNews news={news} />
                </div>
            </div>

        </div>
      </div>
    </main>
  );
}
