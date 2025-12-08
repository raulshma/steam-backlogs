
import { notFound } from "next/navigation";
import { getGameDetails, getGameNews, getUserGameStats, getGameSchema } from "@/lib/steam-client";
import { GameHeader } from "@/components/GameHeader";
import { GameStats } from "@/components/GameStats";
import { GameNews } from "@/components/GameNews";
import { GameMedia } from "@/components/GameMedia";
import { GameDescription } from "@/components/GameDescription";

export const revalidate = 3600; // Revalidate every hour

interface PageProps {
  params: Promise<{ appid: string }>;
}

export default async function GamePage({ params }: PageProps) {
  const { appid } = await params;
  
  // Note: In a real app, we'd probably want to get the Steam ID from a session or context.
  // For this demo/extension of the existing app, I'll hardcode the known Steam ID or try to resolve it from the environment if available.
  // Since the previous page uses a specific steamId, we should ideally pass it or store it.
  // However, looking at the codebase, the main page uses "76561197972494985" (from env or default).
  // Let's grab it from the default env var if possible, otherwise we might need a workaround.
  // Reading `next.config.ts` or `app/actions.ts` might reveal the default ID.
  // For now, I'll use the ID `76561197972494985` as a fallback if not provided in env.
  // Or better, let's fetch the environment variable inside the component if it's server-side.
  
  const steamId = process.env.STEAM_ID || "76561197972494985";
  const apiKey = process.env.STEAM_API_KEY;

  // Parallel data fetching
  const gameDataPromise = getGameDetails(appid);
  const newsPromise = getGameNews(appid);
  const userStatsPromise = getUserGameStats({ steamId, appId: appid, apiKey });
  const schemaPromise = getGameSchema({ appId: appid, apiKey });

  const [game, news, stats, schema] = await Promise.all([
    gameDataPromise,
    newsPromise,
    userStatsPromise,
    schemaPromise
  ]);

  if (!game) {
    return notFound();
  }

  return (
    <main className="min-h-screen bg-deep-bg text-white selection:bg-neon-cyan selection:text-black pb-20">
      <GameHeader game={game} />
      
      <div className="container mx-auto px-4 mt-12 space-y-16">
        <div className="grid lg:grid-cols-[1fr,350px] gap-12">
            <div className="space-y-16">
                <GameMedia game={game} />
                <GameDescription game={game} />
                <GameStats stats={stats} schema={schema} />
                <GameNews news={news} />
            </div>

            <div className="space-y-8">
                {/* Sidebar Info */}
                <div className="p-6 clip-chamfer bg-panel-bg border border-white/10 space-y-6 sticky top-8">
                    <h3 className="text-lg font-bold font-display uppercase tracking-widest text-white/50 border-b border-white/10 pb-2">
                        System Data
                    </h3>
                    
                    <div className="space-y-4">
                        {game.price_overview && (
                            <div>
                                <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Price</div>
                                <div className="text-xl font-bold text-neon-cyan neon-glow">
                                    {game.price_overview.final_formatted}
                                </div>
                            </div>
                        )}
                        
                        <div>
                            <div className="text-xs text-white/40 uppercase tracking-wider mb-1">App ID</div>
                            <div className="font-mono text-white/80">{game.steam_appid}</div>
                        </div>

                        {game.categories && (
                            <div>
                                <div className="text-xs text-white/40 uppercase tracking-wider mb-2">Features</div>
                                <div className="flex flex-wrap gap-2">
                                    {game.categories.map(c => (
                                        <span key={c.id} className="text-[10px] px-2 py-1 bg-white/5 border border-white/10 text-white/60 uppercase">
                                            {c.description}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="pt-4 border-t border-white/10">
                        <a 
                            href={`https://store.steampowered.com/app/${game.steam_appid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full py-3 text-center bg-neon-cyan/10 border border-neon-cyan text-neon-cyan font-bold uppercase tracking-widest hover:bg-neon-cyan hover:text-black transition-all clip-slant-right"
                        >
                            View on Store
                        </a>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}
