import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, ChevronRight } from "lucide-react";
import { DiscoveryMediaCarousel } from "./DiscoveryMediaCarousel";
import type { DiscoveryGame } from "@/app/discovery/page";

interface DiscoveryItemProps {
  game: DiscoveryGame;
  steamId: string;
  mode?: "library" | "featured";
}

export function DiscoveryItem({ game, steamId, mode = "library" }: DiscoveryItemProps) {
  const details = game.details;
  
  if (!details) return null;

  const capsuleImage = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/library_600x900.jpg`;
  const headerImage = details.header_image;

  // Calculate hours played
  const hoursPlayed = Math.round(game.playtime_forever / 60);
  
  // Theme colors based on mode
  const accentColor = mode === "library" ? "neon-cyan" : "neon-magenta";
  const accentRgb = mode === "library" ? "0,255,255" : "255,0,255";

  return (
    <div className="h-full relative group">
      {/* Cyberpunk Frame/Container with Cut Corners */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-xl border border-white/5 z-0"
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 85%, 95% 100%, 0 100%)"
        }}
      />
      
      {/* Neon Border Accent */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
            clipPath: "polygon(0 0, 100% 0, 100% 85%, 95% 100%, 0 100%)",
            background: `linear-gradient(45deg, transparent 0%, rgba(${accentRgb},0.3) 100%)`,
            maskImage: "linear-gradient(#fff,#fff)",
            maskComposite: "exclude",
            padding: "1px" // simulates border width
        }}
      >
        <div className={`absolute inset-0 bg-linear-to-r from-transparent ${mode === "library" ? "via-neon-cyan/50" : "via-neon-magenta/50"} to-purple-500/50`} />
      </div>

      {/* Decorative Corner Markers */}
      <div className={`absolute top-0 left-0 w-20 h-20 border-t-2 border-l-2 z-20 pointer-events-none ${mode === "library" ? "border-neon-cyan/50" : "border-neon-magenta/50"}`} />
      <div className={`absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 z-20 pointer-events-none translate-x-0 translate-y-0 ${mode === "library" ? "border-neon-cyan/50" : "border-neon-magenta/50"}`} />

      {/* Background Image */}
      <div 
        className="absolute inset-0 -z-10 overflow-hidden"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 85%, 95% 100%, 0 100%)" }}
      >
        <Image
          src={details.background || details.background_raw || headerImage}
          alt=""
          fill
          className="object-cover opacity-30 blur-sm scale-105 group-hover:scale-110 transition-transform duration-700"
          unoptimized
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,#000_100%)] opacity-80" />
      </div>

      {/* Content Area - 2 Column Layout */}
      <div className="relative z-10 h-full flex overflow-hidden">
        {/* Left Column (30%) - Poster & Info */}
        <div className="w-[30%] p-8 flex flex-col border-r border-white/5 bg-black/20">
          {/* Tech Header */}
          <div className={`flex items-center justify-between mb-6 text-[10px] items-end font-mono tracking-widest uppercase ${mode === "library" ? "text-neon-cyan/60" : "text-neon-magenta/60"}`}>
            <span>ID: {game.appid}</span>
            <span>STATUS: ACTIVE</span>
          </div>

          {/* Poster */}
          <div 
            className="relative aspect-2/3 mb-6 group/poster perspective-normal"
          >
            <div 
                className="absolute inset-0 border border-white/10 z-10"
                style={{ clipPath: "polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)" }}
            />
            {/* Image (No Layout ID on image, only container) */}
            <div className="absolute inset-0 z-0">
              <Image
                src={capsuleImage}
                alt={game.name}
                fill
                className="object-cover transition-transform duration-500 group-hover/poster:scale-105"
                style={{ clipPath: "polygon(10% 0, 100% 0, 100% 90%, 90% 100%, 0 100%, 0 10%)" }}
                unoptimized
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = headerImage;
                }}
              />
            </div>
            
            {/* Price Badge - Cyberpunk */}
            <div className={`absolute -bottom-2 -right-2 z-20 bg-black/90 border px-4 py-2 flex items-center gap-2 transform skew-x-[-10deg] ${mode === "library" ? "border-neon-cyan" : "border-neon-magenta"}`}>
               {details.price_overview && details.price_overview.discount_percent > 0 && (
                <span className="text-neon-pink font-bold text-sm">
                  -{details.price_overview.discount_percent}%
                </span>
              )}
              <span className={`font-bold text-lg tracking-wider ${mode === "library" ? "text-neon-cyan" : "text-neon-magenta"}`}>
                {details.is_free ? "FREE" : details.price_overview?.final_formatted || "N/A"}
              </span>
            </div>
          </div>

          {/* Title */}
          <h1 className={`text-3xl font-bold font-display text-white mb-2 line-clamp-2 uppercase tracking-tight ${mode === "library" ? "drop-shadow-[0_0_10px_rgba(0,255,255,0.3)]" : "drop-shadow-[0_0_10px_rgba(255,0,255,0.3)]"}`}>
            {game.name}
          </h1>
          <div className={`h-1 w-20 mb-6 ${mode === "library" ? "bg-neon-cyan" : "bg-neon-magenta"}`} />

          {/* Stats - Grid Layout */}
          <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-8 font-mono text-xs">
            {game.isFromLibrary !== false ? (
              <div className="flex flex-col gap-1">
                  <span className="text-white/40 uppercase tracking-wider">Playtime</span>
                  <span className="text-white flex items-center gap-2">
                      <Clock className={`w-3 h-3 ${mode === "library" ? "text-neon-cyan" : "text-neon-magenta"}`} /> {hoursPlayed} HRS
                  </span>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                  <span className="text-white/40 uppercase tracking-wider">Reviews</span>
                  <span className={`flex items-center gap-2 ${mode === "library" ? "text-neon-cyan" : "text-neon-magenta"}`}>
                      ★ {details.recommendations?.total ? `${(details.recommendations.total / 1000).toFixed(1)}K` : "N/A"}
                  </span>
              </div>
            )}
            {details.metacritic && (
                <div className="flex flex-col gap-1">
                    <span className="text-white/40 uppercase tracking-wider">Metascore</span>
                    <span className={`flex items-center gap-2 font-bold ${
                        details.metacritic.score >= 75 ? "text-[#beee11]" :
                        details.metacritic.score >= 50 ? "text-yellow-400" : "text-red-500"
                    }`}>
                        [{details.metacritic.score}]
                    </span>
                </div>
            )}
            <div className="col-span-2 flex flex-col gap-1 mt-2">
                <span className="text-white/40 uppercase tracking-wider">Genre Data</span>
                <div className="flex flex-wrap gap-1">
                    {details.genres?.slice(0, 3).map((genre) => (
                        <span key={genre.id} className="text-[10px] px-1.5 py-0.5 border border-white/20 text-white/60 uppercase">
                            {genre.description}
                        </span>
                    ))}
                </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-auto space-y-3">
            <Link
              href={`/game/${game.appid}?steamId=${steamId}`}
              className="group relative block w-full py-4 text-center bg-transparent overflow-hidden"
            >
                {/* Button Tech Background */}
                <div className={`absolute inset-0 skew-x-[-20deg] border transition-all duration-300 ${mode === "library" 
                  ? "bg-neon-cyan/10 border-neon-cyan/50 group-hover:bg-neon-cyan" 
                  : "bg-neon-magenta/10 border-neon-magenta/50 group-hover:bg-neon-magenta"}`} />
                <span className={`relative z-10 font-bold uppercase tracking-widest group-hover:text-black transition-colors flex items-center justify-center gap-2 ${mode === "library" ? "text-neon-cyan" : "text-neon-magenta"}`}>
                    Initialize <ChevronRight className="w-4 h-4" />
                </span>
            </Link>
            
            <a
              href={`steam://nav/games/details/${game.appid}`}
              className="block w-full py-4 text-center bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all duration-300 font-mono text-xs uppercase tracking-widest text-white/60 mb-2"
            >
              :: Open in Steam ::
            </a>

            <a
              href={`https://store.steampowered.com/app/${game.appid}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-2 text-[10px] font-mono text-white/30 hover:text-white/50 transition-colors uppercase tracking-widest border-b border-transparent hover:border-white/20"
            >
              View Store Page
            </a>
          </div>
        </div>

        {/* Right Column (70%) - Media & Details */}
        <div className="w-[70%] flex flex-col overflow-hidden relative">
          {/* Decorative Grid Lines */}
          <div className="absolute top-0 bottom-0 left-0 w-px bg-white/5" />
          
          {/* Media Carousel */}
          <div className="shrink-0 h-[60%] p-4 pl-0">
             {/* Carousel Container Decoration */}
             <div className="h-full w-full relative" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 20px 100%, 0 calc(100% - 20px))" }}>
                <DiscoveryMediaCarousel game={game} />
             </div>
          </div>

          {/* Info Tabs / Description */}
          <div className="flex-1 overflow-auto p-8 pt-2">
            <div className="flex items-start gap-8">
                 <div className="flex-1">
                     <h3 className={`font-mono text-xs uppercase tracking-widest mb-4 flex items-center gap-2 ${mode === "library" ? "text-neon-cyan/50" : "text-neon-magenta/50"}`}>
                        <span className={`w-2 h-2 rounded-full animate-pulse ${mode === "library" ? "bg-neon-cyan" : "bg-neon-magenta"}`} />
                        System Analysis
                     </h3>
                     <div 
                        className="text-sm text-white/80 leading-relaxed font-light border-l-2 border-white/10 pl-4"
                        dangerouslySetInnerHTML={{ __html: details.short_description }}
                     />
                 </div>
                 
                 <div className="w-64 shrink-0 space-y-4 font-mono text-xs">
                    <div className="p-4 border border-white/10 bg-black/40 skew-x-[-5deg]">
                        <h4 className="text-white/40 uppercase mb-2 skew-x-[5deg]">Developer</h4>
                        <p className="text-neon-pink skew-x-[5deg]">{details.developers?.join(", ")}</p>
                    </div>
                    <div className="p-4 border border-white/10 bg-black/40 skew-x-[-5deg]">
                        <h4 className="text-white/40 uppercase mb-2 skew-x-[5deg]">Publisher</h4>
                        <p className="text-white skew-x-[5deg]">{details.publishers?.join(", ")}</p>
                    </div>
                    <div className="p-4 border border-white/10 bg-black/40 skew-x-[-5deg]">
                        <h4 className="text-white/40 uppercase mb-2 skew-x-[5deg]">Release Date</h4>
                        <p className="text-white skew-x-[5deg]">{details.release_date?.date}</p>
                    </div>
                 </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
