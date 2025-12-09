"use client";

import * as React from "react";
import { Play } from "lucide-react";
import Hls from "hls.js";

// Define ref type
export type DiscoveryVideoPlayerRef = HTMLVideoElement;

interface DiscoveryVideoPlayerProps {
  src: {
    hls?: string;
    mp4?: string;
  };
  poster?: string;
  isMuted: boolean;
  autoPlay?: boolean;
  className?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onClick?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onLoadedMetadata?: (duration: number) => void;
}

export const DiscoveryVideoPlayer = React.forwardRef<DiscoveryVideoPlayerRef, DiscoveryVideoPlayerProps>(({
  src,
  poster,
  isMuted,
  autoPlay = false,
  className,
  onPlay,
  onPause,
  onClick,
  onTimeUpdate,
  onLoadedMetadata,
}, ref) => {
  const internalRef = React.useRef<HTMLVideoElement>(null);
  const hlsRef = React.useRef<Hls | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(autoPlay);

  // Merge refs
  React.useImperativeHandle(ref, () => internalRef.current!, []);
  const videoRef = internalRef;

  // Sync internal playing state with video events
  const handlePlay = React.useCallback(() => {
    setIsPlaying(true);
    onPlay?.();
  }, [onPlay]);

  const handlePause = React.useCallback(() => {
    setIsPlaying(false);
    onPause?.();
  }, [onPause]);

  const handleTimeUpdate = React.useCallback(() => {
    if (videoRef.current) {
      onTimeUpdate?.(videoRef.current.currentTime, videoRef.current.duration);
    }
  }, [onTimeUpdate]);

  const handleLoadedMetadata = React.useCallback(() => {
    if (videoRef.current) {
      onLoadedMetadata?.(videoRef.current.duration);
    }
  }, [onLoadedMetadata]);

  // HLS and Source Setup
  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (src.hls && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src.hls);
      hls.attachMedia(video);
      hlsRef.current = hls;
    } else if (src.mp4) {
      video.src = src.mp4;
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [src.hls, src.mp4]);

  // Handle Mute
  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Handle AutoPlay
  React.useEffect(() => {
    if (autoPlay && videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay play failed, likely due to browser policy
        setIsPlaying(false);
      });
    }
  }, [autoPlay]);

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        className={className}
        poster={poster}
        muted={isMuted}
        playsInline
        onPlay={handlePlay}
        onPause={handlePause}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onClick={onClick}
      />
      
      {/* Play Overlay */}
      {!isPlaying && (
        <div 
          className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/30 transition-opacity hover:bg-black/20"
          onClick={() => {
            videoRef.current?.play();
            onClick?.();
          }}
        >
          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:scale-110 transition-transform shadow-lg">
            <Play className="w-10 h-10 text-white ml-1" />
          </div>
        </div>
      )}
    </div>
  );
});

DiscoveryVideoPlayer.displayName = "DiscoveryVideoPlayer";
