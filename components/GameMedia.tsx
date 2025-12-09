"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { type GameDetails } from "@/lib/steam-client";
import { Image as ImageIcon, PlayCircle, X } from "lucide-react";
import { ViewTransition } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

export function GameMedia({ game }: { game: GameDetails }) {
  const screenshots = game.screenshots || [];
  const movies = game.movies || [];
  const [selectedScreenshot, setSelectedScreenshot] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Zoom implementation
  const [zoomState, setZoomState] = React.useState<{
    x: number;
    y: number;
    mouseX: number;
    mouseY: number;
    width: number;
    height: number;
    show: boolean;
  } | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setZoomState({
      x,
      y,
      mouseX: e.clientX,
      mouseY: e.clientY,
      width: rect.width,
      height: rect.height,
      show: true,
    });
  };

  const handleMouseLeave = () => {
    setZoomState((prev) => (prev ? { ...prev, show: false } : null));
  };


  if (screenshots.length === 0 && movies.length === 0) return null;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6 px-4 pt-4">
        <ImageIcon className="text-neon-cyan w-5 h-5" />
        <h2 className="text-sm font-display font-bold text-white uppercase tracking-widest">
          Visual Archive
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-4 pb-4 overflow-y-auto max-h-[500px] scrollbar-hide">
        {/* Movies first */}
        {movies.slice(0, 4).map((movie) => {
          // Steam now uses HLS/DASH streaming formats instead of direct mp4/webm
          const videoSrc =
            movie.hls_h264 ||  // HLS is widely supported
            movie.dash_h264 || // DASH H.264 fallback
            movie.mp4?.max ||  // Legacy mp4 (if still available)
            movie.mp4?.["480"] ||
            movie.webm?.max ||
            movie.webm?.["480"] ||
            "";
          const movieUrl = `/game/${game.steam_appid}/movie/${movie.id}?src=${encodeURIComponent(videoSrc)}&name=${encodeURIComponent(movie.name)}&thumbnail=${encodeURIComponent(movie.thumbnail)}`;

          return (
            <Link
              key={`movie-${movie.id}`}
              href={movieUrl}
              className="block aspect-video relative group rounded-lg overflow-hidden border border-white/10 bg-black"
            >
             <ViewTransition name={`movie-card-${movie.id}`}>
              <div className="w-full h-full relative">
                <Image
                    src={movie.thumbnail}
                    alt={movie.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110 opacity-70 group-hover:opacity-100"
                    unoptimized
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-neon-cyan/20 border border-neon-cyan backdrop-blur flex items-center justify-center group-hover:scale-110 transition-transform">
                    <PlayCircle className="w-4 h-4 text-neon-cyan fill-current" />
                    </div>
                </div>
              </div>
             </ViewTransition>
            </Link>
          );
        })}

        {/* Screenshots */}
        {screenshots.slice(0, 8).map((shot, idx) => (
          <motion.div
            key={shot.id}
            layoutId={`screenshot-${shot.id}`}
            className="group relative aspect-video rounded-lg overflow-hidden border border-white/10 bg-black cursor-pointer"
            onClick={() => {
                setSelectedScreenshot(shot.path_full);
                setZoomState(null);
            }}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <Image
              src={shot.path_thumbnail}
              alt={`Screenshot ${idx + 1}`}
              fill
              className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              unoptimized
            />
          </motion.div>
        ))}
      </div>

      {/* Fullscreen Image Modal with Portal and Transitions */}
      {mounted && createPortal(
        <AnimatePresence>
          {selectedScreenshot && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-100 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 cursor-none"
                onClick={() => setSelectedScreenshot(null)}
            >
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative w-full h-full max-w-7xl max-h-[90vh] overflow-hidden rounded-lg cursor-crosshair"
                    onClick={(e) => e.stopPropagation()}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                >
                    <Image
                        src={selectedScreenshot}
                        alt="Full size screenshot"
                        fill
                        className="object-contain pointer-events-none"
                        quality={100}
                        unoptimized
                    />
                    
                    {/* Magnifier Lens */}
                    <AnimatePresence>
                        {zoomState?.show && (
                            <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                className="fixed pointer-events-none z-110 rounded-full border-2 border-neon-cyan shadow-[0_0_20px_rgba(0,243,255,0.3)] bg-black overflow-hidden"
                                style={{
                                    width: 200,
                                    height: 200,
                                    left: zoomState.mouseX + 20, // Offset to right
                                    top: zoomState.mouseY - 220, // Offset to top (height + 20px padding)
                                    backgroundImage: `url(${selectedScreenshot})`,
                                    backgroundSize: `${zoomState.width * 5}px ${zoomState.height * 5}px`,
                                    backgroundPositionX: `${100 - zoomState.x * 5}px`,
                                    backgroundPositionY: `${100 - zoomState.y * 5}px`,
                                    backgroundRepeat: 'no-repeat'
                                }}
                            />
                        )}
                    </AnimatePresence>

                    <button 
                        onClick={() => setSelectedScreenshot(null)}
                        className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-neon-cyan/20 text-white border border-white/20 hover:border-neon-cyan rounded-full transition-all group z-120"
                    >
                        <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    </button>
                </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
