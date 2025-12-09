"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowLeft, Library, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DiscoveryItem } from "./DiscoveryItem";
import { DiscoveryPreview } from "./DiscoveryPreview";
import type { DiscoveryGame } from "@/app/discovery/page";

interface DiscoveryProps {
  games: DiscoveryGame[];
  steamId: string;
  initialMode?: "library" | "featured";
}

export function Discovery({ games, steamId, initialMode = "library" }: DiscoveryProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentMode = initialMode;

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < games.length - 1;

  const goToPrev = React.useCallback(() => {
    if (hasPrev) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
    }
  }, [hasPrev]);

  const goToNext = React.useCallback(() => {
    if (hasNext) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
    }
  }, [hasNext]);

  // Handle mode toggle
  const toggleMode = React.useCallback(() => {
    const newMode = currentMode === "library" ? "featured" : "library";
    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", newMode);
    router.push(`/discovery?${params.toString()}`);
  }, [currentMode, router, searchParams]);

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        goToPrev();
      } else if (e.key === "ArrowRight") {
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToPrev, goToNext]);

  // Variants for the 5 positions: center, left, right, hidden-left, hidden-right
  const variants = {
    center: {
      left: "15%",
      width: "70%",
      scale: 1,
      zIndex: 30,
      opacity: 1,
      filter: "blur(0px)",
      top: "1rem",
      bottom: "1rem",
    },
    left: {
      left: "0%",
      width: "15%",
      scale: 0.9,
      zIndex: 20,
      opacity: 1,
      filter: "blur(0px)",
      top: "2rem",
      bottom: "2rem",
    },
    right: {
      left: "85%",
      width: "15%",
      scale: 0.9,
      zIndex: 20,
      opacity: 1,
      filter: "blur(0px)",
      top: "2rem",
      bottom: "2rem",
    },
    enterLeft: {
        left: "-5%",
        width: "15%",
        opacity: 0,
        scale: 0.9,
        zIndex: 0,
        filter: "blur(10px)",
        top: "2rem",
        bottom: "2rem",
    },
    enterRight: {
        left: "90%",
        width: "15%",
        opacity: 0,
        scale: 0.9,
        zIndex: 0,
        filter: "blur(10px)",
        top: "2rem",
        bottom: "2rem",
    },
    exitLeft: {
        left: "-5%",
        width: "15%",
        opacity: 0,
        scale: 0.9,
        zIndex: 0,
        filter: "blur(10px)",
        top: "2rem",
        bottom: "2rem",
    },
    exitRight: {
        left: "90%",
        width: "15%",
        opacity: 0,
        scale: 0.9,
        zIndex: 0,
        filter: "blur(10px)",
        top: "2rem",
        bottom: "2rem",
    }
  };

  return (
    <div className="relative h-screen flex flex-col overflow-hidden bg-deep-bg">
      {/* Background Grid/Tech Effect */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
           <div className="absolute inset-0 bg-[linear-gradient(to_right,#2a2a2a_1px,transparent_1px),linear-gradient(to_bottom,#2a2a2a_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

       {/* Back to Profile Button - Cyberpunk Style */}
       <Link 
          href={`/profile/${steamId}`}
          className={`absolute top-4 left-4 z-50 flex items-center gap-2 px-4 py-2 bg-black/80 backdrop-blur-md border transition-all duration-300 group
            ${currentMode === "library" 
              ? "border-neon-cyan/30 text-neon-cyan hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]" 
              : "border-neon-magenta/30 text-neon-magenta hover:border-neon-magenta hover:shadow-[0_0_20px_rgba(255,0,255,0.4)]"}`}
          style={{ clipPath: "polygon(0 0, 100% 0, 100% 70%, 90% 100%, 0 100%)" }}
       >
          <ArrowLeft className="w-4 h-4 group-hover:text-white transition-colors" />
          <span className="text-sm font-bold uppercase tracking-wider">Profile</span>
       </Link>

       {/* Mode Toggle - Cyberpunk Style */}
       <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
          <button
            onClick={toggleMode}
            className={`flex items-center gap-2 px-4 py-2 bg-black/80 backdrop-blur-md border transition-all duration-300 group
              ${currentMode === "library" 
                ? "border-neon-cyan/30 text-neon-cyan hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)]" 
                : "border-neon-magenta/30 text-neon-magenta hover:border-neon-magenta hover:shadow-[0_0_20px_rgba(255,0,255,0.4)]"
              }`}
            style={{ clipPath: "polygon(10% 0, 100% 0, 100% 100%, 0 100%, 0 30%)" }}
          >
            {currentMode === "library" ? (
              <>
                <Library className="w-4 h-4" />
                <span className="text-sm font-bold uppercase tracking-wider">My Library</span>
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-bold uppercase tracking-wider">Popular</span>
              </>
            )}
          </button>
       </div>

       {/* Mode Indicator Banner */}
       <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-6 py-2 bg-black/60 backdrop-blur-sm border border-white/10">
          {currentMode === "library" ? (
            <>
              <Library className="w-4 h-4 text-neon-cyan" />
              <span className="text-sm font-display text-white/80 uppercase tracking-wider">
                Discovering from <span className="text-neon-cyan font-bold">Your Library</span>
              </span>
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4 text-neon-magenta" />
              <span className="text-sm font-display text-white/80 uppercase tracking-wider">
                Discovering <span className="text-neon-magenta font-bold">Popular Games</span>
              </span>
            </>
          )}
          <span className="text-xs text-white/40 font-mono">
            ({currentIndex + 1}/{games.length})
          </span>
       </div>

       {/* Floating Nav Buttons - Cyberpunk Style */}
       <div className="absolute inset-0 z-50 pointer-events-none">
          <button
            onClick={goToPrev}
            disabled={!hasPrev}
            className={`absolute left-[15%] top-1/2 -translate-y-1/2 -translate-x-1/2 w-16 h-16 pointer-events-auto
              bg-black/80 backdrop-blur-md border flex items-center justify-center group transition-all duration-300
              ${currentMode === "library" ? "border-neon-cyan/30" : "border-neon-magenta/30"}
              ${!hasPrev ? "opacity-0 pointer-events-none" : currentMode === "library" 
                ? "hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:scale-110" 
                : "hover:border-neon-magenta hover:shadow-[0_0_20px_rgba(255,0,255,0.4)] hover:scale-110"}`}
            style={{ clipPath: "polygon(20% 0, 100% 0, 100% 80%, 80% 100%, 0 100%, 0 20%)" }}
          >
            <ChevronLeft className={`w-8 h-8 group-hover:text-white transition-colors ${currentMode === "library" ? "text-neon-cyan" : "text-neon-magenta"}`} />
          </button>
          
          <button
            onClick={goToNext}
            disabled={!hasNext}
            className={`absolute right-[15%] top-1/2 -translate-y-1/2 translate-x-1/2 w-16 h-16 pointer-events-auto
              bg-black/80 backdrop-blur-md border flex items-center justify-center group transition-all duration-300
              ${currentMode === "library" ? "border-neon-cyan/30" : "border-neon-magenta/30"}
              ${!hasNext ? "opacity-0 pointer-events-none" : currentMode === "library" 
                ? "hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:scale-110" 
                : "hover:border-neon-magenta hover:shadow-[0_0_20px_rgba(255,0,255,0.4)] hover:scale-110"}`}
            style={{ clipPath: "polygon(20% 0, 100% 0, 100% 80%, 80% 100%, 0 100%, 0 20%)" }}
          >
            <ChevronRight className={`w-8 h-8 group-hover:text-white transition-colors ${currentMode === "library" ? "text-neon-cyan" : "text-neon-magenta"}`} />
          </button>
      </div>


      {/* Main Unified Content Area */}
      <div className="flex-1 relative w-full h-full perspective-[2000px]">
        <AnimatePresence initial={false} custom={direction}>
          {games.map((game, index) => {
             // Only render items in range [currentIndex - 1, currentIndex + 1]
             // And maybe keep +2/-2 for exit animations?
             // Let's rely on AnimatePresence to keep the exiting ones alive.
             const distance = index - currentIndex;
             if (Math.abs(distance) > 1) return null;

             let position = "center";
             if (distance === -1) position = "left";
             if (distance === 1) position = "right";
             
             // Determine variants for enter/exit based on direction
             // If moving next (dir=1): New item enters from right (enterRight). Old left item exits left (exitLeft).
             // If moving prev (dir=-1): New item enters from left (enterLeft). Old right item exits right (exitRight).

             return (
               <motion.div
                 key={game.appid}
                 className="absolute"
                 initial={direction > 0 ? "enterRight" : "enterLeft"}
                 animate={position}
                 exit={direction > 0 ? "exitLeft" : "exitRight"}
                 variants={variants}
                 transition={{
                   duration: 1.0, 
                   ease: [0.32, 0.72, 0, 1] 
                 }}
               >
                 {position === "center" ? (
                    <motion.div 
                        className="w-full h-full"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                    >
                        <DiscoveryItem game={game} steamId={steamId} mode={currentMode} />
                         {/* Elevation Shadow for Center */}
                         <div className={`absolute inset-4 -z-10 blur-[100px] rounded-full opacity-60 animate-pulse pointer-events-none ${currentMode === "library" ? "bg-neon-cyan/20" : "bg-neon-magenta/20"}`} />
                    </motion.div>
                 ) : (
                    <motion.div 
                        className="w-full h-full cursor-pointer"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        onClick={() => {
                            if (position === "left") goToPrev();
                            if (position === "right") goToNext();
                        }}
                    >
                        <DiscoveryPreview game={game} position={position as "left" | "right"} />
                    </motion.div>
                 )}
               </motion.div>
             );
          })}
        </AnimatePresence>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-deep-bg to-transparent pointer-events-none" />
    </div>
  );
}
