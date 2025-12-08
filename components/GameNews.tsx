"use client";

import * as React from "react";
import { type GameNewsItem } from "@/lib/steam-client";
import { Newspaper, ExternalLink } from "lucide-react";


export function GameNews({ news }: { news: GameNewsItem[] }) {
  if (!news || news.length === 0) return null;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-white uppercase tracking-widest flex items-center gap-3">
        <Newspaper className="text-neon-magenta w-6 h-6" />
        Feed Transmission
      </h2>

      <div className="grid gap-4">
        {news.map((item) => {
            // Strip BBCode/HTML for preview (very basic)
            const preview = item.contents
                .replace(/\[.*?\]/g, "")
                .replace(/<[^>]*>/g, "")
                .slice(0, 200) + "...";

            return (
                <div key={item.gid} className="group relative p-6 clip-corner-br bg-white/5 border-l-2 border-transparent hover:border-neon-magenta hover:bg-white/10 transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                        <h3 className="text-lg font-bold text-white font-display uppercase tracking-wide group-hover:text-neon-magenta transition-colors">
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                                {item.title}
                            </a>
                        </h3>
                        <span className="text-xs font-mono text-white/40 whitespace-nowrap">
                            {new Date(item.date * 1000).toLocaleDateString("en-US", {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                            })}
                        </span>
                    </div>
                    
                    <p className="text-sm text-white/70 leading-relaxed font-light mb-4 text-justify">
                        {preview}
                    </p>

                    <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-3">
                        <span className="text-[10px] uppercase tracking-widest text-neon-cyan/80 font-mono">
                           Source: {item.feedlabel}
                        </span>
                        <a 
                            href={item.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-white/40 hover:text-white transition-colors"
                        >
                            Read Full Transmission <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
}
