"use client";

import * as React from "react";
import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { type GameDetails } from "@/lib/steam-client";
import { Image as ImageIcon, PlayCircle } from "lucide-react";
import { motion } from "framer-motion";

export function GameMedia({ game }: { game: GameDetails }) {
  const screenshots = game.screenshots || [];
  const movies = game.movies || [];

  if (screenshots.length === 0 && movies.length === 0) return null;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-white uppercase tracking-widest flex items-center gap-3">
        <ImageIcon className="text-white/60 w-6 h-6" />
        Visual Archive
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Movies first */}
        {movies.slice(0, 3).map((movie) => {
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
              className="block"
            >
              <ViewTransition name={`movie-card-${movie.id}`}>
                <div
                  className="group relative aspect-video clip-slant-right overflow-hidden border border-neon-cyan/20 bg-black cursor-pointer"
                >
                  <Image
                    src={movie.thumbnail}
                    alt={movie.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-neon-cyan/20 border border-neon-cyan backdrop-blur flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(0,243,255,0.4)]">
                      <PlayCircle className="w-6 h-6 text-neon-cyan fill-current" />
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-linear-to-t from-black to-transparent">
                    <span className="text-xs font-mono uppercase tracking-wider text-white/80">
                      {movie.name}
                    </span>
                  </div>
                </div>
              </ViewTransition>
            </Link>
          );
        })}

        {/* Screenshots */}
        {screenshots.slice(0, 6).map((shot, idx) => (
          <motion.div
            key={shot.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (movies.length + idx) * 0.1 }}
            className="group relative aspect-video clip-slant-right overflow-hidden border border-white/10 bg-black"
          >
            <Image
              src={shot.path_thumbnail}
              alt={`Screenshot ${idx + 1}`}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
              unoptimized
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
