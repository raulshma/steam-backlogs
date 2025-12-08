"use client";

import * as React from "react";
import { type GameNewsItem } from "@/lib/steam-client";
import { Newspaper } from "lucide-react";


export function GameNews({ news }: { news: GameNewsItem[] }) {
  if (!news || news.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-xs font-bold font-display uppercase tracking-widest text-white/50">
          News Feed
        </h2>
        <Newspaper className="w-4 h-4 text-white/30" />
      </div>

      <div className="grid gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {news.map((item) => (
            <div key={item.gid} className="group cursor-pointer">
                <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-bold text-white group-hover:text-neon-cyan transition-colors leading-tight">
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                            {item.title}
                        </a>
                    </h3>
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-white/40">
                            {new Date(item.date * 1000).toLocaleDateString("en-US", {
                                month: 'short',
                                day: 'numeric'
                            })}
                        </span>
                        <span className="text-[10px] text-white/20 group-hover:text-white/40 transition-colors uppercase tracking-wider">
                            {item.feedlabel}
                        </span>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
}
