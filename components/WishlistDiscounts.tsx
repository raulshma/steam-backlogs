"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ExternalLink, Sparkles, Loader2 } from "lucide-react";
import type { WishlistDiscountItem } from "@/app/api/wishlist-discounts/route";

interface WishlistDiscountsProps {
  steamId: string;
}

export function WishlistDiscounts({ steamId }: WishlistDiscountsProps) {
  const [items, setItems] = React.useState<WishlistDiscountItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [totalWishlistCount, setTotalWishlistCount] = React.useState(0);

  React.useEffect(() => {
    const fetchDiscounts = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const res = await fetch(`/api/wishlist-discounts?steamId=${steamId}`);
        const data = await res.json();
        
        if (!res.ok) {
          if (res.status === 401) {
            setError("Access token required for wishlist data");
          } else {
            setError(data.error || "Failed to fetch wishlist discounts");
          }
          return;
        }
        
        setItems(data.items || []);
        setTotalWishlistCount(data.totalWishlistCount || 0);
      } catch {
        setError("Failed to load wishlist discounts");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiscounts();
  }, [steamId]);

  // Don't render anything if no API key configured
  if (error === "API key not configured") {
    return null;
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl p-6 rounded-xl">
        <div className="flex items-center gap-3 text-white/60">
          <Loader2 className="w-5 h-5 animate-spin text-neon-pink" />
          <span className="font-mono text-sm uppercase tracking-wider">
            Checking wishlist for deals...
          </span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return null;
  }

  // No discounts found
  if (items.length === 0) {
    return (
      <div className="relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl p-6 rounded-xl group hover:border-white/20 transition-colors">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center border border-white/10 bg-black/40 text-white/40 rounded-lg group-hover:scale-110 transition-transform duration-500">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-display font-bold uppercase tracking-[0.15em] text-white/60 group-hover:text-white/80 transition-colors">
              Wishlist Deals
            </h3>
            <p className="text-xs text-white/40 font-mono mt-1">
              {totalWishlistCount > 0 
                ? `No discounts found (${totalWishlistCount} items checked)`
                : "No wishlist items found"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="relative overflow-hidden border border-neon-pink/30 bg-panel-bg/60 backdrop-blur-xl rounded-xl p-4">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-linear-to-r from-neon-pink/10 via-transparent to-neon-pink/5 opacity-50" />
        <div className="absolute top-0 left-0 w-1 h-full bg-neon-pink blur-[2px]" />
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="relative">
              <div className="absolute inset-0 bg-neon-pink/20 blur-md rounded-lg" />
              <div className="relative flex h-10 w-10 items-center justify-center border border-neon-pink/50 bg-black/60 text-neon-pink rounded-lg">
                <Heart className="w-5 h-5 fill-neon-pink/20" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-display font-bold uppercase tracking-[0.15em] text-white flex items-center gap-3">
                Wishlist on Sale
                <span className="flex h-5 items-center justify-center bg-neon-pink text-black px-2 text-xs font-bold rounded-sm shadow-[0_0_10px_rgba(255,20,147,0.5)]">
                  {items.length} DEALS
                </span>
              </h3>
              <p className="text-xs text-white/50 font-mono mt-1">
                Games from your wishlist currently discounted
              </p>
            </div>
          </div>
          <Sparkles className="w-5 h-5 text-neon-pink animate-pulse hidden sm:block" />
        </div>
      </div>

      {/* Deals Grid */}
      <AnimatePresence>
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.05 },
            },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {items.map((item) => (
            <motion.div
              key={item.appid}
              variants={{
                hidden: { opacity: 0, y: 10 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <a
                href={item.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col h-full overflow-hidden border border-white/10 bg-black/40 rounded-xl transition-all duration-300 hover:border-neon-pink/50 hover:shadow-[0_0_20px_rgba(255,20,147,0.15)] hover:-translate-y-1"
              >
                 {/* Hover Glow */}
                <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-neon-pink/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Game Image */}
                <div className="relative h-32 overflow-hidden bg-black/50">
                  <Image
                    src={item.headerImage}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    unoptimized
                  />
                  {/* Discount Badge */}
                  <div className="absolute top-0 right-0">
                     <div className="relative">
                        <div className="absolute inset-0 bg-neon-pink blur-sm opacity-50" />
                        <div className="relative bg-neon-pink text-black font-bold text-sm px-3 py-1 rounded-bl-lg shadow-lg">
                          -{item.discountPercent}%
                        </div>
                     </div>
                  </div>
                </div>

                {/* Game Info */}
                <div className="relative flex flex-col p-4 gap-3 flex-1 bg-linear-to-b from-transparent to-black/20">
                  <h4 className="text-sm font-display font-bold text-white/90 line-clamp-2 leading-tight group-hover:text-neon-pink transition-colors">
                    {item.name}
                  </h4>
                  
                  <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between">
                    <div className="flex flex-col">
                       <span className="text-xs text-white/40 line-through font-mono">
                        {item.originalPrice}
                      </span>
                      <span className="text-lg font-bold text-neon-cyan drop-shadow-[0_0_8px_rgba(0,255,255,0.3)]">
                        {item.finalPrice}
                      </span>
                    </div>
                    
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/40 group-hover:bg-neon-pink group-hover:text-black transition-all duration-300">
                      <ExternalLink className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </a>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      {totalWishlistCount > items.length && (
        <div className="flex justify-center">
          <p className="text-xs text-white/30 font-mono bg-black/20 px-4 py-2 rounded-full border border-white/5">
            Showing top 20 of {totalWishlistCount} wishlist items
          </p>
        </div>
      )}
    </div>
  );
}
