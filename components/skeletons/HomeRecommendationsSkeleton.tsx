"use client";

import { Brain } from "lucide-react";
import { motion } from "framer-motion";

export function HomeRecommendationsSkeleton() {
  return (
    <div className="w-full max-w-5xl mt-12 mb-20 z-10">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-white/20 animate-pulse" />
          <div className="h-6 w-48 bg-white/10 rounded-sm animate-pulse" />
          <div className="h-4 w-32 bg-white/5 rounded-sm animate-pulse" />
        </div>
        <div className="h-4 w-24 bg-white/5 rounded-sm animate-pulse" />
      </div>

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="relative h-64 overflow-hidden clip-slant-right border border-white/5 bg-panel-bg/20"
          >
            {/* Shimmer Effect */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: "linear",
              }}
              className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent"
            />

            {/* Content Skeleton */}
            <div className="absolute inset-x-0 bottom-0 p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="h-6 w-3/4 bg-white/10 rounded-sm" />
                <div className="h-5 w-16 bg-white/10 rounded-sm" />
              </div>
              <div className="space-y-2">
                <div className="h-3 w-full bg-white/5 rounded-sm" />
                <div className="h-3 w-5/6 bg-white/5 rounded-sm" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
