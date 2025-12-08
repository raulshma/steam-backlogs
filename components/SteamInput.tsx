"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SteamInputProps {
  onSubmit: (value: string) => void;
  disabled?: boolean;
  disabledMessage?: string;
}

export function SteamInput({ onSubmit, disabled = false, disabledMessage }: SteamInputProps) {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState("");
  const [isFocused, setIsFocused] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const validateInput = (val: string) => {
    if (!val) return "Please enter a Steam ID or URL";
    // Basic validation - can be expanded
    const isUrl = val.includes("steamcommunity.com");
    const isId = /^\d{17}$/.test(val); // 64-bit Steam ID
    const isCustomId = /^[a-zA-Z0-9_-]+$/.test(val);

    if (!isUrl && !isId && !isCustomId) {
      return "Invalid Steam ID format";
    }
    return "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (disabled) return;
    
    const validationError = validateInput(value);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    onSubmit(value);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative group">
        {/* Decorative Glow Background */}
        <div
          className={cn(
            "absolute -inset-1 bg-linear-to-r from-neon-cyan via-white to-neon-magenta blur transition-opacity duration-500",
            disabled ? "opacity-10" : isFocused ? "opacity-60" : "opacity-20"
          )}
        />
        
        {/* Main Input Container */}
        <div className={cn(
          "relative bg-panel-bg border p-1 clip-path-slant transition-all duration-300",
          disabled ? "border-white/5 opacity-50" : "border-white/10"
        )}>
          <div className="flex items-center w-full bg-deep-bg/90 backdrop-blur-xl px-4 py-2">
            {/* Search Icon */}
            <Search className={cn(
              "w-6 h-6 flex-shrink-0",
              disabled ? "text-white/20" : "text-neon-cyan/70"
            )} />
            
            {/* Input Field */}
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError("");
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              disabled={disabled}
              placeholder={disabled ? (disabledMessage || "DISABLED") : "ENTER STEAM ID OR URL"}
              className={cn(
                "w-full mx-4 py-4 bg-transparent text-lg font-display tracking-wider focus:outline-none uppercase",
                disabled 
                  ? "text-white/30 placeholder:text-white/20 cursor-not-allowed"
                  : "text-white placeholder:text-white/30"
              )}
            />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={disabled}
              className={cn(
                "flex-shrink-0 p-3 rounded-sm transition-all duration-300",
                disabled
                  ? "bg-white/5 text-white/20 cursor-not-allowed"
                  : "bg-white/5 hover:bg-neon-cyan/20 text-white/50 hover:text-neon-cyan",
                value && !disabled && "text-neon-cyan bg-neon-cyan/10"
              )}
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Corner Accents */}
        <div className={cn(
          "absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 -translate-x-1 -translate-y-1 transition-colors duration-300",
          disabled ? "border-white/10" : "border-neon-cyan"
        )} />
        <div className={cn(
          "absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 translate-x-1 translate-y-1 transition-colors duration-300",
          disabled ? "border-white/10" : "border-neon-magenta"
        )} />
      </form>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute -bottom-12 left-0 flex items-center gap-2 text-red-500 font-display tracking-wide"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Helper Text */}
      <div className="mt-4 flex justify-between text-xs text-white/30 font-mono uppercase tracking-widest">
        <span>{disabled ? "Status: Disabled" : "System: Online"}</span>
        <span>v.1.0.0</span>
      </div>
    </div>
  );
}
