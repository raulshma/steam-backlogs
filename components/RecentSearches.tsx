"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Clock, ArrowRight } from "lucide-react";
import type { RecentSearch } from "@/app/actions";

interface RecentSearchesProps {
  searches: RecentSearch[];
}

export function RecentSearches({ searches }: RecentSearchesProps) {
  const router = useRouter();

  if (searches.length === 0) {
    return null;
  }

  const handleClick = (query: string) => {
    // Extract ID if it's a URL (basic extraction)
    let id = query;
    if (query.includes("/profiles/")) {
      id = query.split("/profiles/")[1].split("/")[0];
    } else if (query.includes("/id/")) {
      id = query.split("/id/")[1].split("/")[0];
    }
    router.push(`/profile/${id}`);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.6 }}
      className="w-full max-w-2xl mx-auto mt-8"
    >
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-neon-cyan/70" />
        <span className="font-display text-sm tracking-widest text-white/40 uppercase">
          Recent Searches
        </span>
      </div>

      {/* Search Items */}
      <div className="space-y-2">
        {searches.map((search, index) => (
          <motion.button
            key={search.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 + index * 0.05, duration: 0.4 }}
            onClick={() => handleClick(search.search_query)}
            className="group w-full flex items-center justify-between p-3 bg-panel-bg/50 hover:bg-panel-bg/80 border border-white/5 hover:border-neon-cyan/30 backdrop-blur-sm transition-all duration-300"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-1 h-6 bg-neon-cyan/30 group-hover:bg-neon-cyan transition-colors duration-300" />
              <span className="font-mono text-sm text-white/70 group-hover:text-white truncate transition-colors duration-300">
                {search.search_query}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-xs text-white/30 group-hover:text-white/50 transition-colors duration-300">
                {formatTimeAgo(search.searched_at)}
              </span>
              <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-neon-cyan group-hover:translate-x-1 transition-all duration-300" />
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
