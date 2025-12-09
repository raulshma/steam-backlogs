"use client";

import { motion } from "framer-motion";

interface HomeFooterProps {
  hasCredentials: boolean;
}

export function HomeFooter({ hasCredentials }: HomeFooterProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1, duration: 1 }}
      className="absolute bottom-8 left-0 right-0 text-center pointer-events-none"
    >
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
        <div className={`w-2 h-2 rounded-full ${hasCredentials ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`} />
        <span className="text-xs text-white/40 font-mono uppercase">
          {hasCredentials ? 'Servers Operational' : 'Configuration Needed'}
        </span>
      </div>
    </motion.div>
  );
}
