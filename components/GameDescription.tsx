"use client";

import * as React from "react";
import { type GameDetails } from "@/lib/steam-client";
import { Info, Monitor } from "lucide-react";

export function GameDescription({ game }: { game: GameDetails }) {
  const [activeTab, setActiveTab] = React.useState<"pc" | "mac" | "linux">("pc");

  const requirements = [
    { id: "pc" as const, label: "Windows", data: game.pc_requirements },
    { id: "mac" as const, label: "macOS", data: game.mac_requirements },
    { id: "linux" as const, label: "SteamOS + Linux", data: game.linux_requirements },
  ].filter(req => req.data && (req.data.minimum || req.data.recommended));

  // Set initial active tab to the first available one if current active is not available
  React.useEffect(() => {
    if (requirements.length > 0 && !requirements.find(r => r.id === activeTab)) {
      setActiveTab(requirements[0].id);
    }
  }, [requirements, activeTab]);

  const activeReqs = requirements.find(r => r.id === activeTab)?.data;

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
      {requirements.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Monitor className="text-white/40 w-5 h-5" />
                <h2 className="text-lg font-display font-bold text-white uppercase tracking-widest">
                System Requirements
                </h2>
            </div>
            
            {/* Tabs */}
            <div className="flex gap-1 bg-black/40 p-1 rounded-lg">
              {requirements.map((req) => (
                <button
                  key={req.id}
                  onClick={() => setActiveTab(req.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${
                    activeTab === req.id 
                      ? "bg-neon-cyan text-black shadow-[0_0_10px_rgba(34,211,238,0.3)]" 
                      : "text-white/40 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {req.label}
                </button>
              ))}
            </div>
          </div>
          
          {activeReqs && (
            <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {/* Minimum Specs */}
                <div className="space-y-3">
                   <div className="text-xs font-display font-bold text-neon-cyan uppercase tracking-wider">
                     Minimum
                   </div>
                   <div 
                     className="p-4 bg-black/20 rounded-lg border border-white/5 text-sm font-mono text-white/70 leading-7 [&_strong]:text-white [&_strong]:font-bold" 
                     dangerouslySetInnerHTML={{ __html: activeReqs.minimum }} 
                   />
                </div>

                {/* Recommended Specs */}
                {activeReqs.recommended && (
                  <div className="space-y-3">
                     <div className="text-xs font-display font-bold text-neon-purple uppercase tracking-wider">
                       Recommended
                     </div>
                     <div 
                       className="p-4 bg-black/20 rounded-lg border border-white/5 text-sm font-mono text-white/70 leading-7 [&_strong]:text-white [&_strong]:font-bold" 
                       dangerouslySetInnerHTML={{ __html: activeReqs.recommended }} 
                     />
                  </div>
                )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
