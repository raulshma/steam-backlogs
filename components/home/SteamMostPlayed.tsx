"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Users, ChevronRight, Loader2, Flame } from "lucide-react";
import type { MostPlayedGame } from "@/app/api/most-played/route";

interface SteamMostPlayedProps {
  initialGames?: MostPlayedGame[];
}

export function SteamMostPlayed({ initialGames }: SteamMostPlayedProps) {
  const [games, setGames] = React.useState<MostPlayedGame[]>(initialGames || []);
  const [isLoading, setIsLoading] = React.useState(!initialGames);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (initialGames && initialGames.length > 0) return;

    const fetchGames = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const res = await fetch("/api/most-played?limit=8");
        const data = await res.json();
        
        if (!res.ok) {
          setError(data.error || "Failed to fetch");
          return;
        }
        
        setGames(data.games || []);
      } catch {
        setError("Failed to load");
      } finally {
        setIsLoading(false);
      }
    };

    fetchGames();
  }, [initialGames]);

  // Don't render if loading or error
  if (isLoading) {
    return (
      <div className="fixed left-4 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
        <div className="relative">
          {/* Scanline effect */}
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,243,255,0.02)_50%)] bg-size-[100%_4px] pointer-events-none animate-pulse" />
          
          <div className="relative bg-black/30 backdrop-blur-xl border border-neon-cyan/20 p-4 min-w-[200px]">
            <div className="flex items-center gap-2 text-neon-cyan/60">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-xs font-mono uppercase tracking-wider">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || games.length === 0) {
    return null;
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}K`;
    }
    return num.toString();
  };

  return (
    <div className="fixed left-2 top-2 z-20 hidden lg:block">
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
        className="relative"
      >
        {/* Main panel - transparent text only */}
        <div className="relative">
          {/* Header */}
          <div className="px-4 py-3 border-b border-neon-cyan/20 bg-transparent">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-neon-cyan drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]" />
              <span className="text-sm font-mono font-bold uppercase tracking-[0.2em] text-white drop-shadow-md">
                Most Played
              </span>
            </div>
            <div className="text-[10px] font-mono text-neon-cyan/80 mt-1 uppercase tracking-wider pl-7 shadow-black drop-shadow-sm">
              Live on Steam
            </div>
          </div>
          
          {/* Games List */}
          <AnimatePresence>
            <div className="py-2">
              {games.slice(0, 8).map((game, index) => (
                <motion.a
                  key={game.appId}
                  href={game.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.05 }}
                  className="group flex items-center gap-3 px-4 py-1.5 hover:translate-x-1 transition-all duration-200"
                >
                  {/* Rank */}
                  <div className={`
                    w-5 h-5 flex items-center justify-center text-xs font-mono font-bold
                    ${index < 3 
                      ? 'text-neon-cyan drop-shadow-[0_0_6px_rgba(0,243,255,0.5)]' 
                      : 'text-white/60'
                    }
                  `}>
                    {index < 3 ? (
                      <Flame className="w-4 h-4 text-neon-cyan" />
                    ) : (
                      game.rank
                    )}
                  </div>
                  
                  {/* Game Name */}
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white/90 font-medium truncate max-w-[180px] group-hover:text-neon-cyan transition-colors drop-shadow-md">
                      {game.name}
                    </div>
                  </div>
                  
                  {/* Player Count */}
                  <div className="flex items-center gap-1 text-[10px] font-mono">
                    <Users className="w-3 h-3 text-white/50" />
                    <span className="text-neon-cyan/90 font-bold drop-shadow-sm">
                      {formatNumber(game.currentPlayers)}
                    </span>
                  </div>
                </motion.a>
              ))}
            </div>
          </AnimatePresence>
          
          {/* View All Link */}
          <Link
            href="/most-played"
            className="flex items-center justify-start gap-2 px-4 py-2 mt-1
                       text-[10px] font-mono uppercase tracking-wider text-white/60 
                       hover:text-neon-cyan transition-colors duration-300 group ml-1"
          >
            <span>View All</span>
            <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
