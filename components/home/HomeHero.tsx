"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Settings, AlertCircle } from "lucide-react";
import { SteamInput } from "@/components/SteamInput";
import { RecentSearches } from "@/components/RecentSearches";
import { saveRecentSearch, type RecentSearch } from "@/app/actions";

interface HomeHeroProps {
  initialRecentSearches: RecentSearch[];
  initialHasCredentials: boolean;
}

export function HomeHero({ initialRecentSearches, initialHasCredentials }: HomeHeroProps) {
  const router = useRouter();
  const [hasCredentials] = React.useState(initialHasCredentials);
  const [isCheckingCredentials, setIsCheckingCredentials] = React.useState(true);
  const [recentSearches] = React.useState<RecentSearch[]>(initialRecentSearches);

  // Still check text-side mainly to be safe, but we passed initial state from server
  React.useEffect(() => {
    // We already have initial state, but we can double check if needed or just use passed props.
    // Let's assume passed props are valid initially, so we stop loading immediately.
    setIsCheckingCredentials(false);
  }, []);

  const handleSteamSubmit = async (value: string) => {
    if (!hasCredentials) return;
    
    console.log("Steam ID/URL submitted:", value);
    
    // Save the search to recent searches
    await saveRecentSearch(value);
    
    // Extract ID if it's a URL (basic extraction)
    let id = value;
    if (value.includes("/profiles/")) {
      id = value.split("/profiles/")[1].split("/")[0];
    } else if (value.includes("/id/")) {
      id = value.split("/id/")[1].split("/")[0];
    }
    
    router.push(`/profile/${id}`);
  };

  return (
    <div className="w-full max-w-4xl z-10 flex flex-col items-center gap-12 mt-20">
      {/* Hero Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center space-y-4"
      >
        <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-white to-white/50 drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">
          STEAM <span className="text-neon-cyan">BACKLOGS</span>
        </h1>
        <p className="text-lg md:text-xl text-white/50 font-mono tracking-widest uppercase">
          Visualize <span className="text-neon-magenta">•</span> Analyze <span className="text-neon-magenta">•</span> Conquer
        </p>
      </motion.div>

      {/* Credentials Warning */}
      {!isCheckingCredentials && !hasCredentials && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="w-full max-w-2xl mx-auto"
        >
          <div className="relative group">
            {/* Pulsing glow */}
            <div className="absolute -inset-1 bg-linear-to-r from-neon-magenta/30 to-neon-cyan/30 blur animate-pulse-slow" />
            
            {/* Warning panel */}
            <div className="relative flex items-start gap-4 p-6 bg-panel-bg/90 backdrop-blur-xl border border-neon-magenta/30">
              <AlertCircle className="w-6 h-6 text-neon-magenta shrink-0 mt-1" />
              <div className="flex-1 space-y-2">
                <h3 className="font-display font-bold text-lg tracking-wider text-white uppercase">
                  Configuration Required
                </h3>
                <p className="text-sm text-white/60 font-mono leading-relaxed">
                  Please configure your Steam Web API Key and Access Token to continue.
                </p>
                <button
                  onClick={() => router.push("/profile")}
                  className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-neon-magenta/10 hover:bg-neon-magenta/20 border border-neon-magenta/50 hover:border-neon-magenta text-neon-magenta font-display tracking-wider uppercase text-sm transition-all duration-300"
                >
                  <Settings className="w-4 h-4" />
                  Setup Credentials
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Input Section */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="w-full"
      >
        <SteamInput 
          onSubmit={handleSteamSubmit} 
          disabled={!hasCredentials}
          disabledMessage={!hasCredentials ? "Configure your Steam API credentials first" : undefined}
        />
      </motion.div>

      {/* Recent Searches */}
      {hasCredentials && <RecentSearches searches={recentSearches} />}
    </div>
  );
}
