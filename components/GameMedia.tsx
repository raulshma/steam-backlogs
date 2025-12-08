"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { type GameDetails } from "@/lib/steam-client";
import { Image as ImageIcon, PlayCircle } from "lucide-react";
import { ViewTransition } from "react";

export function GameMedia({ game }: { game: GameDetails }) {
  const screenshots = game.screenshots || [];
  const movies = game.movies || [];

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
          const videoSrc =
            movie.mp4?.max ||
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
          <div
            key={shot.id}
            className="group relative aspect-video rounded-lg overflow-hidden border border-white/10 bg-black cursor-pointer"
          >
            <Image
              src={shot.path_thumbnail}
              alt={`Screenshot ${idx + 1}`}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110 opacity-70 group-hover:opacity-100"
              unoptimized
            />
          </div>
        ))}
      </div>
    </div>
  );
}
