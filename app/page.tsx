"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Settings, AlertCircle } from "lucide-react";
import { SteamInput } from "@/components/SteamInput";
import { Background } from "@/components/Background";
import { RecentSearches } from "@/components/RecentSearches";
import { saveRecentSearch, getRecentSearches, type RecentSearch } from "@/app/actions";

export default function Home() {
  const router = useRouter();
  const [hasCredentials, setHasCredentials] = React.useState(true);
  const [isCheckingCredentials, setIsCheckingCredentials] = React.useState(true);
  const [recentSearches, setRecentSearches] = React.useState<RecentSearch[]>([]);

  React.useEffect(() => {
    // Check if credentials are stored
    const checkCredentials = async () => {
      try {
        const response = await fetch("/api/profile");
        if (response.ok) {
          const data = await response.json();
          setHasCredentials(data.hasCredentials);
        }
      } catch (error) {
        console.error("Failed to check credentials:", error);
      } finally {
        setIsCheckingCredentials(false);
      }
    };

    checkCredentials();
  }, []);

  // Fetch recent searches
  React.useEffect(() => {
    const fetchRecentSearches = async () => {
      try {
        const searches = await getRecentSearches();
        setRecentSearches(searches);
      } catch (error) {
        console.error("Failed to fetch recent searches:", error);
      }
    };

    fetchRecentSearches();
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
    <main className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden">
      <Background />

      {/* Profile Settings Button */}
      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        onClick={() => router.push("/profile")}
        className="fixed top-8 right-8 z-20 group"
      >
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute -inset-2 bg-linear-to-r from-neon-cyan to-neon-magenta opacity-0 group-hover:opacity-60 blur transition-opacity duration-300" />
          
          {/* Button content */}
          <div className="relative flex items-center gap-2 px-4 py-3 bg-panel-bg/80 backdrop-blur-xl border border-white/10 group-hover:border-neon-cyan/50 transition-all duration-300">
            <Settings className="w-5 h-5 text-neon-cyan group-hover:rotate-90 transition-transform duration-500" />
            <span className="font-display tracking-wider text-white/80 group-hover:text-white uppercase text-sm">
              Profile
            </span>
          </div>

          {/* Corner accents */}
          <div className="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b border-r border-neon-magenta opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
      </motion.button>

      <div className="w-full max-w-4xl z-10 flex flex-col items-center gap-12">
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

      {/* Footer Status */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-8 left-0 right-0 text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className={`w-2 h-2 rounded-full ${hasCredentials ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`} />
          <span className="text-xs text-white/40 font-mono uppercase">
            {hasCredentials ? 'Servers Operational' : 'Configuration Needed'}
          </span>
        </div>
      </motion.div>
    </main>
  );
}
