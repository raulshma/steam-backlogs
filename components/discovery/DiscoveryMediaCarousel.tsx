"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, Pause, Volume2, VolumeX, Maximize, X } from "lucide-react";
import { createPortal } from "react-dom";
import type { DiscoveryGame } from "@/app/discovery/page";
import { DiscoveryVideoPlayer, DiscoveryVideoPlayerRef } from "./DiscoveryVideoPlayer";

interface DiscoveryMediaCarouselProps {
  game: DiscoveryGame;
}

interface MediaItem {
  type: "screenshot" | "movie";
  id: string;
  thumbnail: string;
  full?: string;
  webm?: string;
  mp4?: string;
  hls?: string;
  name?: string;
}

export function DiscoveryMediaCarousel({ game }: DiscoveryMediaCarouselProps) {
  const details = game.details;
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const videoRef = React.useRef<DiscoveryVideoPlayerRef>(null);
  const controlsTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // Combine screenshots and movies
  const mediaItems: MediaItem[] = React.useMemo(() => {
    if (!details) return [];
    const items: MediaItem[] = [];

    // Add movies first
    details.movies?.forEach((movie) => {
      items.push({
        type: "movie",
        id: String(movie.id),
        thumbnail: movie.thumbnail,
        webm: movie.webm?.max || movie.webm?.["480"],
        mp4: movie.mp4?.max || movie.mp4?.["480"],
        hls: movie.hls_h264,
        name: movie.name,
      });
    });

    // Add screenshots
    details.screenshots?.forEach((screenshot) => {
      items.push({
        type: "screenshot",
        id: String(screenshot.id),
        thumbnail: screenshot.path_thumbnail,
        full: screenshot.path_full,
      });
    });

    return items;
  }, [details]);

  const currentItem = mediaItems[currentIndex];

  // Navigation
  const goToPrev = React.useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((i) => (i > 0 ? i - 1 : mediaItems.length - 1));
  }, [mediaItems.length]);

  const goToNext = React.useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((i) => (i < mediaItems.length - 1 ? i + 1 : 0));
  }, [mediaItems.length]);

  const handleTimeUpdate = React.useCallback((time: number, totalDuration: number) => {
    setCurrentTime(time);
    if (!Number.isNaN(totalDuration) && totalDuration > 0) {
      setDuration(totalDuration);
    }
  }, []);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    console.log("Setting time", time, videoRef.current);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // Video controls
  const toggleMute = React.useCallback(() => {
    setIsMuted(!isMuted);
  }, [isMuted]);

  // Robust control visibility management
  React.useEffect(() => {
    if (!isPlaying) {
      // If paused, always show controls and clear any hide timer
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = null;
      }
    } else {
      // If playing, start the hide timer
      setShowControls(true);
      
      // Clear existing timer
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  }, [isPlaying]); // Re-run when play state changes

  const resetControlsTimeout = React.useCallback(() => {
    // Always show controls when interacting
    setShowControls(true);
    
    // Clear existing timer
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }

    // Only set auto-hide if we are currently playing
    if (isPlaying) {
        controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        }, 3000);
    }
  }, [isPlaying]);

  const thumbnailContainerRef = React.useRef<HTMLDivElement>(null);

  const scrollThumbnails = (direction: 'left' | 'right') => {
    if (thumbnailContainerRef.current) {
        const scrollAmount = 200;
        thumbnailContainerRef.current.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth'
        });
    }
  };

  const handleContainerClick = () => {
    if (!showControls) {
      resetControlsTimeout();
    }
  };

  // Fullscreen video player
  const renderFullscreenVideo = () => {
    if (!isFullscreen || currentItem?.type !== "movie") return null;

    return createPortal(
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-9999 bg-black flex items-center justify-center"
        onClick={() => setIsFullscreen(false)}
        onMouseMove={resetControlsTimeout}
      >
        <DiscoveryVideoPlayer
            src={{ hls: currentItem.hls, mp4: currentItem.mp4 }}
            poster={currentItem.thumbnail}
            isMuted={isMuted}
            autoPlay={true}
            className="max-w-full max-h-full"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
        />
        
        {/* Fullscreen Controls */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-end justify-center pb-8 pointer-events-none"
            >
              <div 
                  className="flex items-center gap-4 px-6 py-3 rounded-full bg-black/60 backdrop-blur-md pointer-events-auto"
                  onClick={(e) => e.stopPropagation()}
              >
                <button onClick={toggleMute} className="text-white hover:text-neon-cyan transition-colors">
                  {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
                <button onClick={() => setIsFullscreen(false)} className="text-white hover:text-neon-cyan transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>,
      document.body
    );
  };

  // Early returns after all hooks
  if (!details) {
    return (
      <div className="h-full rounded-xl bg-white/5 flex items-center justify-center">
        <p className="text-white/40">No game details</p>
      </div>
    );
  }

  if (mediaItems.length === 0) {
    return (
      <div className="h-full rounded-xl bg-white/5 flex items-center justify-center">
        <p className="text-white/40">No media available</p>
      </div>
    );
  }

  return (
    <>
      <div 
        className="relative h-full bg-black/40 border border-white/10 group overflow-visible" // Removed rounded-xl, overflow-hidden -> overflow-visible to fix cutoff if needed, or ensure parent handles it. 
        style={{
            clipPath: "polygon(0 0, 100% 0, 100% 85%, 95% 100%, 0 100%)" // Cyberpunk angled bottom-right
        }}
        onMouseMove={resetControlsTimeout}
        onClick={handleContainerClick}
      >
        {/* Cyberpunk Decor Borders */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-neon-cyan z-20" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-neon-pink z-20" />
        {/* Main Display */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            {currentItem.type === "screenshot" ? (
              <Image
                src={currentItem.full || currentItem.thumbnail}
                alt="Screenshot"
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="relative w-full h-full">
                <DiscoveryVideoPlayer
                    ref={videoRef}
                    src={{ hls: currentItem.hls, mp4: currentItem.mp4 }}
                    poster={currentItem.thumbnail}
                    isMuted={isMuted}
                    autoPlay={false}
                    className="w-full h-full object-cover"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={(d) => setDuration(d)}
                />

                {/* Video Controls Overlay */}
                <AnimatePresence>
                  {showControls && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute bottom-0 left-0 right-0 p-4 bg-linear-to-t from-black/80 to-transparent pointer-events-none z-30"
                    >
                      {/* Seek Bar */}
                      <div className="flex items-center gap-2 w-full mb-2 pointer-events-auto">
                        <span className="text-xs text-white/70 font-mono w-10 text-right">{formatTime(currentTime)}</span>
                        <input
                          type="range"
                          min={0}
                          max={duration}
                          step={0.1}
                          value={currentTime}
                          onChange={handleSeek}
                          className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neon-cyan"
                        />
                        <span className="text-xs text-white/70 font-mono w-10">{formatTime(duration)}</span>
                      </div>

                      <div className="flex items-center justify-between pointer-events-auto">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              if (videoRef.current) {
                                if (isPlaying) {
                                  videoRef.current.pause();
                                } else {
                                  videoRef.current.play();
                                }
                              }
                            }} 
                            className="text-white hover:text-neon-cyan"
                          >
                            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                          </button>
                          <button onClick={toggleMute} className="text-white hover:text-neon-cyan">
                            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                          </button>
                        </div>
                        <button onClick={() => setIsFullscreen(true)} className="text-white hover:text-neon-cyan">
                          <Maximize className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        {mediaItems.length > 1 && (
          <>
            <button
              onClick={goToPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70 z-10"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70 z-10"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </>
        )}

        {/* Thumbnail Strip */}
        <AnimatePresence>
        {showControls && (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
                className={`absolute bottom-0 left-0 right-0 p-4 bg-linear-to-t from-black/90 to-transparent z-10 transition-transform duration-300 ${isPlaying ? '-translate-y-16' : 'translate-y-0'}`}
            >
                <div className="flex items-center justify-center gap-2">
                    {/* Left Scroll Button */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); scrollThumbnails('left'); }}
                        className="p-1 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5 text-white/70" />
                    </button>

                    <div 
                        ref={thumbnailContainerRef}
                        className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide max-w-[80%]"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {mediaItems.map((item, index) => (
                        <button
                            key={item.id}
                            onClick={(e) => {
                            e.stopPropagation();
                            setIsPlaying(false);
                            setCurrentIndex(index);
                            }}
                            className={`relative shrink-0 w-24 h-16 overflow-hidden transition-all border border-white/10 ${
                            index === currentIndex 
                                ? "ring-1 ring-neon-cyan scale-105 z-10" 
                                : "opacity-60 hover:opacity-100 hover:border-neon-teal/50"
                            }`}
                            style={{
                                clipPath: "polygon(10% 0, 100% 0, 100% 100%, 0 100%, 0 20%)" // Angled thumbnail
                            }}
                        >
                            <Image
                            src={item.thumbnail}
                            alt=""
                            fill
                            className="object-cover"
                            unoptimized
                            />
                            {item.type === "movie" && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <Play className="w-4 h-4 text-white" />
                            </div>
                            )}
                        </button>
                        ))}
                    </div>

                    {/* Right Scroll Button */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); scrollThumbnails('right'); }}
                        className="p-1 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <ChevronRight className="w-5 h-5 text-white/70" />
                    </button>
                </div>
            </motion.div>
        )}
        </AnimatePresence>

        {/* Type Indicator */}
        <div className="absolute top-0 left-0 px-3 py-1 bg-black/60 border-r border-b border-neon-cyan/50 backdrop-blur-sm text-xs text-neon-cyan uppercase tracking-wider z-20 font-bold">
          {currentItem.type === "movie" ? "Video" : "Screenshot"} <span className="text-white">|</span> {currentIndex + 1} / {mediaItems.length}
        </div>
      </div>

      {/* Fullscreen Portal */}
      <AnimatePresence>
        {renderFullscreenVideo()}
      </AnimatePresence>
    </>
  );
}
