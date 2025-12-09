"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  PieChart as PieChartIcon,
  DollarSign,
  Award,
  CreditCard,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { type OwnedGame } from "@/lib/steam-client";
import { getGameGenres, getGamePricesNumeric, getAchievementStats, type GameGenreData, type GamePriceData, type AchievementData } from "@/app/actions";
import { AnalyticsOverview } from "./analytics/AnalyticsOverview";
import { AnalyticsGenres } from "./analytics/AnalyticsGenres";
import { AnalyticsValue } from "./analytics/AnalyticsValue";
import { AnalyticsAchievements } from "./analytics/AnalyticsAchievements";
import { GamingCard } from "./GamingCard";
import { toHours, COLORS } from "./analytics/shared";
import { AnalyticsDrillDown, type DrillDownGame, type DrillDownType } from "./analytics/AnalyticsDrillDown";

type TabId = "overview" | "genres" | "value" | "achievements";

interface ProfileAnalyticsProps {
  games: OwnedGame[];
  accountCreated?: number;
  currentTime: number; // Unix timestamp
  lastRefreshed?: Date;
  steamId?: string;
  apiKey?: string;
}

interface GenreStats {
  name: string;
  count: number;
  playtime: number;
}

// Diversity scoring based on Shannon entropy
function calculateDiversityScore(genres: GenreStats[], totalPlaytime: number) {
  if (genres.length === 0 || totalPlaytime === 0) return { score: 0, label: "Unknown", description: "Not enough data" };

  // Calculate probabilities
  const probabilities = genres.map(g => g.playtime / totalPlaytime);
  
  // Calculate entropy
  const entropy = -probabilities.reduce((acc, p) => {
    if (p === 0) return acc;
    return acc + p * Math.log2(p);
  }, 0);

  // Normalize entropy (0 to 1 scale)
  // Max entropy is log2(number of genres)
  const maxEntropy = Math.log2(genres.length);
  const normalizedEntropy = maxEntropy > 0 ? entropy / maxEntropy : 0;
  
  // Scale to 0-100
  const score = Math.round(normalizedEntropy * 100);

  let label = "";
  let description = "";

  if (score >= 80) {
    label = "Explorer";
    description = "You play a vast array of genres evenly. A true gaming connoisseur.";
  } else if (score >= 60) {
    label = "Versatile";
    description = "You enjoy many genres but have clear preferences.";
  } else if (score >= 40) {
    label = "Balanced";
    description = "You have a solid mix of favorites with some variety.";
  } else if (score >= 20) {
    label = "Focused";
    description = "You know what you like and stick to it mostly.";
  } else {
    label = "Specialist";
    description = "You are dedicated to a specific type of game.";
  }

  return { score, label, description };
}

