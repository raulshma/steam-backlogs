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

  // Find rare achievements (this is an approximation as we don't have global % data easily without another call, 
  // so we'll just show the latest unlocked ones for now or random ones if we want "showcase")
  // Let's show the most recently unlocked ones.
  const sortedAchievements = [...stats.achievements].sort((a, b) => b.unlocktime - a.unlocktime).slice(0, 5);
  
  const getAchievementDetails = (apiname: string) => {
    return schema?.availableGameStats?.achievements?.find(a => a.name === apiname);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-white uppercase tracking-widest flex items-center gap-3">
        <Trophy className="text-neon-cyan w-6 h-6" />
        Progress
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Main Progress Card */}
        <div className="relative p-6 clip-chamfer bg-panel-bg border border-white/10 group overflow-hidden">
            <div className="absolute inset-0 bg-linear-to-br from-neon-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex items-center gap-8 relative z-10">
                <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/5" />
                        <circle 
                            cx="50" cy="50" r="45" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="8" 
                            strokeDasharray={`${percentage * 2.83} 283`}
                            className="text-neon-cyan drop-shadow-[0_0_10px_rgba(0,243,255,0.5)] transition-all duration-1000 ease-out" 
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-3xl font-display font-black text-white">{percentage}%</span>
                    </div>
                </div>
                
                <div className="space-y-2">
                    <div className="text-xs font-mono uppercase tracking-widest text-white/40">Achievements</div>
                    <div className="text-4xl font-display font-black text-white">
                        {unlockedAchievements} <span className="text-white/30 text-2xl">/ {totalAchievements}</span>
                    </div>
                </div>
            </div>
        </div>

         {/* Stats Grid */}
         <div className="grid grid-cols-2 gap-4">
            {stats.stats?.map((stat) => (
                <div key={stat.name} className="p-4 clip-slant-right bg-white/5 border-l-2 border-white/10 hover:border-neon-magenta hover:bg-white/10 transition-colors">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-white/40 truncate mb-1">
                        {stat.name.replace(/_/g, " ")}
                    </div>
                    <div className="text-xl font-display font-bold text-white">
                        {stat.value.toLocaleString()}
                    </div>
                </div>
            )).slice(0, 4)}
         </div>
      </div>

      {/* Latest Achievements */}
      <div className="space-y-4">
        <h3 className="text-lg font-display font-bold text-white/80 uppercase tracking-widest border-b border-white/10 pb-2">
            Asset Retrieval: Latest Unlocks
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {sortedAchievements.map(userAch => {
                const details = getAchievementDetails(userAch.apiname);
                if (!details) return null;
                return (
                    <div key={userAch.apiname} className="group relative bg-black/40 border border-white/10 p-3 flex flex-col items-center text-center gap-3 transition-all hover:border-neon-cyan/50 hover:bg-black/60">
                        <div className="relative w-12 h-12 grayscale group-hover:grayscale-0 transition-all duration-300">
                            <Image 
                                src={details.icon} 
                                alt={details.displayName} 
                                fill 
                                className="object-cover drop-shadow-[0_0_8px_rgba(0,243,255,0.3)]"
                                unoptimized
                            />
                        </div>
                        <div className="space-y-1 w-full">
                            <div className="text-xs font-bold text-white truncate" title={details.displayName}>{details.displayName}</div>
                            <div className="text-[9px] text-white/40 line-clamp-2 leading-tight h-6">{details.description}</div>
                        </div>
                    </div>
                )
            })}
        </div>
      </div>
    </div>
  );
}
