// This part will be tricky because I need to replace a large chunk of the file or rewrite it.
// The previous file content was about 190 lines.
// I will rewrite the file content to use MostPlayedGrid.
// Since the tool replaces a contiguous block, I can try to replace the `MostPlayedContent` function and the usage in `MostPlayedPage`.
// Actually, I'll essentially rewrite the whole file content inside the `MostPlayedPage` or around it.
// Wait, I can probably replace the whole file content since I'm changing imports and almost everything.
// But `replace_file_content` is for a block.
// I will replace from imports down to the end of `MostPlayedContent`.

import { Suspense } from "react";
import Link from "next/link";
import { Background } from "@/components/Background";
import { getMostPlayedGames } from "@/lib/steam-client";
import { MostPlayedGrid } from "@/components/most-played/MostPlayedGrid";
import { 
  TrendingUp, 
  ArrowLeft,
} from "lucide-react";

async function MostPlayedContent() {
  const games = await getMostPlayedGames(100);

  if (games.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-white/40 font-mono">
          Unable to fetch most played games. Please try again later.
        </div>
      </div>
    );
  }

  return <MostPlayedGrid initialGames={games} />;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div 
          key={i} 
          className="flex items-center gap-4 p-4 bg-black/40 border border-white/10 rounded-lg animate-pulse"
        >
          <div className="w-10 h-10 bg-white/10 rounded-lg" />
          <div className="w-32 h-16 bg-white/10 rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-48 bg-white/10 rounded" />
            <div className="h-4 w-32 bg-white/5 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MostPlayedPage() {
  return (
    <main className="relative min-h-screen p-6">
      <Background />
      
      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/50 hover:text-neon-cyan 
                       font-mono text-sm uppercase tracking-wider transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="relative">
            {/* Glow effect */}
            <div className="absolute -inset-4 bg-linear-to-r from-neon-cyan/20 via-transparent to-transparent blur-xl opacity-50" />
            
            <div className="relative flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center border border-neon-cyan/50 bg-black/60 rounded-lg">
                <TrendingUp className="w-7 h-7 text-neon-cyan" />
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold tracking-wider text-white uppercase">
                  Most <span className="text-neon-cyan">Played</span>
                </h1>
                <p className="text-sm text-white/50 font-mono mt-1">
                  Top games by current player count on Steam
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Games List */}
        <Suspense fallback={<LoadingSkeleton />}>
          <MostPlayedContent />
        </Suspense>

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-white/10">
          <p className="text-center text-xs text-white/30 font-mono">
            Data sourced from SteamCharts • Updates every 5 minutes
          </p>
        </footer>
      </div>
    </main>
  );
}
