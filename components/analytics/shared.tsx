"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

// Color palette matching the cyberpunk theme
export const COLORS = {
  cyan: "#00f3ff",
  magenta: "#ff00ff",
  purple: "#8b5cf6",
  green: "#22c55e",
  orange: "#f97316",
  blue: "#3b82f6",
  pink: "#ec4899",
  yellow: "#eab308",
};

export const CHART_COLORS = [
  COLORS.cyan,
  COLORS.magenta,
  COLORS.purple,
  COLORS.green,
  COLORS.orange,
  COLORS.blue,
  COLORS.pink,
  COLORS.yellow,
];

export function toHours(minutes = 0) {
  return Math.round((minutes / 60) * 10) / 10;
}

// Custom tooltip component for charts
export function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name: string; fill?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-black/90 border border-neon-cyan/30 backdrop-blur-md px-3 py-2 rounded-lg shadow-lg z-50">
      {label && (
        <p className="text-xs text-white/60 font-mono uppercase mb-1">{label}</p>
      )}
      {payload.map((entry, index) => (
        <p
          key={index}
          className="text-sm font-bold"
          style={{ color: entry.fill || COLORS.cyan }}
        >
          {entry.name}: {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
          {entry.name.toLowerCase().includes("hour") ? "h" : ""}
        </p>
      ))}
    </div>
  );
}

// Analytics Section Wrapper
export function AnalyticsSection({
  title,
  icon,
  children,
  defaultExpanded = true,
  className,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
}) {
  const [expanded, setExpanded] = React.useState(defaultExpanded);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl",
        className
      )}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center border border-neon-cyan/30 bg-black/40 text-neon-cyan">
            {icon}
          </div>
          <h3 className="text-sm font-display font-bold uppercase tracking-[0.2em] text-white">
            {title}
          </h3>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-white/40" />
        ) : (
          <ChevronDown className="w-5 h-5 text-white/40" />
        )}
      </button>

      <motion.div
        initial={false}
        animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <div className="p-4 pt-0 border-t border-white/5">{children}</div>
      </motion.div>
    </motion.div>
  );
}

// Mini stat card
export function MiniStat({
  label,
  value,
  subValue,
  accent = "cyan",
  onClick,
  className,
}: {
  label: string;
  value: string | number;
  subValue?: string;
  accent?: "cyan" | "magenta" | "purple";
  onClick?: () => void;
  className?: string;
}) {
  const accentColor =
    accent === "cyan"
      ? "text-neon-cyan"
      : accent === "magenta"
        ? "text-neon-magenta"
        : "text-purple-400";

  const clickable = Boolean(onClick);

  return (
    <div 
      className={cn(
        "bg-black/40 border border-white/10 p-3 clip-slant-right transition-all",
        clickable && "cursor-pointer hover:bg-white/5 hover:border-white/20 hover:scale-[1.02] active:scale-[0.98]",
        className
      )}
      onClick={onClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={clickable ? (e) => e.key === "Enter" && onClick?.() : undefined}
    >
      <p className="text-[10px] font-mono uppercase tracking-wider text-white/50">
        {label}
      </p>
      <p className={cn("text-xl font-display font-black", accentColor)}>
        {value}
      </p>
      {subValue && (
        <p className="text-[10px] text-white/40 font-mono">{subValue}</p>
      )}
    </div>
  );
}
