"use client";

import * as React from "react";
import { DollarSign, TrendingDown, RefreshCw, Sparkles } from "lucide-react";
import { AnalyticsSection, MiniStat } from "./shared";
import { formatCurrency, type DrillDownGame } from "./AnalyticsDrillDown";

export interface ValueStats {
  totalValue: number;
  currency: string;
  freeCount: number;
  paidCount: number;
  analyzed: number;
  avgCostPerHour: number;
  bestValue: {
    appid: number;
    name: string;
    playtime: number;
    price: {
      priceCents: number;
      currency: string;
      formatted: string;
      isFree: boolean;
    };
    costPerHour: number;
  }[];
  shameList: {
    appid: number;
    name: string;
    playtime: number;
    price: {
      priceCents: number;
      currency: string;
      formatted: string;
      isFree: boolean;
    };
  }[];
  // All games with price data for drill-down
  allGamesWithPrices?: {
    appid: number;
    name: string;
    playtime: number;
    price: {
      priceCents: number;
      currency: string;
      formatted: string;
      isFree: boolean;
    };
    costPerHour?: number;
  }[];
}

interface AnalyticsValueProps {
  valueStats: ValueStats | null;
  loading: boolean;
  onDrillDown?: (title: string, games: DrillDownGame[], sortKey?: string, sortDirection?: "asc" | "desc", currency?: string) => void;
}

export function AnalyticsValue({ valueStats, loading, onDrillDown }: AnalyticsValueProps) {
  
  const handleDrillDown = (type: "libraryValue" | "costPerHour" | "freeGames" | "bestValue" | "shameList") => {
    if (!onDrillDown || !valueStats) return;

    const currency = valueStats.currency;
    let games: DrillDownGame[];
    let title: string;
    let sortKey: string;
    let sortDirection: "asc" | "desc" = "desc";

    switch (type) {
      case "libraryValue":
        games = (valueStats.allGamesWithPrices || [])
          .filter((g) => !g.price.isFree)
          .map((g) => ({
            appid: g.appid,
            name: g.name,
            playtime: g.playtime,
            priceCents: g.price.priceCents,
            priceFormatted: g.price.formatted,
            costPerHour: g.costPerHour,
          }));
        title = "Library Value - Paid Games";
        sortKey = "price";
        break;
      case "costPerHour":
        games = (valueStats.allGamesWithPrices || [])
          .filter((g) => !g.price.isFree && g.playtime > 0 && g.costPerHour !== undefined)
          .map((g) => ({
            appid: g.appid,
            name: g.name,
            playtime: g.playtime,
            priceCents: g.price.priceCents,
            priceFormatted: g.price.formatted,
            costPerHour: g.costPerHour,
          }));
        title = "Cost Per Hour Analysis";
        sortKey = "costPerHour";
        sortDirection = "asc";
        break;
      case "freeGames":
        games = (valueStats.allGamesWithPrices || [])
          .filter((g) => g.price.isFree)
          .map((g) => ({
            appid: g.appid,
            name: g.name,
            playtime: g.playtime,
            priceCents: 0,
            priceFormatted: "Free",
          }));
        title = "Free Games";
        sortKey = "name";
        sortDirection = "asc";
        break;
      case "bestValue":
        games = valueStats.bestValue.map((g) => ({
          appid: g.appid,
          name: g.name,
          playtime: g.playtime,
          priceCents: g.price.priceCents,
          priceFormatted: g.price.formatted,
          costPerHour: g.costPerHour,
        }));
        title = "Best Value Games";
        sortKey = "costPerHour";
        sortDirection = "asc";
        break;
      case "shameList":
        games = valueStats.shameList.map((g) => ({
          appid: g.appid,
          name: g.name,
          playtime: g.playtime,
          priceCents: g.price.priceCents,
          priceFormatted: g.price.formatted,
        }));
        title = "The Shame List";
        sortKey = "price";
        break;
    }

    onDrillDown(title, games, sortKey, sortDirection, currency);
  };

  // Format value with proper currency
  const formatValue = (cents: number) => {
    return formatCurrency(cents * 100, valueStats?.currency || "USD");
  };

  const formatCostPerHour = (value: number) => {
    return formatCurrency(value * 100, valueStats?.currency || "USD") + "/h";
  };

  return (
    <div className="space-y-6">
      <AnalyticsSection
        title="Value Analytics"
        icon={<DollarSign className="w-4 h-4" />}
        defaultExpanded={true}
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3 text-white/60">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span className="font-mono text-sm">Loading price data...</span>
            </div>
          </div>
        ) : valueStats ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <MiniStat
                label="Library Value"
                value={formatValue(valueStats.totalValue)}
                subValue={`${valueStats.paidCount} paid games`}
                accent="cyan"
                onClick={() => handleDrillDown("libraryValue")}
              />
              <MiniStat
                label="Avg Cost/Hour"
                value={formatCostPerHour(valueStats.avgCostPerHour)}
                subValue="For paid games"
                accent="magenta"
                onClick={() => handleDrillDown("costPerHour")}
              />
              <MiniStat
                label="Free Games"
                value={valueStats.freeCount}
                accent="purple"
                onClick={() => handleDrillDown("freeGames")}
              />
              <MiniStat
                label="Analyzed"
                value={valueStats.analyzed}
                subValue="Top games"
                accent="cyan"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Best Value list */}
              <div className="bg-black/40 border border-white/10 p-4 clip-slant-right">
                <button 
                  onClick={() => handleDrillDown("bestValue")}
                  className="flex items-center gap-2 mb-4 text-neon-cyan hover:text-white transition-colors w-full text-left"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-wider">Best Value (Lowest $/h)</span>
                </button>
                <div className="space-y-2">
                  {valueStats.bestValue.map((game, i) => (
                    <div key={game.appid} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-white/40 w-4">{i + 1}</span>
                        <span className="text-sm text-white/80 truncate max-w-[150px]">{game.name}</span>
                      </div>
                      <div className="flex items-center gap-4 text-right">
                        <span className="text-xs font-mono text-white/50">{game.playtime}h</span>
                        <span className="text-sm font-bold text-neon-cyan">{formatCostPerHour(game.costPerHour)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shame list */}
              <div className="bg-black/40 border border-white/10 p-4 clip-slant-right">
                <button
                  onClick={() => handleDrillDown("shameList")}
                  className="flex items-center gap-2 mb-4 text-red-400 hover:text-white transition-colors w-full text-left"
                >
                  <TrendingDown className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-wider">The Shame List (Unplayed + Expensive)</span>
                </button>
                <div className="space-y-2">
                  {valueStats.shameList.map((game, i) => (
                    <div key={game.appid} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-white/40 w-4">{i + 1}</span>
                        <span className="text-sm text-white/80 truncate max-w-[150px]">{game.name}</span>
                      </div>
                      <div className="flex items-center gap-4 text-right">
                        <span className="text-xs font-mono text-white/50">{game.playtime}h</span>
                        <span className="text-sm font-bold text-red-400">{game.price.formatted}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12 text-white/40 text-sm font-mono">
            No price data available yet
          </div>
        )}
      </AnalyticsSection>
    </div>
  );
}
