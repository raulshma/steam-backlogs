"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { DiscoveryItem } from "./DiscoveryItem";
import { DiscoveryPreview } from "./DiscoveryPreview";
import type { DiscoveryGame } from "@/app/discovery/page";

interface DiscoveryProps {
  games: DiscoveryGame[];
  steamId: string;
}

export function Discovery({ games, steamId }: DiscoveryProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [direction, setDirection] = React.useState(0);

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
          className="absolute top-4 left-4 z-50 flex items-center gap-2 px-4 py-2 bg-black/80 backdrop-blur-md border border-neon-cyan/30 
                     text-neon-cyan hover:text-white hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] 
                     transition-all duration-300 group"
          style={{ clipPath: "polygon(0 0, 100% 0, 100% 70%, 90% 100%, 0 100%)" }}
       >
          <ArrowLeft className="w-4 h-4 group-hover:text-white transition-colors" />
          <span className="text-sm font-bold uppercase tracking-wider">Profile</span>
       </Link>

       {/* Floating Nav Buttons - Cyberpunk Style */}
       <div className="absolute inset-0 z-50 pointer-events-none">
          <button
            onClick={goToPrev}
            disabled={!hasPrev}
            className={`absolute left-[15%] top-1/2 -translate-y-1/2 -translate-x-1/2 w-16 h-16 pointer-events-auto
              bg-black/80 backdrop-blur-md border border-neon-cyan/30 
              flex items-center justify-center
              group transition-all duration-300
              ${!hasPrev ? "opacity-0 pointer-events-none" : "hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:scale-110"}`}
            style={{ clipPath: "polygon(20% 0, 100% 0, 100% 80%, 80% 100%, 0 100%, 0 20%)" }}
          >
            <ChevronLeft className="w-8 h-8 text-neon-cyan group-hover:text-white transition-colors" />
          </button>
          
          <button
            onClick={goToNext}
            disabled={!hasNext}
            className={`absolute right-[15%] top-1/2 -translate-y-1/2 translate-x-1/2 w-16 h-16 pointer-events-auto
              bg-black/80 backdrop-blur-md border border-neon-cyan/30 
              flex items-center justify-center
              group transition-all duration-300
              ${!hasNext ? "opacity-0 pointer-events-none" : "hover:border-neon-cyan hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:scale-110"}`}
            style={{ clipPath: "polygon(20% 0, 100% 0, 100% 80%, 80% 100%, 0 100%, 0 20%)" }}
          >
            <ChevronRight className="w-8 h-8 text-neon-cyan group-hover:text-white transition-colors" />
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
                        <DiscoveryItem game={game} steamId={steamId} />
                         {/* Elevation Shadow for Center */}
                         <div className="absolute inset-4 -z-10 bg-neon-cyan/20 blur-[100px] rounded-full opacity-60 animate-pulse pointer-events-none" />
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

