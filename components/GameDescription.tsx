"use client";

import * as React from "react";
import { type GameDetails } from "@/lib/steam-client";
import { Info, Monitor } from "lucide-react";

export function GameDescription({ game }: { game: GameDetails }) {
  return (
    <div className="space-y-12">
      {/* About Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
            <Info className="text-white/40 w-5 h-5" />
            <h2 className="text-lg font-display font-bold text-white uppercase tracking-widest">
            Briefing
            </h2>
        </div>
        <div 
          className="prose prose-invert prose-p:text-white/80 prose-strong:text-white prose-strong:font-bold prose-headings:text-neon-cyan max-w-none text-base leading-relaxed font-sans"
          dangerouslySetInnerHTML={{ __html: game.about_the_game }}
        />
      </section>

      {/* Languages */}
      {game.supported_languages && (
        <section className="space-y-2 pt-6 border-t border-white/10">
           <h3 className="text-xs font-display font-bold text-white/50 uppercase tracking-widest">
            Language Protocols
          </h3>
          <div 
            className="text-[10px] text-white/60 font-mono leading-relaxed prose prose-invert prose-strong:text-neon-cyan"
            dangerouslySetInnerHTML={{ __html: game.supported_languages }} 
          />
        </section>
      )}

      {/* System Requirements */}
      <section className="space-y-4 pt-6 border-t border-white/10">
        <div className="flex items-center gap-2">
            <Monitor className="text-white/40 w-5 h-5" />
            <h2 className="text-lg font-display font-bold text-white uppercase tracking-widest">
            System Requirements
            </h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
            {game.pc_requirements && (
                <div className="space-y-2 relative p-4 bg-black/20 rounded border border-white/5">
                     <div className="text-[10px] font-mono uppercase text-neon-cyan/80 mb-2">Windows</div>
                     <div className="text-xs font-mono text-white/60 space-y-2 [&_strong]:text-white [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.pc_requirements.minimum }} />
                     {game.pc_requirements.recommended && (
                         <div className="mt-4 pt-4 border-t border-white/5">
                             <div className="text-xs font-mono text-white/60 space-y-2 [&_strong]:text-white [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.pc_requirements.recommended }} />
                         </div>
                     )}
                </div>
            )}
             {game.mac_requirements && game.mac_requirements.minimum && (
                <div className="space-y-2 relative p-4 bg-black/20 rounded border border-white/5">
                     <div className="text-[10px] font-mono uppercase text-neon-cyan/80 mb-2">macOS</div>
                     <div className="text-xs font-mono text-white/60 space-y-2 [&_strong]:text-white [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.mac_requirements.minimum }} />
                </div>
            )}
             {game.linux_requirements && game.linux_requirements.minimum && (
                <div className="space-y-2 relative p-4 bg-black/20 rounded border border-white/5">
                     <div className="text-[10px] font-mono uppercase text-neon-cyan/80 mb-2">SteamOS + Linux</div>
                     <div className="text-xs font-mono text-white/60 space-y-2 [&_strong]:text-white [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.linux_requirements.minimum }} />
                </div>
            )}
        </div>
      </section>
    </div>
  );
}
