"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { DiscoveryGame } from "@/app/discovery/page";

interface DiscoveryPreviewProps {
  game: DiscoveryGame;
  position: "left" | "right";
}

export function DiscoveryPreview({ game, position }: DiscoveryPreviewProps) {
  const details = game.details;
  
  if (!details) return null;

  const headerImage = details.header_image;
  const capsuleImage = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/library_600x900.jpg`;

  return (
    <motion.div
      // Remove layoutId from root to avoid conflict with parent container
      className="relative w-full h-full rounded-none overflow-hidden group"
      style={{ clipPath: "polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)" }}
    >
      {/* Tech Border */}
      <div className="absolute inset-0 border border-white/5 bg-black/40 backdrop-blur-sm transition-colors group-hover:border-neon-cyan/50 group-hover:bg-black/60" />

      {/* Blurred Background */}
      <div className="absolute inset-0 scale-110 blur-md opacity-30 group-hover:opacity-50 transition-opacity">
        <Image
          src={headerImage}
          alt=""
          fill
          className="object-cover grayscale"
          unoptimized
        />
      </div>

      {/* Main Poster */}
      <div className="relative h-full flex flex-col items-center justify-center p-4">
        <div 
            className="relative w-full aspect-2/3 shadow-2xl" 
        >
           {/* Scanline Effect */}
           <div className="absolute inset-0 z-20 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[size:100%_4px] opacity-20 pointer-events-none" />

          {/* Inner Image Wrapper with hover scale */}
          <div className="relative w-full h-full transform transition-transform duration-500 group-hover:scale-105">
            <Image
              src={capsuleImage}
              alt={game.name}
              fill
              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
              unoptimized
              onError={(e) => {
                // Fallback to header image if library image not found
                const target = e.target as HTMLImageElement;
                target.src = headerImage;
              }}
            />
          </div>
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-transparent to-black/20" />
          
          {/* Arrow Indicator */}
          <div className={`absolute inset-0 flex items-center ${position === "left" ? "justify-start pl-2" : "justify-end pr-2"}`}>
            <div className="w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              {position === "left" ? (
                 <div className="w-0 h-0 border-t-[10px] border-t-transparent border-r-[15px] border-r-neon-cyan border-b-[10px] border-b-transparent filter drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]" />
              ) : (
                 <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[15px] border-l-neon-cyan border-b-[10px] border-b-transparent filter drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]" />
              )}
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="mt-4 text-center">
          <h3 className="text-xs font-mono font-bold text-white/40 tracking-widest uppercase group-hover:text-neon-cyan transition-colors">
            {game.name}
          </h3>
        </div>
      </div>
    </motion.div>
  );
}
