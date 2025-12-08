"use client";

import * as React from "react";
import { type GameDetails } from "@/lib/steam-client";
import { Info, Monitor, Globe } from "lucide-react";
import { motion } from "framer-motion";

export function GameDescription({ game }: { game: GameDetails }) {
  return (
    <div className="space-y-12">
      {/* About Section */}
      <section className="space-y-6">
        <h2 className="text-2xl font-display font-bold text-white uppercase tracking-widest flex items-center gap-3">
          <Info className="text-neon-cyan w-6 h-6" />
          About The Game
        </h2>
        <div 
          className="prose prose-invert prose-p:text-white/70 prose-strong:text-white prose-strong:font-bold prose-headings:text-neon-cyan max-w-none text-sm leading-relaxed font-sans"
          dangerouslySetInnerHTML={{ __html: game.about_the_game }}
        />
      </section>

      {/* Languages */}
      {game.supported_languages && (
        <section className="space-y-4 pt-8 border-t border-white/10">
           <h3 className="text-lg font-display font-bold text-white/80 uppercase tracking-widest flex items-center gap-3">
            <Globe className="text-neon-magenta w-5 h-5" />
            Languages
          </h3>
          <div 
            className="text-xs text-white/60 font-mono leading-relaxed prose prose-invert prose-strong:text-neon-cyan"
            dangerouslySetInnerHTML={{ __html: game.supported_languages }} 
          />
        </section>
      )}

      {/* System Requirements */}
      <section className="space-y-6 pt-8 border-t border-white/10">
        <h2 className="text-2xl font-display font-bold text-white uppercase tracking-widest flex items-center gap-3">
          <Monitor className="text-neon-magenta w-6 h-6" />
          System Requirements
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8">
            {game.pc_requirements && (
                <div className="space-y-4 relative p-6 bg-white/5 clip-corner-br border border-white/10">
                     <div className="absolute top-0 left-0 px-3 py-1 bg-white/10 text-xs font-mono uppercase text-white/60">Windows</div>
                     <div className="mt-4 text-xs font-mono text-white/70 space-y-2 [&_strong]:text-neon-cyan [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.pc_requirements.minimum }} />
                     {game.pc_requirements.recommended && (
                         <div className="mt-6 pt-6 border-t border-white/10">
                             <div className="text-xs font-mono text-white/70 space-y-2 [&_strong]:text-neon-cyan [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.pc_requirements.recommended }} />
                         </div>
                     )}
                </div>
            )}
             {game.mac_requirements && game.mac_requirements.minimum && (
                <div className="space-y-4 relative p-6 bg-white/5 clip-corner-br border border-white/10">
                     <div className="absolute top-0 left-0 px-3 py-1 bg-white/10 text-xs font-mono uppercase text-white/60">macOS</div>
                     <div className="mt-4 text-xs font-mono text-white/70 space-y-2 [&_strong]:text-neon-cyan [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.mac_requirements.minimum }} />
                </div>
            )}
             {game.linux_requirements && game.linux_requirements.minimum && (
                <div className="space-y-4 relative p-6 bg-white/5 clip-corner-br border border-white/10">
                     <div className="absolute top-0 left-0 px-3 py-1 bg-white/10 text-xs font-mono uppercase text-white/60">SteamOS + Linux</div>
                     <div className="mt-4 text-xs font-mono text-white/70 space-y-2 [&_strong]:text-neon-cyan [&_strong]:block [&_strong]:mb-1" dangerouslySetInnerHTML={{ __html: game.linux_requirements.minimum }} />
                </div>
            )}
        </div>
      </section>
    </div>
  );
}
