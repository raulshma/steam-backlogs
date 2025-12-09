"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { 
  Users, 
  ExternalLink, 
  Activity,
  Search,
  ArrowUpDown,
  Trophy,
  LayoutGrid,
  List
} from "lucide-react";
import type { MostPlayedGame } from "@/lib/steam-client"; // Importing type only
import { motion, AnimatePresence } from "framer-motion";

type SortOption = "rank" | "players" | "name" | "peak";

interface MostPlayedGridProps {
  initialGames: MostPlayedGame[];
}

export function MostPlayedGrid({ initialGames }: MostPlayedGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("players");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  
  // Memoize filtered and sorted games
  const processedGames = useMemo(() => {
    let result = [...initialGames];
    
    // Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(game => 
        game.name.toLowerCase().includes(query)
      );
    }
    
    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "rank":
          return a.rank - b.rank;
        case "players":
          return b.currentPlayers - a.currentPlayers;
        case "peak":
          return b.peakPlayers - a.peakPlayers;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return result;
  }, [initialGames, searchQuery, sortBy]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-xl">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 
                       text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-neon-cyan/50
                       transition-colors"
          />
        </div>

        {/* View & Sort */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-lg p-1">
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded transition-colors ${viewMode === "list" ? "bg-white/10 text-neon-cyan" : "text-white/40 hover:text-white"}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded transition-colors ${viewMode === "grid" ? "bg-white/10 text-neon-cyan" : "text-white/40 hover:text-white"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <div className="relative group">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none bg-black/40 border border-white/10 rounded-lg pl-10 pr-8 py-2 
                         text-sm text-white focus:outline-none focus:border-neon-cyan/50 cursor-pointer
                         transition-colors hover:bg-white/5"
            >
              <option value="rank">Rank</option>
              <option value="players">Current Players</option>
              <option value="peak">Peak Players</option>
              <option value="name">Name</option>
            </select>
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-white/40 text-xs font-mono uppercase tracking-wider">
        Showing {processedGames.length} games
      </div>

      {/* Games List/Grid */}
      <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-2"}>
        <AnimatePresence mode="popLayout">
          {processedGames.map((game) => (
            <motion.a
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={game.appId}
              href={game.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                group relative block bg-black/40 backdrop-blur-xl border border-white/5 rounded-lg overflow-hidden
                hover:border-neon-cyan/50 hover:bg-black/60 transition-all duration-300
                ${viewMode === "list" ? "flex items-center gap-4 p-3" : "flex flex-col"}
              `}
            >
              {/* Rank Badge */}
              <div className={`
                absolute top-2 left-2 z-20 flex items-center justify-center w-8 h-8 rounded-lg font-mono font-bold text-sm
                ${game.rank <= 3 ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20" : "bg-black/60 text-white/50 border border-white/10"}
              `}>
                {game.rank <= 3 ? <Trophy className="w-4 h-4" /> : game.rank}
              </div>

              {/* Game Image */}
              <div className={`
                relative overflow-hidden bg-black/50
                ${viewMode === "list" ? "w-32 h-14 shrink-0 rounded" : "w-full aspect-video"}
              `}>
                <Image
                  src={game.headerImage}
                  alt={game.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  sizes={viewMode === "list" ? "128px" : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
                  unoptimized
                />
                
                {/* Overlay gradient for grid view */}
                {viewMode === "grid" && (
                  <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />
                )}
              </div>

              {/* Content */}
              <div className={`
                flex-1 min-w-0
                ${viewMode === "grid" ? "p-4 pt-2" : ""}
              `}>
                <h3 className="font-display font-medium text-white group-hover:text-neon-cyan 
                               transition-colors truncate">
                  {game.name}
                </h3>
                
                <div className="flex items-center gap-4 mt-1 text-xs font-mono text-white/40">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-white/30" />
                    <span className="text-white/80 font-bold">
                      {formatNumber(game.currentPlayers)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-white/30" />
                    <span className="text-white/60">
                      {formatNumber(game.peakPlayers)}
                    </span>
                    <span className="hidden sm:inline opacity-50">peak</span>
                  </div>
                </div>
              </div>

              {/* External Link (List View Only) */}
              {viewMode === "list" && (
                <ExternalLink className="w-4 h-4 text-white/20 group-hover:text-neon-cyan transition-colors mr-2" />
              )}
            </motion.a>
          ))}
        </AnimatePresence>
        
        {processedGames.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <div className="text-white/30 font-mono text-sm">No games found matching &#34;{searchQuery}&#34;</div>
          </div>
        )}
      </div>
    </div>
  );
}
