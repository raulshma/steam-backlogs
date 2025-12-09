"use client";

import * as React from "react";
import { Award, RefreshCw, Star, Target } from "lucide-react";
import { AnalyticsSection, MiniStat, COLORS } from "./shared";
import { type DrillDownGame } from "./AnalyticsDrillDown";

interface AchievementData {
  appid: number;
  gameName: string;
  totalAchievements: number;
  unlockedAchievements: number;
  completionPercent: number;
}

interface AchievementStats {
  gamesAnalyzed: number;
  totalAchievements: number;
  unlockedAchievements: number;
  overallPercent: number;
  perfectGames: AchievementData[];
  nearCompletion: AchievementData[];
  allGames?: AchievementData[];
}

interface AnalyticsAchievementsProps {
  achievementStats: AchievementStats | null;
  loading: boolean;
  onDrillDown?: (title: string, games: DrillDownGame[], sortKey?: string, sortDirection?: "asc" | "desc") => void;
}

export function AnalyticsAchievements({
  achievementStats,
  loading,
  onDrillDown,
}: AnalyticsAchievementsProps) {
  
  const handleDrillDown = (type: "all" | "perfect" | "near") => {
    if (!onDrillDown || !achievementStats) return;

    let games: DrillDownGame[];
    let title: string;
    let sortKey: string;
    let sortDirection: "asc" | "desc" = "desc";

    switch (type) {
      case "perfect":
        games = achievementStats.perfectGames.map((g) => ({
          appid: g.appid,
          name: g.gameName,
          completionPercent: g.completionPercent,
          unlockedAchievements: g.unlockedAchievements,
          totalAchievements: g.totalAchievements,
        }));
        title = "Perfect Games (100% Completion)";
        sortKey = "name";
        sortDirection = "asc";
        break;
      case "near":
        games = achievementStats.nearCompletion.map((g) => ({
          appid: g.appid,
          name: g.gameName,
          completionPercent: g.completionPercent,
          unlockedAchievements: g.unlockedAchievements,
          totalAchievements: g.totalAchievements,
        }));
        title = "Almost There (80%+ Completion)";
        sortKey = "completion";
        break;
      default:
        games = (achievementStats.allGames || [
          ...achievementStats.perfectGames,
          ...achievementStats.nearCompletion,
        ]).map((g) => ({
          appid: g.appid,
          name: g.gameName,
          completionPercent: g.completionPercent,
          unlockedAchievements: g.unlockedAchievements,
          totalAchievements: g.totalAchievements,
        }));
        title = "All Analyzed Games";
        sortKey = "completion";
    }

    onDrillDown(title, games, sortKey, sortDirection);
  };

  return (
    <div className="space-y-6">
      <AnalyticsSection
        title="Achievement Analytics"
        icon={<Award className="w-4 h-4" />}
        defaultExpanded={true}
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3 text-white/60">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span className="font-mono text-sm">Loading achievement data...</span>
            </div>
          </div>
        ) : achievementStats ? (
          <div className="space-y-6">
            {/* Achievement Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <MiniStat
                label="Overall Completion"
                value={`${achievementStats.overallPercent}%`}
                subValue={`${achievementStats.unlockedAchievements.toLocaleString()} / ${achievementStats.totalAchievements.toLocaleString()}`}
                accent="cyan"
                onClick={() => handleDrillDown("all")}
              />
              <MiniStat
                label="Perfect Games"
                value={achievementStats.perfectGames.length}
                subValue="100% completion"
                accent="magenta"
                onClick={() => handleDrillDown("perfect")}
              />
              <MiniStat
                label="Games Analyzed"
                value={achievementStats.gamesAnalyzed}
                accent="purple"
                onClick={() => handleDrillDown("all")}
              />
              <MiniStat
                label="Near Perfect"
                value={achievementStats.nearCompletion.length}
                subValue="80%+ complete"
                accent="cyan"
                onClick={() => handleDrillDown("near")}
              />
            </div>

            {/* Overall Completion Gauge */}
            <div className="p-4 bg-black/40 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-mono uppercase tracking-wider text-white/50">Achievement Progress</p>
                <span className="text-2xl font-display font-black text-neon-cyan">
                  {achievementStats.overallPercent}%
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full transition-all duration-500"
                  style={{ 
                    width: `${achievementStats.overallPercent}%`,
                    background: `linear-gradient(90deg, ${COLORS.cyan} 0%, ${COLORS.magenta} 100%)`,
                  }}
                />
              </div>
            </div>

            {/* Perfect Games List */}
            {achievementStats.perfectGames.length > 0 && (
              <div className="p-4 bg-black/40 border border-yellow-500/20">
                <button 
                  onClick={() => handleDrillDown("perfect")}
                  className="flex items-center gap-2 text-yellow-400 mb-4 hover:text-white transition-colors w-full text-left"
                >
                  <Star className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-wider">Perfect Games (100%)</span>
                </button>
                <div className="flex flex-wrap gap-2">
                  {achievementStats.perfectGames.slice(0, 8).map((game) => (
                    <span
                      key={game.appid}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border border-yellow-500/40 text-yellow-400 bg-yellow-500/10"
                    >
                      {game.gameName.substring(0, 25)}{game.gameName.length > 25 ? "..." : ""}
                    </span>
                  ))}
                  {achievementStats.perfectGames.length > 8 && (
                    <span className="text-xs text-white/40 font-mono self-center">
                      +{achievementStats.perfectGames.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Near Completion List */}
            {achievementStats.nearCompletion.length > 0 && (
              <div className="p-4 bg-black/40 border border-neon-cyan/20">
                <button
                  onClick={() => handleDrillDown("near")}
                  className="flex items-center gap-2 text-neon-cyan mb-4 hover:text-white transition-colors w-full text-left"
                >
                  <Target className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-wider">Almost There (80%+)</span>
                </button>
                <div className="space-y-3">
                  {achievementStats.nearCompletion.map((game) => (
                    <div key={game.appid} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white/80 truncate max-w-[250px]">{game.gameName}</span>
                        <span className="text-sm font-bold text-neon-cyan">{game.completionPercent}%</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full bg-neon-cyan transition-all duration-300"
                          style={{ width: `${game.completionPercent}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-white/40 font-mono">
                        {game.unlockedAchievements} / {game.totalAchievements} achievements
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center py-12 text-white/40 text-sm font-mono">
            No achievement data available
          </div>
        )}
      </AnalyticsSection>
    </div>
  );
}
