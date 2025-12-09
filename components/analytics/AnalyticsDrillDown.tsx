"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, DollarSign, Trophy, Gamepad2, ArrowUpDown } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type DrillDownType = "games" | "value" | "achievements" | "genre";

export interface DrillDownGame {
  appid: number;
  name: string;
  playtime?: number; // hours
  priceCents?: number;
  priceFormatted?: string;
  costPerHour?: number;
  completionPercent?: number;
  unlockedAchievements?: number;
  totalAchievements?: number;
}

interface AnalyticsDrillDownProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  games: DrillDownGame[];
  type: DrillDownType;
  currency?: string;
  sortKey?: string;
  sortDirection?: "asc" | "desc";
}

// Format currency with locale
export function formatCurrency(cents: number, currency: string = "USD"): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency,
    }).format(cents / 100);
  } catch {
    // Fallback if currency code is invalid
    return `$${(cents / 100).toFixed(2)}`;
  }
}

export function AnalyticsDrillDown({
  isOpen,
  onClose,
  title,
  subtitle,
  games,
  type,
  currency = "USD",
  sortKey: initialSortKey,
  sortDirection: initialSortDirection = "desc",
}: AnalyticsDrillDownProps) {
  const [sortKey, setSortKey] = React.useState(initialSortKey || "name");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">(initialSortDirection);

  // Sort games
  const sortedGames = React.useMemo(() => {
    return [...games].sort((a, b) => {
      let aVal: number | string = 0;
      let bVal: number | string = 0;

      switch (sortKey) {
        case "name":
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case "playtime":
          aVal = a.playtime ?? 0;
          bVal = b.playtime ?? 0;
          break;
        case "price":
          aVal = a.priceCents ?? 0;
          bVal = b.priceCents ?? 0;
          break;
        case "costPerHour":
          aVal = a.costPerHour ?? Infinity;
          bVal = b.costPerHour ?? Infinity;
          break;
        case "completion":
          aVal = a.completionPercent ?? 0;
          bVal = b.completionPercent ?? 0;
          break;
        default:
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
      }

      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }

      return sortDirection === "asc" 
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
  }, [games, sortKey, sortDirection]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("desc");
    }
  };

  // Get column headers based on type
  const columns = React.useMemo(() => {
    switch (type) {
      case "value":
        return [
          { key: "name", label: "Game", width: "flex-1" },
          { key: "playtime", label: "Playtime", width: "w-24" },
          { key: "price", label: "Price", width: "w-28" },
          { key: "costPerHour", label: "$/Hour", width: "w-24" },
        ];
      case "achievements":
        return [
          { key: "name", label: "Game", width: "flex-1" },
          { key: "completion", label: "Completion", width: "w-28" },
        ];
      case "genre":
        return [
          { key: "name", label: "Game", width: "flex-1" },
          { key: "playtime", label: "Playtime", width: "w-24" },
        ];
      default:
        return [
          { key: "name", label: "Game", width: "flex-1" },
          { key: "playtime", label: "Playtime", width: "w-24" },
        ];
    }
  }, [type]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={handleBackdropClick}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl max-h-[80vh] bg-panel-bg/95 border border-white/10 backdrop-blur-xl overflow-hidden"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-white/10 bg-black/60 backdrop-blur-md">
              <div>
                <h3 className="text-lg font-display font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  {type === "value" && <DollarSign className="w-5 h-5 text-neon-cyan" />}
                  {type === "achievements" && <Trophy className="w-5 h-5 text-yellow-400" />}
                  {type === "genre" && <Gamepad2 className="w-5 h-5 text-neon-magenta" />}
                  {type === "games" && <Gamepad2 className="w-5 h-5 text-neon-cyan" />}
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-white/50 font-mono mt-1">{subtitle}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Column Headers */}
            <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 bg-black/40">
              {columns.map((col) => (
                <button
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className={cn(
                    "flex items-center gap-1 text-xs font-mono uppercase tracking-wider transition-colors",
                    col.width,
                    sortKey === col.key ? "text-neon-cyan" : "text-white/40 hover:text-white/70"
                  )}
                >
                  {col.label}
                  {sortKey === col.key && (
                    <ArrowUpDown className="w-3 h-3" />
                  )}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[calc(80vh-120px)] scrollbar-thin scrollbar-track-white/5 scrollbar-thumb-white/20">
              {sortedGames.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-white/40 text-sm font-mono">
                  No games found
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {sortedGames.map((game, index) => (
                    <motion.div
                      key={game.appid}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.02 }}
                      className="flex items-center gap-2 px-4 py-3 hover:bg-white/5 transition-colors group"
                    >
                      {/* Game cover thumbnail */}
                      <div className="w-16 h-8 bg-white/5 overflow-hidden shrink-0 relative">
                        <Image
                          src={`https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`}
                          alt={game.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>

                      {/* Game name */}
                      <span className="flex-1 text-sm text-white/80 group-hover:text-white truncate">
                        {game.name}
                      </span>

                      {/* Playtime */}
                      {(type === "games" || type === "value" || type === "genre") && (
                        <div className="w-24 flex items-center gap-1 text-xs font-mono text-white/50">
                          <Clock className="w-3 h-3" />
                          {(game.playtime ?? 0).toLocaleString()}h
                        </div>
                      )}

                      {/* Price (value type) */}
                      {type === "value" && (
                        <>
                          <div className="w-28 text-xs font-mono text-white/50 text-right">
                            {game.priceFormatted || (game.priceCents !== undefined ? formatCurrency(game.priceCents, currency) : "-")}
                          </div>
                          <div className="w-24 text-xs font-bold text-neon-cyan text-right">
                            {game.costPerHour !== undefined
                              ? `${formatCurrency(game.costPerHour * 100, currency)}/h`
                              : "-"}
                          </div>
                        </>
                      )}

                      {/* Achievements */}
                      {type === "achievements" && (
                        <div className="w-28 flex items-center gap-2">
                          <div className="flex-1 bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-neon-cyan"
                              style={{ width: `${game.completionPercent ?? 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-neon-cyan">
                            {game.completionPercent ?? 0}%
                          </span>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 px-4 py-2 border-t border-white/10 bg-black/60 backdrop-blur-md">
              <p className="text-xs text-white/30 font-mono">
                {sortedGames.length} game{sortedGames.length !== 1 ? "s" : ""}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
