"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Brain, Zap, AlertCircle, Loader2, RefreshCw, ArrowLeft, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

interface Recommendation {
  appid: number;
  name: string;
  reasoning: string;
  confidenceScore: number;
}

interface RecommendationsContentProps {
  steamId: string;
}

export function RecommendationsContent({ steamId }: RecommendationsContentProps) {
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [recommendations, setRecommendations] = React.useState<Recommendation[]>([]);
  const [usage, setUsage] = React.useState<{ inputTokens?: number; outputTokens?: number; totalTokens?: number } | null>(null);
  const [cacheInfo, setCacheInfo] = React.useState<{
    cached: boolean;
    generatedAt?: string;
    nextRefreshDate?: string;
    daysRemaining?: number;
    generationCount?: number;
    generationsRemaining?: number;
    weeklyLimitReached?: boolean;
  } | null>(null);
  
  // Filter states
  const [selectedMood, setSelectedMood] = React.useState<string | null>(null);
  const [selectedType, setSelectedType] = React.useState<string | null>(null);

  const moods = [
    { id: 'relaxing', label: 'Relaxing', description: 'Chill and stress-free' },
    { id: 'intense', label: 'Intense', description: 'High-stakes and challenging' },
    { id: 'creative', label: 'Creative', description: 'Build and express yourself' },
    { id: 'social', label: 'Social', description: 'Play with friends' },
    { id: 'story', label: 'Story-Driven', description: 'Rich narratives' },
    { id: 'competitive', label: 'Competitive', description: 'Test your skills against others' },
    { id: 'cooperative', label: 'Cooperative', description: 'Team-based gameplay' },
    { id: 'exploration', label: 'Exploration', description: 'Discover and explore' },
    { id: 'nostalgic', label: 'Nostalgic', description: 'Classic retro vibes' },
    { id: 'scary', label: 'Scary', description: 'Horror and suspense' },
    { id: 'cozy', label: 'Cozy', description: 'Warm and comforting' },
    { id: 'experimental', label: 'Experimental', description: 'Unique mechanics and ideas' },
  ];

  const types = [
    { id: 'action', label: 'Action', description: 'Fast-paced gameplay' },
    { id: 'strategy', label: 'Strategy', description: 'Tactical thinking' },
    { id: 'rpg', label: 'RPG', description: 'Character progression' },
    { id: 'puzzle', label: 'Puzzle', description: 'Brain teasers' },
    { id: 'simulation', label: 'Simulation', description: 'Realistic experiences' },
    { id: 'adventure', label: 'Adventure', description: 'Exploration and discovery' },
    { id: 'platformer', label: 'Platformer', description: 'Jump and run challenges' },
    { id: 'shooter', label: 'Shooter', description: 'FPS and TPS action' },
    { id: 'roguelike', label: 'Roguelike', description: 'Procedural and permadeath' },
    { id: 'horror', label: 'Horror', description: 'Survival horror' },
    { id: 'fighting', label: 'Fighting', description: 'Combat and combos' },
    { id: 'racing', label: 'Racing', description: 'Speed and competition' },
    { id: 'sports', label: 'Sports', description: 'Athletic competitions' },
    { id: 'survival', label: 'Survival', description: 'Resource management' },
    { id: 'sandbox', label: 'Sandbox', description: 'Open-world freedom' },
    { id: 'stealth', label: 'Stealth', description: 'Sneaking and tactics' },
  ];

  const fetchRecommendations = React.useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          steamId, 
          forceRefresh,
          mood: selectedMood,
          type: selectedType,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || data.error || "Failed to get recommendations");
      }

      const data = await response.json();
      setRecommendations(data.recommendations || []);
      setUsage(data.usage);
      setCacheInfo({
        cached: data.cached || false,
        generatedAt: data.generatedAt,
        nextRefreshDate: data.nextRefreshDate,
        daysRemaining: data.daysRemaining,
        generationCount: data.generationCount,
        generationsRemaining: data.generationsRemaining,
        weeklyLimitReached: data.weeklyLimitReached,
      });
    } catch (err) {
      const errorData = err instanceof Error ? err.message : "An error occurred";
      setError(errorData);
      
      // Check if it's a weekly limit error from response
      if (errorData.includes("Weekly generation limit") || errorData.includes("5 times this week")) {
        setCacheInfo({
          cached: false,
          weeklyLimitReached: true,
          generationCount: 5,
          generationsRemaining: 0,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [steamId, selectedMood, selectedType]);

  React.useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const handleApplyFilters = () => {
    fetchRecommendations(true); // Force refresh with new filters
  };

  return (
    <div className="min-h-screen relative">
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-deep-bg via-panel-bg to-deep-bg opacity-50" />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link
            href={`/profile/${steamId}`}
            className="inline-flex items-center gap-2 text-white/60 hover:text-neon-cyan transition-colors mb-4 font-mono text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Profile
          </Link>
          
          <div className="relative clip-chamfer border border-neon-cyan/30 bg-panel-bg/80 backdrop-blur-xl p-6">
            <div className="absolute -inset-4 bg-linear-to-r from-neon-cyan/20 via-neon-magenta/20 to-neon-cyan/20 opacity-30 blur-3xl" />
            
            <div className="relative">
              <h1 className="text-4xl font-display font-bold tracking-wider text-transparent bg-clip-text bg-linear-to-r from-neon-cyan via-white to-neon-magenta flex items-center gap-3">
                <Brain className="w-10 h-10 text-neon-cyan" />
                AI GAME RECOMMENDATIONS
              </h1>
              <p className="mt-2 text-sm text-white/40 font-mono uppercase tracking-widest">
                Personalized suggestions based on your play history
              </p>

              {/* Cache Status Bar */}
              {cacheInfo && !isLoading && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <span className={cn(
                    "text-xs font-mono px-3 py-1.5 clip-slant-right border",
                    cacheInfo.cached 
                      ? "text-neon-magenta border-neon-magenta/30 bg-neon-magenta/10" 
                      : "text-green-400 border-green-400/30 bg-green-400/10"
                  )}>
                    {cacheInfo.cached ? "CACHED RECOMMENDATIONS" : "FRESH RECOMMENDATIONS"}
                  </span>
                  {cacheInfo.generatedAt && (
                    <span className="text-sm text-white/50 font-mono">
                      Generated: {new Date(cacheInfo.generatedAt).toLocaleDateString()}
                    </span>
                  )}
                  {cacheInfo.cached && cacheInfo.daysRemaining !== undefined && !cacheInfo.weeklyLimitReached && (
                    <span className="text-sm text-white/50 font-mono">
                      • Next refresh in {cacheInfo.daysRemaining} day{cacheInfo.daysRemaining !== 1 ? 's' : ''}
                    </span>
                  )}
                  {usage && (
                    <span className="text-sm text-white/50 font-mono">
                      • <Zap className="inline w-3 h-3 text-neon-cyan" /> {usage.totalTokens?.toLocaleString() || "N/A"} tokens
                    </span>
                  )}
                  {/* Generation Count */}
                  {cacheInfo.generationCount !== undefined && (
                    <span className={cn(
                      "text-sm font-mono px-2 py-1 clip-slant-right border",
                      cacheInfo.weeklyLimitReached
                        ? "text-red-400 border-red-400/30 bg-red-400/10"
                        : "text-white/60 border-white/20 bg-white/5"
                    )}>
                      {cacheInfo.generationCount || 0}/5 generations this week
                    </span>
                  )}
                </div>
              )}

              {/* Force Refresh Button */}
              {cacheInfo?.cached && !isLoading && !cacheInfo.weeklyLimitReached && (
                <button
                  onClick={() => fetchRecommendations(true)}
                  disabled={isLoading}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 clip-slant-right border border-neon-cyan/40 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-sm font-display uppercase tracking-wider text-neon-cyan hover:text-white transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                  Generate Fresh Recommendations ({cacheInfo.generationsRemaining || 0} left)
                </button>
              )}
              
              {/* Weekly Limit Reached Notice */}
              {cacheInfo?.weeklyLimitReached && (
                <div className="mt-4 p-4 clip-slant-right border border-red-400/30 bg-red-400/10">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display font-bold text-sm text-red-400 uppercase">
                        Weekly Limit Reached
                      </h3>
                      <p className="mt-1 text-sm text-red-300/70">
                        You&apos;ve generated recommendations 5 times this week. New generations will be available on{' '}
                        {cacheInfo.nextRefreshDate && new Date(cacheInfo.nextRefreshDate).toLocaleDateString()}.
                      </p>
                      <p className="mt-2 text-xs text-red-300/50">
                        You can still view your current recommendations and change filters, but generating new recommendations is temporarily disabled.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Corner Accents */}
            <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-neon-cyan" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-neon-magenta" />
          </div>
        </motion.div>

        {/* Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8 clip-slant-right border border-white/10 bg-panel-bg/60 backdrop-blur-sm p-6"
        >
          <h2 className="text-lg font-display font-bold tracking-wider text-white/90 uppercase mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-neon-cyan" />
            Customize Your Recommendations
          </h2>
          
          {/* Mood Selection */}
          <div className="mb-6">
            <label className="block text-sm font-mono text-white/60 uppercase tracking-wider mb-3">
              Select Mood:
            </label>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                  className={cn(
                    "px-4 py-2 clip-slant-right border text-sm font-mono transition-all",
                    selectedMood === mood.id
                      ? "border-neon-cyan bg-neon-cyan/20 text-neon-cyan"
                      : "border-white/20 bg-black/20 text-white/60 hover:border-neon-cyan/50 hover:text-white"
                  )}
                  title={mood.description}
                >
                  {mood.label}
                </button>
              ))}
            </div>
          </div>

          {/* Type Selection */}
          <div className="mb-6">
            <label className="block text-sm font-mono text-white/60 uppercase tracking-wider mb-3">
              Select Game Type:
            </label>
            <div className="flex flex-wrap gap-2">
              {types.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(selectedType === type.id ? null : type.id)}
                  className={cn(
                    "px-4 py-2 clip-slant-right border text-sm font-mono transition-all",
                    selectedType === type.id
                      ? "border-neon-magenta bg-neon-magenta/20 text-neon-magenta"
                      : "border-white/20 bg-black/20 text-white/60 hover:border-neon-magenta/50 hover:text-white"
                  )}
                  title={type.description}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Apply Button */}
          {(selectedMood || selectedType) && (
            <button
              onClick={handleApplyFilters}
              disabled={isLoading || cacheInfo?.weeklyLimitReached}
              className={cn(
                "inline-flex items-center gap-2 px-6 py-3 clip-slant-right border text-sm font-display uppercase tracking-wider transition-all",
                cacheInfo?.weeklyLimitReached
                  ? "border-white/10 bg-black/20 text-white/30 cursor-not-allowed"
                  : "border-neon-cyan/40 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan hover:text-white"
              )}
              title={cacheInfo?.weeklyLimitReached ? "Weekly limit reached" : undefined}
            >
              <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
              {isLoading ? "Generating..." : cacheInfo?.weeklyLimitReached ? "Limit Reached" : `Apply Filters & Regenerate (${cacheInfo?.generationsRemaining || 0} left)`}
            </button>
          )}
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader2 className="w-12 h-12 text-neon-cyan animate-spin mb-4" />
            <p className="text-white/60 font-mono text-sm">Analyzing your game library...</p>
          </motion.div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="clip-slant-right border border-red-500/30 bg-red-500/10 p-6"
          >
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-1" />
              <div>
                <h3 className="font-display font-bold text-lg text-red-400 uppercase">
                  Failed to Load Recommendations
                </h3>
                <p className="mt-2 text-sm text-red-300/70">{error}</p>
                {error.includes("credentials not configured") && (
                  <Link
                    href="/"
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 clip-slant-right border border-neon-cyan/40 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-sm font-display uppercase tracking-wider text-neon-cyan hover:text-white transition-all"
                  >
                    <Settings className="w-4 h-4" />
                    Configure AI Settings
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Recommendations Grid */}
        {!isLoading && !error && recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {recommendations.map((rec, index) => (
              <motion.div
                key={rec.appid}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative clip-slant-right border-l-4 border-neon-cyan/40 bg-panel-bg/60 hover:bg-panel-bg/80 backdrop-blur-sm transition-all"
              >
                <Link
                  href={`/game/${rec.appid}?steamId=${steamId}`}
                  className="block p-6"
                >
                  <div className="flex gap-6">
                    {/* Game Image */}
                    <div className="relative w-32 h-48 shrink-0 overflow-hidden clip-slant-right border border-white/10 group-hover:border-neon-cyan/50 transition-colors">
                      <Image
                        src={`https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${rec.appid}/library_600x900.jpg`}
                        alt={rec.name}
                        fill
                        className="object-cover"
                        sizes="128px"
                        unoptimized
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <h3 className="font-display font-bold text-2xl text-white/90 uppercase tracking-wide group-hover:text-neon-cyan transition-colors">
                          {rec.name}
                        </h3>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono text-white/40">Confidence:</span>
                          <div className="h-2 w-32 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-linear-to-r from-neon-cyan to-neon-magenta"
                              style={{ width: `${rec.confidenceScore * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-mono font-bold text-neon-cyan">
                            {Math.round(rec.confidenceScore * 100)}%
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-base text-white/70 leading-relaxed">
                        {rec.reasoning}
                      </p>
                    </div>
                  </div>

                  {/* Corner Accent */}
                  <div className="absolute top-0 right-0 w-12 h-12 border-r-2 border-t-2 border-white/20 group-hover:border-neon-cyan transition-colors" />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Empty State */}
        {!isLoading && !error && recommendations.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Brain className="w-16 h-16 mx-auto mb-4 text-white/20" />
            <h3 className="text-xl font-display text-white/50 mb-2">No Recommendations Available</h3>
            <p className="text-sm text-white/30 font-mono">All games in your library have been played!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
