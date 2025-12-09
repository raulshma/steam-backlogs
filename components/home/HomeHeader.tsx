"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Settings } from "lucide-react";

export function HomeHeader() {
  const router = useRouter();

  return (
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
  );
}
