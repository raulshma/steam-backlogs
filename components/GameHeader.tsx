"use client";

import * as React from "react";
import Image from "next/image";
import { ViewTransitionLink } from "@/components/ViewTransitionLink";
import { ArrowLeft, Calendar, Building2, Volume2, VolumeX, Play, Pause } from "lucide-react";
import { type GameDetails } from "@/lib/steam-client";
import { cn } from "@/lib/utils";

interface GameHeaderProps {
  game: GameDetails;
  steamId?: string;
}

export function GameHeader({ game, steamId }: GameHeaderProps) {
  // Determine the best video source - check all available formats
  const movie = game.movies?.[0];
  
  // Try mp4/webm first (direct playback), then fall back to streaming formats
  const videoUrl = movie 
    ? (movie.mp4?.max || movie.mp4?.["480"] || movie.webm?.max || movie.webm?.["480"] || movie.hls_h264 || movie.dash_h264 || movie.dash_av1)
    : null;
  
  const isHLS = videoUrl?.includes('.m3u8') ?? false;
  
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [isVideoReady, setIsVideoReady] = React.useState(false);
  const [videoError, setVideoError] = React.useState(false);
  const userManualPause = React.useRef(false);

  // Initialize preference on mount
  React.useEffect(() => {
    try {
        const saved = localStorage.getItem("steam_backlogs_autoplay");
        if (saved === "false") {
            userManualPause.current = true;
            setIsPlaying(false);
        }
    } catch (e) {
        // Ignore localStorage errors
    }
  }, []);

  // Debug logging
  React.useEffect(() => {
    if (movie) {
      console.log("Movie data:", {
        id: movie.id,
        name: movie.name,
        mp4: movie.mp4,
        webm: movie.webm,
        hls_h264: movie.hls_h264,
        dash_h264: movie.dash_h264,
        dash_av1: movie.dash_av1,
      });
    }
    console.log("Selected video URL:", videoUrl);
    console.log("Is HLS stream:", isHLS);
  }, [videoUrl, movie, isHLS]);

  // Intersection Observer for visibility-based playback
  React.useEffect(() => {
    if (!videoRef.current) return;
    
    const video = videoRef.current;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Video is visible - play it if not manually paused
            if (!userManualPause.current) {
                video.play().catch(e => console.log("Play prevented:", e));
            }
          } else {
            // Video is out of view - pause it
            video.pause();
          }
        });
      },
      {
        threshold: 0.1, // Trigger when 10% of video is visible
        rootMargin: '100px 0px', // Start playing a bit before video comes into view
      }
    );
    
    observer.observe(video);
    
    return () => {
      observer.disconnect();
    };
  }, []);

  // Initialize HLS.js for .m3u8 streams
  React.useEffect(() => {
    if (!videoUrl || !videoRef.current) return;
    
    const video = videoRef.current;
    
    // For non-HLS URLs, just set the src directly
    if (!isHLS) {
      video.src = videoUrl;
      return;
    }
    
    // For HLS streams, use hls.js
    const initHLS = async () => {
      try {
        const Hls = (await import('hls.js')).default;
        
        if (Hls.isSupported()) {
          console.log("HLS.js is supported, initializing...");
          const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true,
          });
          
          hls.loadSource(videoUrl);
          hls.attachMedia(video);
          
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            console.log("HLS manifest parsed, starting playback");
            if (!userManualPause.current) {
                video.play().catch(e => console.log("Autoplay blocked:", e));
            }
          });
          
          hls.on(Hls.Events.ERROR, (_event: string, data: { fatal: boolean }) => {
            console.error("HLS error:", data);
            if (data.fatal) {
              setVideoError(true);
            }
          });
          
          return () => {
            hls.destroy();
          };
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          // Native HLS support (Safari)
          console.log("Using native HLS support");
          video.src = videoUrl;
        } else {
          console.error("HLS not supported");
          setVideoError(true);
        }
      } catch (error) {
        console.error("Error initializing HLS:", error);
        setVideoError(true);
      }
    };
    
    initHLS();
  }, [videoUrl, isHLS]);

  const handleVideoReady = () => {
    console.log("Video ready to play");
    setIsVideoReady(true);
  };

  const handleVideoError = () => {
    console.error("Video playback error");
    setVideoError(true);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
        if (videoRef.current.paused) {
            videoRef.current.play();
            userManualPause.current = false;
            localStorage.setItem("steam_backlogs_autoplay", "true");
        } else {
            videoRef.current.pause();
            userManualPause.current = true;
            localStorage.setItem("steam_backlogs_autoplay", "false");
        }
    }
  };

  return (
    <div className="relative w-full h-[60vh] lg:h-[70vh] flex flex-col justify-end overflow-hidden group">
      {/* Background Media - Netflix Style Full Cover */}
      
      {/* Media Wrapper for View Transition */}
      <div className="absolute inset-0" style={{ viewTransitionName: `game-image-${game.steam_appid}` } as React.CSSProperties}>
        {/* Fallback image - always render at bottom layer */}
        <Image
          src={game.background_raw || game.header_image}
          alt={game.name}
          fill
          className={cn(
            "object-cover transition-opacity duration-1000 z-0",
            isVideoReady && !videoError && isPlaying ? "opacity-0" : "opacity-70"
          )}
          priority
          unoptimized
        />
        
        {/* Video Player - Native video element with HLS.js support */}
        {videoUrl && !videoError && (
          <video
            ref={videoRef}
            // Removed autoPlay to allow manual control & preference respect
            loop
            muted={isMuted}
            playsInline
            onCanPlay={handleVideoReady}
            onError={handleVideoError}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 z-1",
              isVideoReady && isPlaying ? "opacity-100" : "opacity-0"
            )}
          />
        )}
      </div>
      
      {/* Netflix-style Gradients for content readability - above video */}
      <div className="absolute inset-0 z-2 pointer-events-none">
        {/* Bottom gradient - strong for content area */}
        <div className="absolute inset-0 bg-linear-to-t from-deep-bg via-deep-bg/60 via-40% to-transparent" />
        {/* Top vignette */}
        <div className="absolute inset-0 bg-linear-to-b from-deep-bg/80 via-transparent via-30% to-transparent" />
      </div>

      {/* Cyberpunk Grid Overlay - subtle */}
      <div className="absolute inset-0 z-3 pointer-events-none bg-[linear-gradient(rgba(0,243,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.02)_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

      {/* Navigation & Actions */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <ViewTransitionLink 
            href={steamId ? `/profile/${steamId}` : "/"}
            className="inline-flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-white/80 hover:text-white hover:bg-black/60 hover:border-white/30 transition-all group font-mono text-xs uppercase tracking-widest"
        >
            <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
            Back to Library
        </ViewTransitionLink>
        
        <div className="flex gap-2">
            {/* Play/Pause Button */}
            {videoUrl && isVideoReady && !videoError && (
                <button
                    onClick={togglePlay}
                    className="p-3 rounded-full border border-white/20 bg-black/30 backdrop-blur-md text-white/80 hover:bg-white/10 hover:text-white transition-all group"
                    aria-label={isPlaying ? "Pause" : "Play"}
                >
                    {isPlaying ? (
                        <Pause className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    ) : (
                        <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    )}
                </button>
            )}

            {/* Mute/Unmute Button */}
            {videoUrl && isVideoReady && !videoError && (
                <button
                onClick={toggleMute}
                className="p-3 rounded-full border border-white/20 bg-black/30 backdrop-blur-md text-white/80 hover:bg-white/10 hover:text-white transition-all group"
                aria-label={isMuted ? "Unmute" : "Mute"}
                >
                {isMuted ? (
                    <VolumeX className="w-5 h-5 group-hover:scale-110 transition-transform" />
                ) : (
                    <Volume2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                )}
                </button>
            )}
        </div>
      </div>

      <div className="container mx-auto px-4 pb-12 relative z-10">
        <div className="max-w-4xl space-y-4">
            {/* Title Block */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                 {game.genres?.map((genre) => (
                   <span key={genre.id} className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-neon-cyan border border-neon-cyan/20 bg-neon-cyan/5 rounded backdrop-blur-sm">
                     {genre.description}
                   </span>
                 )).slice(0, 3)}
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black text-white tracking-tighter uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] leading-[0.9]">
                {game.name}
              </h1>
            </div>
            
             <div className="flex items-center gap-6">
                 {game.metacritic && (
                    <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg px-3 py-1.5">
                        <span className={cn("text-2xl font-bold font-display", 
                            game.metacritic.score >= 80 ? "text-neon-cyan" : 
                            game.metacritic.score >= 60 ? "text-yellow-400" : "text-red-500"
                        )}>
                            {game.metacritic.score}
                        </span>
                        <div className="flex flex-col leading-none">
                            <span className="text-[10px] text-white/40 font-mono uppercase">Metascore</span>
                            <span className="text-[10px] text-white/60 font-bold">Critic Rating</span>
                        </div>
                    </div>
                 )}
                 
                 <div className="h-8 w-px bg-white/10" />

                 <div className="flex gap-4 text-xs font-mono uppercase tracking-widest text-white/60">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-neon-cyan" />
                        {game.release_date.date}
                    </div>
                     <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-neon-cyan" />
                        {game.developers[0]}
                    </div>
                </div>


            </div>
        </div>
      </div>
    </div>
    
  );
}
