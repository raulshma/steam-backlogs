"use client";

import { motion } from "framer-motion";
import { Brain, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Recommendation {
  appid: number;
  name: string;
  reasoning: string;
  confidenceScore: number;
}

interface HomeRecommendationsProps {
  steamId: string;
  recommendations: Recommendation[];
  generatedAt: string;
}

export function HomeRecommendations({ steamId, recommendations, generatedAt }: HomeRecommendationsProps) {
  // Show only top 3 recommendations
  const topRecommendations = recommendations.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
      className="w-full max-w-5xl mt-12 mb-20 z-10"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-neon-cyan" />
          <h2 className="text-xl font-display font-bold tracking-wider text-white uppercase">
            Latest AI Picks
          </h2>
          <span className="text-xs text-white/40 font-mono" suppressHydrationWarning>
            Generated {new Date(generatedAt).toLocaleDateString()}
          </span>
        </div>
        
        <Link 
          href={`/profile/${steamId}/recommendations`}
          className="group inline-flex items-center gap-2 text-sm font-mono text-neon-cyan hover:text-white transition-colors"
        >
          View All
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {topRecommendations.map((rec, index) => (
          <motion.div
            key={rec.appid}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 + index * 0.1 }}
            className="group relative h-64 overflow-hidden clip-slant-right border border-white/10 bg-panel-bg/40 hover:bg-panel-bg/60 backdrop-blur-sm transition-all hover:border-neon-cyan/50"
          >
            <Link href={`/game/${rec.appid}?steamId=${steamId}`} className="block h-full relative">
              {/* Background Image with Gradient Overlay */}
              <div className="absolute inset-0">
                <Image
                  src={`https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${rec.appid}/library_600x900.jpg`}
                  alt={rec.name}
                  fill
                  className="object-cover opacity-60 group-hover:opacity-40 group-hover:scale-105 transition-all duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized
                />
                <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
              </div>

              {/* Content */}
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-display font-bold text-lg text-white leading-tight line-clamp-1 group-hover:text-neon-cyan transition-colors">
                    {rec.name}
                  </h3>
                  <span className="text-xs font-mono text-neon-cyan font-bold bg-black/50 px-2 py-1 rounded-sm backdrop-blur-md border border-neon-cyan/20">
                    {Math.round(rec.confidenceScore * 100)}% Match
                  </span>
                </div>
                
                <p className="text-xs text-white/70 line-clamp-2 leading-relaxed font-sans">
                  {rec.reasoning}
                </p>
              </div>

              {/* Decorative Corner */}
              <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-2 h-2 border-t border-r border-neon-cyan" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
