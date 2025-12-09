"use client";

import * as React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Layers,
} from "lucide-react";
import { AnalyticsSection, MiniStat, CustomTooltip } from "./shared";
import { type DrillDownGame } from "./AnalyticsDrillDown";

interface OwnedGame {
  appid: number;
  name?: string;
  playtime_forever?: number;
}

interface AnalyticsOverviewProps {
  analytics: {
    totalGames: number;
    played: number;
    unplayed: number;
    completionRate: number;
    totalHours: number;
    avgHours: number;
  };
  backlogData: { name: string; value: number; color: string }[];
  accountAgeYears: number;
  games?: OwnedGame[];
  onDrillDown?: (title: string, games: DrillDownGame[], sortKey?: string, sortDirection?: "asc" | "desc") => void;
}

function toHours(minutes = 0) {
  return Math.round((minutes / 60) * 10) / 10;
}

export function AnalyticsOverview({
  analytics,
  backlogData,
  accountAgeYears,
  games = [],
  onDrillDown,
}: AnalyticsOverviewProps) {

  const handleDrillDown = (type: "all" | "played" | "unplayed") => {
    if (!onDrillDown || games.length === 0) return;

    let filteredGames: DrillDownGame[];
    let title: string;
    let sortKey: string;
    let sortDirection: "asc" | "desc" = "desc";

    switch (type) {
      case "played":
        filteredGames = games
          .filter((g) => (g.playtime_forever ?? 0) > 0)
          .map((g) => ({
            appid: g.appid,
            name: g.name || "Unknown",
            playtime: toHours(g.playtime_forever),
          }));
        title = "Played Games";
        sortKey = "playtime";
        break;
      case "unplayed":
        filteredGames = games
          .filter((g) => (g.playtime_forever ?? 0) === 0)
          .map((g) => ({
            appid: g.appid,
            name: g.name || "Unknown",
            playtime: 0,
          }));
        title = "Unplayed Games";
        sortKey = "name";
        sortDirection = "asc";
        break;
      default:
        filteredGames = games.map((g) => ({
          appid: g.appid,
          name: g.name || "Unknown",
          playtime: toHours(g.playtime_forever),
        }));
        title = "All Games";
        sortKey = "name";
        sortDirection = "asc";
    }

    onDrillDown(title, filteredGames, sortKey, sortDirection);
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MiniStat
          label="Total Games"
          value={analytics.totalGames}
          subValue={`${analytics.played} played`}
          accent="cyan"
          onClick={games.length > 0 ? () => handleDrillDown("all") : undefined}
          className="bg-panel-bg/40 backdrop-blur-md border border-white/5 hover:border-neon-cyan/30 transition-all font-mono"
        />
        <MiniStat
          label="Total Hours"
          value={Math.round(analytics.totalHours).toLocaleString()}
          subValue={`~${analytics.avgHours}h / game`}
          accent="magenta"
          onClick={games.length > 0 ? () => handleDrillDown("played") : undefined}
          className="bg-panel-bg/40 backdrop-blur-md border border-white/5 hover:border-neon-pink/30 transition-all font-mono"
        />
        <MiniStat
          label="Backlog"
          value={`${analytics.completionRate}%`}
          subValue="Completion Rate"
          accent="purple"
          onClick={games.length > 0 ? () => handleDrillDown("unplayed") : undefined}
          className="bg-panel-bg/40 backdrop-blur-md border border-white/5 hover:border-neon-purple/30 transition-all font-mono"
        />
        <MiniStat
          label="Account Age"
          value={`${accountAgeYears}y`}
          subValue="Steam Veteran"
          accent="cyan"
          className="bg-panel-bg/40 backdrop-blur-md border border-white/5 font-mono"
        />
      </div>

      {/* Backlog Analysis Section */}
      <AnalyticsSection
        title="Backlog Analysis"
        icon={<Layers className="w-4 h-4" />}
        defaultExpanded={true}
        className="bg-panel-bg/40 backdrop-blur-md border border-white/5 overflow-hidden rounded-xl"
      >
        <div className="flex flex-col md:flex-row items-center gap-8 p-4">
          <div className="h-64 w-full md:w-1/2 relative">
             <div className="absolute inset-0 bg-gradient-radial from-white/5 to-transparent opacity-50 pointer-events-none" />
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={backlogData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {backlogData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  formatter={(value) => <span className="text-white/60 text-sm font-mono uppercase tracking-wider ml-2">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-full md:w-1/2 space-y-6">
            <div>
              <h4 className="text-lg font-display font-bold text-white mb-1">
                Library Status
              </h4>
              <p className="text-xs text-white/40 font-mono">
                Breakdown of played vs unplayed games
              </p>
            </div>
            
            <div className="space-y-3">
              <button 
                onClick={() => handleDrillDown("played")}
                className="w-full group text-left bg-black/20 hover:bg-white/5 p-3 rounded-lg border border-white/5 hover:border-neon-cyan/30 transition-all"
              >
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-white/60 font-medium group-hover:text-white transition-colors">Played Games</span>
                  <span className="font-mono text-neon-cyan font-bold">
                    {analytics.played} ({analytics.completionRate}%)
                  </span>
                </div>
                <div className="w-full bg-black/40 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-neon-cyan h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${analytics.completionRate}%` }}
                  />
                </div>
              </button>

              <button 
                onClick={() => handleDrillDown("unplayed")}
                className="w-full group text-left bg-black/20 hover:bg-white/5 p-3 rounded-lg border border-white/5 hover:border-neon-magenta/30 transition-all"
              >
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-white/60 font-medium group-hover:text-white transition-colors">Unplayed Games</span>
                  <span className="font-mono text-neon-magenta font-bold">
                    {analytics.unplayed} ({100 - analytics.completionRate}%)
                  </span>
                </div>
                <div className="w-full bg-black/40 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-neon-magenta h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${100 - analytics.completionRate}%` }}
                  />
                </div>
              </button>
            </div>

            <div className="pt-4 border-t border-white/5">
              <p className="text-xs text-white/40 italic flex items-center gap-2">
                 <span className="block w-1 h-1 rounded-full bg-neon-cyan animate-pulse" />
                &quot;You have {analytics.unplayed} unplayed games. Time to start clearing that backlog!&quot;
              </p>
            </div>
          </div>
        </div>
      </AnalyticsSection>
    </div>
  );
}
