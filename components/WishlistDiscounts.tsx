"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ExternalLink, Tag, Sparkles, Loader2 } from "lucide-react";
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
      <div className="relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl p-6">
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
      <div className="relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-white/10 bg-black/40 text-white/40">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-display font-bold uppercase tracking-[0.15em] text-white/60">
              Wishlist Deals
            </h3>
            <p className="text-xs text-white/40 font-mono">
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
    <div className="relative overflow-hidden border border-neon-pink/30 bg-panel-bg/60 backdrop-blur-xl">
      {/* Glow effect */}
      <div className="absolute inset-0 bg-linear-to-r from-neon-pink/5 via-transparent to-neon-pink/5 opacity-50" />
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-neon-pink/50 to-transparent" />
      
      {/* Header */}
      <div className="relative flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-neon-pink/30 bg-black/40 text-neon-pink">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-display font-bold uppercase tracking-[0.15em] text-white flex items-center gap-2">
              Wishlist on Sale
              <span className="flex h-5 w-5 items-center justify-center bg-neon-pink text-black text-xs font-bold rounded-full">
                {items.length}
              </span>
            </h3>
            <p className="text-xs text-white/50 font-mono">
              Games from your wishlist currently discounted
            </p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-neon-pink animate-pulse" />
      </div>

      {/* Deals Grid */}
      <div className="relative p-4">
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
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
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
                  className="group flex flex-col overflow-hidden border border-white/10 bg-black/40 hover:border-neon-pink/50 hover:bg-white/5 transition-all"
                >
                  {/* Game Image */}
                  <div className="relative h-24 overflow-hidden">
                    <Image
                      src={item.headerImage}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      unoptimized
                    />
                    {/* Discount Badge */}
                    <div className="absolute top-2 right-2 bg-neon-pink px-2 py-0.5 text-black font-bold text-sm transform -skew-x-6">
                      -{item.discountPercent}%
                    </div>
                  </div>

                  {/* Game Info */}
                  <div className="flex flex-col p-3 gap-2">
                    <h4 className="text-sm font-display font-bold text-white/90 line-clamp-1 group-hover:text-neon-pink transition-colors">
                      {item.name}
                    </h4>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Tag className="w-3 h-3 text-white/40" />
                        <span className="text-xs text-white/40 line-through">
                          {item.originalPrice}
                        </span>
                        <span className="text-sm font-bold text-neon-cyan">
                          {item.finalPrice}
                        </span>
                      </div>
                      <ExternalLink className="w-4 h-4 text-white/30 group-hover:text-neon-pink transition-colors" />
                    </div>
                  </div>
                </a>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer */}
      {totalWishlistCount > items.length && (
        <div className="relative px-4 pb-4">
          <p className="text-xs text-white/40 font-mono text-center">
            Showing top 20 of {totalWishlistCount} wishlist items
          </p>
        </div>
      )}
    </div>
  );
}
