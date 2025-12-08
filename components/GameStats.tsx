"use client";

import * as React from "react";
import Image from "next/image";
import { type GameUserStats, type GameSchema } from "@/lib/steam-client";
import { Trophy } from "lucide-react";


interface GameStatsProps {
  stats: GameUserStats | null;
  schema: GameSchema | null;
}

export function GameStats({ stats, schema }: GameStatsProps) {
  if (!stats || !stats.achievements) return null;

  const totalAchievements = schema?.availableGameStats?.achievements?.length || 0;
  const unlockedAchievements = stats.achievements.length;
  const percentage = totalAchievements > 0 ? Math.round((unlockedAchievements / totalAchievements) * 100) : 0;
  
  // Get latest 3 achievements for compact view
  const sortedAchievements = [...stats.achievements].sort((a, b) => b.unlocktime - a.unlocktime).slice(0, 3);
  
  const getAchievementDetails = (apiname: string) => {
    return schema?.availableGameStats?.achievements?.find(a => a.name === apiname);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h3 className="text-xs font-bold font-display uppercase tracking-widest text-white/50">
            Performance Data
        </h3>
        <Trophy className="w-4 h-4 text-neon-magenta" />
      </div>

      <div className="flex items-center gap-4">
        {/* Circular Progress */}
        <div className="relative w-16 h-16 flex-none">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-white/10" />
                <circle 
                    cx="50" cy="50" r="45" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="10" 
                    strokeDasharray={`${percentage * 2.83} 283`}
                    className="text-neon-cyan drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]" 
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold font-mono text-white">{percentage}%</span>
            </div>
        </div>
        
        <div className="flex-1 min-w-0">
             <div className="text-xs font-mono text-white/40 uppercase">Total Unlocks</div>
             <div className="text-xl font-bold text-white truncate">
                {unlockedAchievements} <span className="text-white/30 text-sm">/ {totalAchievements}</span>
             </div>
        </div>
      </div>

      {/* Mini Achievement Showcase */}
      <div className="space-y-2">
         <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">Recent Acquisitions</div>
         <div className="flex gap-2">
            {sortedAchievements.map(userAch => {
                const details = getAchievementDetails(userAch.apiname);
                if (!details) return null;
                return (
                    <div key={userAch.apiname} className="relative w-8 h-8 rounded border border-white/20 bg-black/40 group cursor-help" title={`${details.displayName} - ${details.description}`}>
                         <Image 
                            src={details.icon} 
                            alt={details.displayName} 
                            fill 
                            className="object-cover p-0.5 opacity-80 group-hover:opacity-100 transition-opacity"
                            unoptimized
                        />
                    </div>
                )
            })}
         </div>
      </div>
    </div>
  );
}