export function ProfileAnalytics({ games, accountCreated, currentTime, lastRefreshed, steamId, apiKey }: ProfileAnalyticsProps) {
  const [activeTab, setActiveTab] = React.useState<TabId>("overview");
  const [showCard, setShowCard] = React.useState(false);
  
  // Drill-down modal state
  const [drillDownData, setDrillDownData] = React.useState<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    games: DrillDownGame[];
    type: DrillDownType;
    currency?: string;
    sortKey?: string;
    sortDirection?: "asc" | "desc";
  } | null>(null);

  const handleDrillDown = (
    title: string,
    drillDownGames: DrillDownGame[],
    sortKey?: string,
    sortDirection?: "asc" | "desc",
    currency?: string,
    type?: DrillDownType
  ) => {
    // Determine type based on what data is present
    let drillType: DrillDownType = type || "games";
    if (drillDownGames.some((g) => g.costPerHour !== undefined || g.priceCents !== undefined)) {
      drillType = "value";
    } else if (drillDownGames.some((g) => g.completionPercent !== undefined)) {
      drillType = "achievements";
    }

    setDrillDownData({
      isOpen: true,
      title,
      games: drillDownGames,
      type: drillType,
      currency: currency || "USD",
      sortKey,
      sortDirection,
    });
  };

  const closeDrillDown = () => {
    setDrillDownData(null);
  };

  // Calculate all analytics data
  const analytics = React.useMemo(() => {
    const now = currentTime;
    // Backlog Analysis
    const playedGames = games.filter((g) => (g.playtime_forever ?? 0) > 0);
    const unplayedGames = games.filter((g) => (g.playtime_forever ?? 0) === 0);
    const backlogPercentage = Math.round(
      (unplayedGames.length / games.length) * 100
    );

    // Playtime Analysis
    const totalPlaytimeMinutes = games.reduce(
      (acc, game) => acc + (game.playtime_forever ?? 0),
      0
    );
    const totalHours = toHours(totalPlaytimeMinutes);
    const avgPlaytime =
      playedGames.length > 0 ? totalHours / playedGames.length : 0;

    // Dormant Games (not played in last year) - only count if played before
    const oneYearAgo = now - 31536000;
    const dormantGames = playedGames.filter(
      (g) => g.rtime_last_played && g.rtime_last_played < oneYearAgo
    ).length;

    return {
      totalGames: games.length,
      played: playedGames.length,
      unplayed: unplayedGames.length,
      backlogPercentage,
      completionRate: 100 - backlogPercentage,
      totalHours,
      avgHours: Math.round(avgPlaytime * 10) / 10,
      dormantGames,
    };
  }, [games, currentTime]);

  // Genre Analytics State
  const [genreData, setGenreData] = React.useState<Record<number, GameGenreData>>({});
  const [genreLoading, setGenreLoading] = React.useState(false);
  const [genreFetched, setGenreFetched] = React.useState(false);

  // Fetch genres for top 50 most played games
  React.useEffect(() => {
    if (genreFetched || genreLoading) return;
    
    const fetchGenres = async () => {
      setGenreLoading(true);
      try {
        const topGames = [...games]
          .sort((a, b) => (b.playtime_forever ?? 0) - (a.playtime_forever ?? 0))
          .slice(0, 50)
          .map((g) => g.appid);
        
        const data = await getGameGenres(topGames);
        setGenreData(data);
      } catch (error) {
        console.error("Failed to fetch genre data:", error);
      } finally {
        setGenreLoading(false);
        setGenreFetched(true);
      }
    };

    fetchGenres();
  }, [games, genreFetched, genreLoading]);

  // Calculate genre statistics
  const genreStats = React.useMemo(() => {
    const stats: Record<string, { count: number; playtime: number }> = {};
    const processedGames = new Set<number>();

    // Process games we have genre data for
    for (const game of games) {
      if (genreData[game.appid]) {
        const genres = genreData[game.appid].genres;
        const playtime = toHours(game.playtime_forever);
        processedGames.add(game.appid);

        for (const genre of genres) {
          if (!stats[genre]) {
            stats[genre] = { count: 0, playtime: 0 };
          }
          stats[genre].count++;
          stats[genre].playtime += playtime;
        }
      }
    }

    return Object.entries(stats)
      .map(([name, data]) => ({
        name,
        count: data.count,
        playtime: Math.round(data.playtime),
      }))
      .filter((g) => g.playtime > 0); // Only show genres with playtime
  }, [games, genreData]);

  // Genre Diversity Score
  const genreDiversity = React.useMemo(() => {
    const totalPlaytime = genreStats.reduce((acc, curr) => acc + curr.playtime, 0);
    return calculateDiversityScore(genreStats, totalPlaytime);
  }, [genreStats]);

  // Price Analytics State
  const [priceData, setPriceData] = React.useState<Record<number, GamePriceData>>({});
  const [priceLoading, setPriceLoading] = React.useState(false);
  const [priceFetched, setPriceFetched] = React.useState(false);

  // Fetch prices for top 50 most played games
  React.useEffect(() => {
    if (priceFetched || priceLoading) return;
    
    const fetchPrices = async () => {
      setPriceLoading(true);
      try {
        const topGames = [...games]
          .sort((a, b) => (b.playtime_forever ?? 0) - (a.playtime_forever ?? 0))
          .slice(0, 50)
          .map((g) => g.appid);
        
        const data = await getGamePricesNumeric(topGames);
        setPriceData(data);
      } catch (error) {
        console.error("Failed to fetch price data:", error);
      } finally {
        setPriceLoading(false);
        setPriceFetched(true);
      }
    };

    fetchPrices();
  }, [games, priceFetched, priceLoading]);

  // Calculate value analytics
  const valueStats = React.useMemo(() => {
    const gamesWithPrices = games
      .filter((g) => priceData[g.appid])
      .map((g) => ({
        appid: g.appid,
        name: g.name || "Unknown",
        playtime: toHours(g.playtime_forever ?? 0),
        price: priceData[g.appid],
      }));

    if (gamesWithPrices.length === 0) {
      return null;
    }

    let totalValueCents = 0;
    let freeCount = 0;
    let paidCount = 0;
    const currency = gamesWithPrices[0]?.price?.currency || "USD";

    for (const game of gamesWithPrices) {
      if (game.price.isFree) {
        freeCount++;
      } else {
        paidCount++;
        totalValueCents += game.price.priceCents;
      }
    }

    const gamesWithCostPerHour = gamesWithPrices
      .filter((g) => !g.price.isFree && g.playtime > 0)
      .map((g) => ({
        ...g,
        costPerHour: (g.price.priceCents / 100) / g.playtime,
      }));

    const bestValue = [...gamesWithCostPerHour]
      .sort((a, b) => a.costPerHour - b.costPerHour)
      .slice(0, 5);

    const shameList = gamesWithPrices
      .filter((g) => !g.price.isFree && g.playtime < 2 && g.price.priceCents > 1000)
      .sort((a, b) => b.price.priceCents - a.price.priceCents)
      .slice(0, 5);

    const totalCostPerHour = gamesWithCostPerHour.reduce((acc, g) => acc + g.costPerHour, 0);
    const avgCostPerHour = gamesWithCostPerHour.length > 0 
      ? totalCostPerHour / gamesWithCostPerHour.length 
      : 0;

    // Build allGamesWithPrices for drill-down
    const allGamesWithPrices = gamesWithPrices.map((g) => {
      const costPerHour = !g.price.isFree && g.playtime > 0 
        ? (g.price.priceCents / 100) / g.playtime 
        : undefined;
      return { ...g, costPerHour };
    });

    return {
      totalValue: totalValueCents / 100,
      currency,
      freeCount,
      paidCount,
      analyzed: gamesWithPrices.length,
      avgCostPerHour,
      bestValue,
      shameList,
      allGamesWithPrices,
    };
  }, [games, priceData]);

  // Achievement Analytics State
  const [achievementData, setAchievementData] = React.useState<Record<number, AchievementData>>({});
  const [achievementLoading, setAchievementLoading] = React.useState(false);
  const [achievementFetched, setAchievementFetched] = React.useState(false);

  // Fetch achievements for top 30 played games with achievement support
  React.useEffect(() => {
    if (achievementFetched || achievementLoading || !steamId || !apiKey) return;
    
    // Only fetch if we are actually looking at achievements or just generally pre-fetching
    // Let's delay fetch until tab is clicked or just keep current behavior?
    // Current behavior (prefetching) is better for UX.
    
    const fetchAchievements = async () => {
      setAchievementLoading(true);
      try {
        const topGames = [...games]
          .filter((g) => (g.playtime_forever ?? 0) > 0 && g.has_community_visible_stats)
          .sort((a, b) => (b.playtime_forever ?? 0) - (a.playtime_forever ?? 0))
          .slice(0, 30)
          .map((g) => g.appid);
        
        if (topGames.length > 0) {
          const data = await getAchievementStats({ steamId, appIds: topGames, apiKey });
          setAchievementData(data);
        }
      } catch (error) {
        console.error("Failed to fetch achievement data:", error);
      } finally {
        setAchievementLoading(false);
        setAchievementFetched(true);
      }
    };

    fetchAchievements();
  }, [games, steamId, apiKey, achievementFetched, achievementLoading]);

  // Calculate achievement statistics
  const achievementStats = React.useMemo(() => {
    const achievementList = Object.values(achievementData);
    if (achievementList.length === 0) return null;

    const totalAchievements = achievementList.reduce((acc, g) => acc + g.totalAchievements, 0);
    const unlockedAchievements = achievementList.reduce((acc, g) => acc + g.unlockedAchievements, 0);
    const overallPercent = totalAchievements > 0 
      ? Math.round((unlockedAchievements / totalAchievements) * 100) 
      : 0;

    const perfectGames = achievementList.filter((g) => g.completionPercent === 100);

    const nearCompletion = achievementList
      .filter((g) => g.completionPercent >= 80 && g.completionPercent < 100)
      .sort((a, b) => b.completionPercent - a.completionPercent)
      .slice(0, 5);

    return {
      gamesAnalyzed: achievementList.length,
      totalAchievements,
      unlockedAchievements,
      overallPercent,
      perfectGames,
      nearCompletion,
      allGames: achievementList,
    };
  }, [achievementData]);

  const backlogData = [
    { name: "Played", value: analytics.played, color: COLORS.cyan },
    { name: "Unplayed", value: analytics.unplayed, color: COLORS.magenta },
  ];

  // Helper for Top Games for Gaming Card
  const topPlayedGames = React.useMemo(() => {
    return [...games]
      .sort((a, b) => (b.playtime_forever ?? 0) - (a.playtime_forever ?? 0))
      .slice(0, 3)
      .map(g => ({
        name: g.name || "Unknown",
        appid: g.appid,
        playtime: toHours(g.playtime_forever)
      }));
  }, [games]);

  const favoriteGenre = React.useMemo(() => {
    if (genreStats.length === 0) return "Unknown";
    return genreStats.sort((a, b) => b.playtime - a.playtime)[0].name;
  }, [genreStats]);

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "genres", label: "Genres & Taste", icon: PieChartIcon },
    { id: "value", label: "Value & Cost", icon: DollarSign },
  ];

  if (apiKey) {
    tabs.push({ id: "achievements", label: "Achievements", icon: Award });
  }

  const accountAgeYears = accountCreated
  ? Math.floor(
      (Date.now() / 1000 - accountCreated) / (60 * 60 * 24 * 365)
    )
  : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-display font-bold uppercase tracking-[0.15em] text-white flex items-center gap-3">
          Profile Analytics
          <span className="relative flex items-center justify-center px-2 py-0.5 rounded text-[10px] font-bold tracking-widest text-neon-cyan overflow-hidden bg-neon-cyan/10 border border-neon-cyan/20">
             <span className="relative z-10">BETA</span>
             <div className="absolute inset-0 bg-neon-cyan/20 animate-pulse" />
          </span>
        </h2>
        
        <div className="flex gap-2">
           <button
            onClick={() => setShowCard(true)}
            className="group relative px-4 py-2 overflow-hidden rounded bg-black/40 border border-white/10 hover:border-neon-cyan/50 transition-colors"
          >
            <div className="absolute inset-0 bg-neon-cyan/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <div className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
              <CreditCard className="w-4 h-4 text-neon-cyan group-hover:text-white transition-colors" />
              <span>Gaming Card</span>
            </div>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto pb-1 gap-2 border-b border-white/5 hide-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabId)}
            className={cn(
              "relative flex items-center gap-2 px-6 py-3 text-sm font-bold uppercase tracking-wider transition-all rounded-t-lg overflow-hidden",
              activeTab === tab.id
                ? "text-white"
                : "text-white/40 hover:text-white hover:bg-white/5"
            )}
          >
            {activeTab === tab.id && (
                <motion.div 
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white/5 border-b-2 border-neon-cyan"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
            )}
             <span className="relative z-10 flex items-center gap-2">
              <tab.icon className={cn("w-4 h-4", activeTab === tab.id && "text-neon-cyan")} />
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "overview" && (
              <AnalyticsOverview 
                analytics={{...analytics, completionRate: analytics.completionRate}}
                backlogData={backlogData}
                accountAgeYears={accountAgeYears}
                games={games}
                onDrillDown={handleDrillDown}
              />
            )}
            {activeTab === "genres" && (
              <AnalyticsGenres 
                genreStats={genreStats}
                loading={genreLoading}
                diversity={genreDiversity}
                games={games}
                genreData={genreData}
                onDrillDown={handleDrillDown}
              />
            )}
            {activeTab === "value" && (
              <AnalyticsValue 
                valueStats={valueStats}
                loading={priceLoading}
                onDrillDown={handleDrillDown}
              />
            )}
            {activeTab === "achievements" && (
              <AnalyticsAchievements 
                achievementStats={achievementStats}
                loading={achievementLoading}
                onDrillDown={handleDrillDown}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

       {/* Gaming Card Modal */}
       {showCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative"
          >
            <button
              onClick={() => setShowCard(false)}
              className="absolute -top-12 right-0 p-2 text-white/60 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            
            <GamingCard 
              username="(You)" // Ideally we'd have the persona name here
              steamId={steamId || "UNKNOWN"}
              gamerType={genreDiversity.label}
              totalHours={analytics.totalHours}
              totalGames={analytics.totalGames}
              accountAge={accountAgeYears}
              topGames={topPlayedGames}
              favoriteGenre={favoriteGenre}
            />
            
            <p className="mt-4 text-center text-xs text-white/40 font-mono">
              Take a screenshot to share!
            </p>
          </motion.div>
        </div>
      )}

      {/* Last Updated Footer */}
      <div className="flex justify-between items-center pt-6 border-t border-white/5">
        <div className="flex items-center gap-2">
          {activeTab === "value" && (
            <p className="text-xs text-white/30 italic">
              * Prices are estimated and may vary by region
            </p>
          )}
        </div>
        {lastRefreshed && (
          <p className="text-xs text-white/20 font-mono">
            Last updated: {lastRefreshed.toLocaleTimeString()}
          </p>
        )}
      </div>

      {/* Drill-Down Modal */}
      {drillDownData && (
        <AnalyticsDrillDown
          isOpen={drillDownData.isOpen}
          onClose={closeDrillDown}
          title={drillDownData.title}
          subtitle={drillDownData.subtitle}
          games={drillDownData.games}
          type={drillDownData.type}
          currency={drillDownData.currency}
          sortKey={drillDownData.sortKey}
          sortDirection={drillDownData.sortDirection}
        />
      )}
    </div>
  );
}
