"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Calendar, Building2, Globe, Volume2, VolumeX } from "lucide-react";
import { type GameDetails } from "@/lib/steam-client";
import { cn } from "@/lib/utils";

export function GameHeader({ game }: { game: GameDetails }) {
  // Determine the best video source - check all available formats
  const movie = game.movies?.[0];
  
  // Try mp4/webm first (direct playback), then fall back to streaming formats
  const videoUrl = movie 
    ? (movie.mp4?.max || movie.mp4?.["480"] || movie.webm?.max || movie.webm?.["480"] || movie.hls_h264 || movie.dash_h264 || movie.dash_av1)
    : null;
  
  const isHLS = videoUrl?.includes('.m3u8') ?? false;
  
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isVideoReady, setIsVideoReady] = React.useState(false);
  const [videoError, setVideoError] = React.useState(false);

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
            // Video is visible - play it
            video.play().catch(e => console.log("Play prevented:", e));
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
            video.play().catch(e => console.log("Autoplay blocked:", e));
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

  return (
    <div className="relative w-full min-h-[80vh] lg:min-h-[85vh] flex flex-col justify-end overflow-hidden">
      {/* Background Media - Netflix Style Full Cover */}
      
      {/* Fallback image - always render at bottom layer */}
      <Image
        src={game.background_raw || game.header_image}
        alt={game.name}
        fill
        className={cn(
          "object-cover transition-opacity duration-1000 z-0",
          isVideoReady && !videoError ? "opacity-0" : "opacity-70"
        )}
        priority
        unoptimized
      />
      
      {/* Video Player - Native video element with HLS.js support */}
      {videoUrl && !videoError && (
        <video
          ref={videoRef}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          onCanPlay={handleVideoReady}
          onError={handleVideoError}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 z-1",
            isVideoReady ? "opacity-100" : "opacity-0"
          )}
        />
      )}
      
      {/* Netflix-style Gradients for content readability - above video */}
      <div className="absolute inset-0 z-2 pointer-events-none">
        {/* Bottom gradient - strong for content area */}
        <div className="absolute inset-0 bg-linear-to-t from-deep-bg via-deep-bg/90 via-20% to-transparent" />
        {/* Top vignette */}
        <div className="absolute inset-0 bg-linear-to-b from-deep-bg/60 via-transparent via-30% to-transparent" />
        {/* Left side gradient for text readability */}
        <div className="absolute inset-0 bg-linear-to-r from-deep-bg/80 via-deep-bg/40 via-40% to-transparent" />
      </div>

      {/* Cyberpunk Grid Overlay - subtle */}
      <div className="absolute inset-0 z-3 pointer-events-none bg-[linear-gradient(rgba(0,243,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.02)_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

      {/* Mute/Unmute Button - Netflix style */}
      {videoUrl && isVideoReady && !videoError && (
        <button
          onClick={toggleMute}
          className="absolute top-24 right-8 z-20 p-3 rounded-full border border-white/40 bg-black/30 backdrop-blur-sm text-white/80 hover:bg-white/20 hover:text-white transition-all group"
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 group-hover:scale-110 transition-transform" />
          ) : (
            <Volume2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
          )}
        </button>
      )}

      <div className="container mx-auto px-4 pb-12 relative z-10">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 text-neon-cyan hover:text-white transition-colors mb-8 group font-mono text-sm uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Library
        </Link>

        <div className="grid lg:grid-cols-[auto,1fr] gap-8 items-end">
          {/* Cover Art */}
          <div className="relative w-64 aspect-[2/3] clip-slant-right border-l-2 border-neon-cyan shadow-[0_0_30px_rgba(0,243,255,0.2)] hidden md:block">
            <Image
              src={game.header_image}
              alt={game.name}
              fill
              className="object-cover"
              unoptimized
            />
             <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-5xl md:text-7xl font-display font-black text-white tracking-tight uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                {game.name}
              </h1>
              <p className="mt-2 text-xl text-white/80 max-w-2xl font-light leading-relaxed">
                {game.short_description}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              {game.metacritic && (
                <div className="inline-flex items-center gap-2 clip-slant-right bg-black/40 border border-white/10 px-3 py-1.5">
                    <span className={cn("text-xl font-bold font-display", 
                        game.metacritic.score >= 80 ? "text-neon-cyan" : 
                        game.metacritic.score >= 60 ? "text-yellow-400" : "text-red-500"
                    )}>
                        {game.metacritic.score}
                    </span>
                    <span className="text-xs text-white/40 font-mono uppercase">Metascore</span>
                </div>
              )}
              
              <div className="flex flex-wrap gap-2">
                {game.genres?.map((genre) => (
                  <span key={genre.id} className="px-3 py-1 text-xs font-mono uppercase tracking-wider text-neon-magenta border border-neon-magenta/30 bg-neon-magenta/5 clip-slant-right">
                    {genre.description}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-mono uppercase tracking-widest text-white/60 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-neon-cyan" />
                    {game.release_date.date}
                </div>
                <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-neon-cyan" />
                    {game.developers.join(", ")}
                </div>
                {game.website && (
                    <a href={game.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors">
                        <Globe className="w-4 h-4 text-neon-cyan" />
                        Website
                    </a>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
