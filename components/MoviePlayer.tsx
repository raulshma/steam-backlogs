"use client";

import Link from "next/link";
import { ViewTransition, useCallback, useEffect, useRef, useState } from "react";
import { X, Volume2, VolumeX, Maximize, Pause, Play } from "lucide-react";
import { motion } from "framer-motion";
import Hls from "hls.js";

interface MoviePlayerProps {
  appid: string;
  movieId: string;
  src: string;
  name: string;
  thumbnail: string;
}

export function MoviePlayer({ appid, movieId, src, name, thumbnail }: MoviePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeLinkRef = useRef<HTMLAnchorElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(() => {
    // Load mute state from localStorage, default to true if not set
    if (typeof window !== 'undefined') {
      const savedMute = localStorage.getItem('moviePlayerMuted');
      return savedMute !== null ? savedMute === 'true' : true;
    }
    return true;
  });
  const [showControls, setShowControls] = useState(true);

  const gameUrl = `/game/${appid}`;

  // Ensure video plays on mount
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.play().catch((error) => {
        console.error("Video autoplay failed:", error);
        setIsPlaying(false);
      });
    }
  }, []);

  // Initialize HLS.js for HLS streams
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    // Check if this is an HLS stream (.m3u8)
    const isHLS = src.includes('.m3u8');
    
    if (isHLS) {
      // Check if HLS.js is supported
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
        });
        
        hls.loadSource(src);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('HLS manifest loaded, playing video');
          video.play().catch(error => {
            console.error('HLS autoplay failed:', error);
            setIsPlaying(false);
          });
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS error:', data);
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                console.error('Fatal network error, trying to recover');
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                console.error('Fatal media error, trying to recover');
                hls.recoverMediaError();
                break;
              default:
                console.error('Fatal error, destroying HLS');
                hls.destroy();
                break;
            }
          }
        });

        return () => {
          hls.destroy();
        };
      }
      // For Safari which supports HLS natively
      else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
        video.play().catch(error => {
          console.error('Native HLS playback failed:', error);
          setIsPlaying(false);
        });
      }
    }
  }, [src]);


  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, []);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setShowControls(false), 3000);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Programmatically click the Link to trigger view transition
        closeLinkRef.current?.click();
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "m") {
        setIsMuted((m) => !m);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay]);

  // Persist mute state to localStorage
  useEffect(() => {
    localStorage.setItem('moviePlayerMuted', String(isMuted));
  }, [isMuted]);

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black z-50 flex items-center justify-center"
    >
      {/* Video Container */}
      <ViewTransition name={`movie-card-${movieId}`}>
        <div className="relative w-full h-full">
          <video
            ref={videoRef}
            src={src?.includes('.m3u8') ? undefined : (src || undefined)}
            poster={thumbnail}
            autoPlay
            muted={isMuted}
            className="w-full h-full object-contain"
            onClick={togglePlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={(e) => {
              console.error("Video error:", e);
              console.error("Video src:", src);
              console.error("Error details:", videoRef.current?.error);
            }}
            onLoadedData={() => {
              console.log("Video loaded successfully:", src);
            }}
          />
        </div>
      </ViewTransition>

      {/* Controls Overlay */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 pointer-events-none"
      >
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-linear-to-b from-black/80 to-transparent pointer-events-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-display font-bold text-white uppercase tracking-widest">
              {name}
            </h1>
            <Link
              ref={closeLinkRef}
              href={gameUrl}
              className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-neon-cyan/20 border border-white/20 hover:border-neon-cyan transition-all clip-slant-right cursor-pointer"
            >
              <X className="w-5 h-5 text-white" />
            </Link>
          </div>
        </div>

        {/* Center Play/Pause */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
            <button
              onClick={togglePlay}
              className="w-20 h-20 rounded-full bg-neon-cyan/20 border-2 border-neon-cyan backdrop-blur flex items-center justify-center hover:scale-110 transition-transform shadow-[0_0_40px_rgba(0,243,255,0.5)]"
            >
              <Play className="w-10 h-10 text-neon-cyan fill-current ml-1" />
            </button>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-linear-to-t from-black/80 to-transparent pointer-events-auto">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={togglePlay}
              className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-neon-cyan/20 border border-white/20 hover:border-neon-cyan transition-all"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-white" />
              ) : (
                <Play className="w-5 h-5 text-white fill-current" />
              )}
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-neon-cyan/20 border border-white/20 hover:border-neon-cyan transition-all"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-white" />
              ) : (
                <Volume2 className="w-5 h-5 text-white" />
              )}
            </button>

            <button
              onClick={toggleFullscreen}
              className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-neon-cyan/20 border border-white/20 hover:border-neon-cyan transition-all"
            >
              <Maximize className="w-5 h-5 text-white" />
            </button>
          </div>

          <p className="text-center text-xs text-white/40 mt-4 font-mono">
            Press SPACE to play/pause • M to mute • ESC to close
          </p>
        </div>
      </motion.div>
    </div>
  );
}
