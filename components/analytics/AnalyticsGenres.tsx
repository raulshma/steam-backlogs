"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { RefreshCw, PieChart, Info } from "lucide-react";
import { AnalyticsSection, CustomTooltip, COLORS, toHours } from "./shared";
import { type DrillDownGame } from "./AnalyticsDrillDown";

interface GenreStats {
  name: string;
  count: number;
  playtime: number;
}

interface OwnedGame {
  appid: number;
  name?: string;
  playtime_forever?: number;
}

interface GenreData {
  appid: number;
  name: string;
  genres: string[];
}

interface AnalyticsGenresProps {
  genreStats: GenreStats[];
  loading: boolean;
  diversity?: {
    score: number;
    label: string;
    description: string;
  };
  games?: OwnedGame[];
  genreData?: Record<number, GenreData>;
  onDrillDown?: (title: string, games: DrillDownGame[], sortKey?: string, sortDirection?: "asc" | "desc") => void;
}

export function AnalyticsGenres({
  genreStats,
  loading,
  diversity,
  games = [],
  genreData = {},
  onDrillDown,
}: AnalyticsGenresProps) {
  // Sort by playtime for the chart
  const data = React.useMemo(() => {
    return [...genreStats]
      .sort((a, b) => b.playtime - a.playtime)
      .slice(0, 10);
  }, [genreStats]);

  const totalPlaytime = React.useMemo(() => {
    return genreStats.reduce((acc, curr) => acc + curr.playtime, 0);
  }, [genreStats]);

  const handleGenreDrillDown = (genreName: string) => {
    if (!onDrillDown || games.length === 0) return;

    // Find games that have this genre
    const genreGames: DrillDownGame[] = games
      .filter((game) => {
        const gameGenres = genreData[game.appid]?.genres || [];
        return gameGenres.includes(genreName);
      })
      .map((game) => ({
        appid: game.appid,
        name: game.name || "Unknown",
        playtime: toHours(game.playtime_forever),
      }));

    onDrillDown(`${genreName} Games`, genreGames, "playtime", "desc");
  };

  return (
    <div className="space-y-6">
      <AnalyticsSection
        title="Genre Distribution"
        icon={<PieChart className="w-4 h-4" />}
        defaultExpanded={true}
      >
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3 text-white/60">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span className="font-mono text-sm">Loading genre data...</span>
            </div>
          </div>
        ) : genreStats.length > 0 ? (
          <div className="space-y-6">
            {/* Diversity Score */}
            {diversity && (
               <div className="p-4 bg-black/40 border border-white/10 clip-slant-right">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-white/50">Genre Diversity</span>
                    <Info className="w-3 h-3 text-white/30" />
                  </div>
                  <span className={
                    diversity.score >= 80 ? 'text-neon-cyan' :
                    diversity.score >= 60 ? 'text-neon-magenta' :
                    diversity.score >= 40 ? 'text-purple-400' :
                    diversity.score >= 20 ? 'text-yellow-400' :
                    'text-red-400'
                  }>
                    {diversity.label}
                  </span>
                </div>
                
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-3xl font-display font-black text-white">{diversity.score}</span>
                  <span className="text-xs font-mono text-white/40 mb-1.5">/ 100</span>
                </div>
                
                <div className="w-full bg-white/10 rounded-full h-2 mb-3">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${diversity.score}%`,
                      background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.magenta})` 
                    }}
                  />
                </div>
                
                <p className="text-xs text-white/60 italic">
                  {diversity.description}
                </p>
              </div>
            )}

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Top Genres by Playtime</h4>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={100}
                      tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 12 }}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: "rgba(255,255,255,0.05)" }}
                    />
                    <Bar
                      dataKey="playtime"
                      name="Playtime (Hours)"
                      radius={[0, 4, 4, 0]}
                      cursor="pointer"
                      onClick={(barData) => {
                        if (barData && barData.name) {
                          handleGenreDrillDown(barData.name);
                        }
                      }}
                    >
                      {data.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={Object.values(COLORS)[index % Object.values(COLORS).length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top 5 Genres Tags - now clickable */}
            <div className="flex flex-wrap gap-2">
              {data.slice(0, 5).map((genre, i) => (
                <button
                  key={genre.name}
                  onClick={() => handleGenreDrillDown(genre.name)}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-md text-xs font-mono text-white/70 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all"
                >
                  <span className="text-neon-cyan mr-2">#{i + 1}</span>
                  {genre.name}
                  <span className="ml-2 text-white/30">
                    ({Math.round((genre.playtime / totalPlaytime) * 100)}%)
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12 text-white/40 text-sm font-mono">
            No genre data available
          </div>
        )}
      </AnalyticsSection>
    </div>
  );
}
