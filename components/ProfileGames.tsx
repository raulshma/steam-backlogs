"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ViewTransitionLink } from "@/components/ViewTransitionLink";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Gamepad2, Flame, Sparkles, ArrowUpAZ, TimerReset, ListFilter, ExternalLink, RefreshCw, LayoutGrid, Rows, Tag, ChevronLeft, ChevronRight, BarChart3, Share2, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import { type OwnedGame, type PlayerSummary, type ProfileItemsEquipped } from "@/lib/steam-client";
import { refreshSteamData, getGamePrices } from "@/app/actions";
import { GameRecommendations } from "@/components/GameRecommendations";
import { WishlistDiscounts } from "@/components/WishlistDiscounts";

interface ProfileGamesProps {
  player: PlayerSummary;
  games: OwnedGame[];
  steamId: string;
  profileItems: ProfileItemsEquipped | null;
}

type SortKey = "recent" | "total" | "name";

type GameViewModel = {
  appid: number;
  name: string;
  logoUrl?: string;
  playtimeHours: number;
  playtimeRecentHours: number;
  lastPlayed?: number;
};

function toHours(minutes = 0) {
  return Math.round((minutes / 60) * 10) / 10;
}

function buildGameView(game: OwnedGame): GameViewModel | null {
  if (!game.appid || !game.name) return null;
  return {
    appid: game.appid,
    name: game.name,
    logoUrl: `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_600x900.jpg`,
    playtimeHours: toHours(game.playtime_forever ?? 0),
    playtimeRecentHours: toHours(game.playtime_2weeks ?? 0),
    lastPlayed: game.rtime_last_played,
  };
}

export function ProfileGames({ player, games, steamId, profileItems }: ProfileGamesProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [sortKey, setSortKey] = React.useState<SortKey>("total");
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [view, setView] = React.useState<"grid" | "table">("grid");
  const [prices, setPrices] = React.useState<Record<number, string>>({});
  const [currentPage, setCurrentPage] = React.useState(1);
  const ITEMS_PER_PAGE = 50;
  const fetchedIds = React.useRef(new Set<number>());
  const gamesContainerRef = React.useRef<HTMLDivElement>(null);
  const isFirstRun = React.useRef(true);
  const [restoredState, setRestoredState] = React.useState(false);

  // Restore state from sessionStorage on mount
  React.useEffect(() => {
    // Basic View Config
    const savedView = localStorage.getItem("steam-profile-view");
    if (savedView === "grid" || savedView === "table") {
      setView(savedView);
    }
    
    // Session State (Filters & Pagination)
    try {
        const storedSearch = sessionStorage.getItem(`steam-profile-search-${steamId}`);
        const storedSort = sessionStorage.getItem(`steam-profile-sort-${steamId}`);
        const storedPage = sessionStorage.getItem(`steam-profile-page-${steamId}`);
        
        if (storedSearch) setSearch(storedSearch);
        if (storedSort) setSortKey(storedSort as SortKey);
        if (storedPage) setCurrentPage(parseInt(storedPage));
        
        setRestoredState(true);
    } catch (e) {
        console.error("Failed to restore session state", e);
        setRestoredState(true);
    }
  }, [steamId]);

  // Persist State Changes
  React.useEffect(() => {
      if (!restoredState) return;
      sessionStorage.setItem(`steam-profile-search-${steamId}`, search);
      sessionStorage.setItem(`steam-profile-sort-${steamId}`, sortKey);
      sessionStorage.setItem(`steam-profile-page-${steamId}`, currentPage.toString());
  }, [search, sortKey, currentPage, steamId, restoredState]);
  


  const handleGameClick = (appid: number) => {
      sessionStorage.setItem(`steam-last-clicked-${steamId}`, appid.toString());
  };

  const setViewMode = (mode: "grid" | "table") => {
    setView(mode);
    localStorage.setItem("steam-profile-view", mode);
  };

  const totals = React.useMemo(() => {
    const totalHours = games.reduce((acc, g) => acc + (g.playtime_forever ?? 0), 0);
    const recentHours = games.reduce((acc, g) => acc + (g.playtime_2weeks ?? 0), 0);
    return {
      totalHours: toHours(totalHours),
      recentHours: toHours(recentHours),
      count: games.length,
    };
  }, [games]);

  const viewGames = React.useMemo(() => {
    const mapped = games
      .map(buildGameView)
      .filter((g): g is GameViewModel => Boolean(g));

    const filtered = mapped.filter((g) =>
      g.name.toLowerCase().includes(search.toLowerCase().trim())
    );

    const sorted = filtered.sort((a, b) => {
      if (sortKey === "recent") return (b.playtimeRecentHours || 0) - (a.playtimeRecentHours || 0);
      if (sortKey === "total") return b.playtimeHours - a.playtimeHours;
      return a.name.localeCompare(b.name);
    });

    return sorted;
  }, [games, search, sortKey]);

  // Reset page when filters change (ONLY if not restoring state)
  React.useEffect(() => {
    if (restoredState && isFirstRun.current) return;
    setCurrentPage(1);
  }, [search, sortKey, restoredState]);

  const totalPages = Math.ceil(viewGames.length / ITEMS_PER_PAGE);

  const renderedGames = React.useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return viewGames.slice(start, start + ITEMS_PER_PAGE);
  }, [viewGames, currentPage]);

  React.useEffect(() => {
    if (view === "table") {
        // Fetch prices ONLY for the games currently rendered
        // filtering by fetchedIds ref to avoid infinite loops if API returns no data for an ID
        const gamesToFetch = renderedGames
            .filter(g => !fetchedIds.current.has(g.appid))
            .map(g => g.appid);
        
        if (gamesToFetch.length > 0) {
            // Mark as fetched immediately
            gamesToFetch.forEach(id => fetchedIds.current.add(id));
            
            getGamePrices(gamesToFetch).then(newPrices => {
                setPrices(prev => ({ ...prev, ...newPrices }));
            });
        }
    }
  }, [view, renderedGames]);

  // Scroll Restoration Logic
  React.useLayoutEffect(() => {
     if (!restoredState) return;
     
     const lastClickedId = sessionStorage.getItem(`steam-last-clicked-${steamId}`);
     if (lastClickedId) {
         // Clear immediately so subsequest re-renders don't jump
         sessionStorage.removeItem(`steam-last-clicked-${steamId}`);
         
         // Timeout to allow layout to settle (View Transitions might be animating)
         setTimeout(() => {
             const element = document.getElementById(`game-card-${lastClickedId}`);
             if (element) {
                 element.scrollIntoView({ behavior: "smooth", block: "center" });
             }
         }, 100);
     }
  }, [restoredState, renderedGames, steamId]); // Depend on renderedGames to ensure DOM exists

  // Scroll to games container when page changes
  React.useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    gamesContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentPage]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshSteamData(steamId);
      router.refresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const headerGlow = "shadow-[0_0_30px_rgba(0,243,255,0.35)]";

  return (
    <div className="relative space-y-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(0,243,255,0.08),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(255,0,255,0.08),transparent_30%),radial-gradient(circle_at_50%_80%,rgba(255,255,255,0.04),transparent_30%)]" />

      {/* Profile header */}
      <div className="relative overflow-hidden clip-chamfer border border-white/10 bg-panel-bg/60 backdrop-blur-xl">
        {/* Profile Background Image/Video */}
        {profileItems?.profile_background && (
          <div className="absolute inset-0 z-0">
            {profileItems.profile_background.item_movie_webm ? (
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-40"
              >
                <source src={profileItems.profile_background.item_movie_webm} type="video/webm" />
                {profileItems.profile_background.item_movie_mp4 && (
                  <source src={profileItems.profile_background.item_movie_mp4} type="video/mp4" />
                )}
              </video>
            ) : profileItems.profile_background.item_image_large ? (
              <Image
                src={profileItems.profile_background.item_image_large}
                alt="Profile Background"
                fill
                className="object-cover opacity-40"
                unoptimized
              />
            ) : null}
            {/* Gradient overlay for readability */}
            <div className="absolute inset-0 bg-linear-to-r from-black/70 via-black/50 to-black/70" />
          </div>
        )}
        
        {/* ... (existing header code) ... */}
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_30%_20%,rgba(0,243,255,0.2),transparent_45%),radial-gradient(circle_at_70%_40%,rgba(255,0,255,0.16),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/30 to-transparent" />
        
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-neon-cyan/50 rounded-tl-none z-10" />
        <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-neon-magenta/50 rounded-br-none z-10" />

        <div className="relative grid gap-6 p-8 md:grid-cols-[auto,1fr] items-center z-10">
          {/* Avatar with optional animated frame */}
          <div className="relative w-32 h-32">
            {/* Avatar Frame (animated or static) */}
            {profileItems?.avatar_frame && (
              <div className="absolute inset-[-16px] z-20 pointer-events-none">
                {profileItems.avatar_frame.item_movie_webm ? (
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-contain"
                  >
                    <source src={profileItems.avatar_frame.item_movie_webm} type="video/webm" />
                    {profileItems.avatar_frame.item_movie_mp4 && (
                      <source src={profileItems.avatar_frame.item_movie_mp4} type="video/mp4" />
                    )}
                  </video>
                ) : profileItems.avatar_frame.item_image_large ? (
                  <Image
                    src={profileItems.avatar_frame.item_image_large}
                    alt="Avatar Frame"
                    fill
                    className="object-contain"
                    unoptimized
                  />
                ) : null}
              </div>
            )}
            
            {/* Avatar container */}
            <div className="relative w-full h-full clip-slant-right border border-neon-cyan/40 bg-black/60 group overflow-hidden">
              <div className="absolute inset-0 bg-[conic-gradient(from_120deg_at_50%_50%,rgba(0,243,255,0.4),rgba(255,0,255,0.25),rgba(0,243,255,0.4))] opacity-30 blur group-hover:opacity-60 transition-opacity" />
              <Image
                src={player.avatarfull}
                alt={player.personaname}
                fill
                sizes="128px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-black/70 to-transparent" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 clip-slant-right bg-neon-cyan/10 border-l-2 border-neon-cyan px-3 py-1 text-xs font-mono uppercase tracking-[0.2em] text-neon-cyan">
                <Sparkles className="w-3.5 h-3.5" /> Verified
              </span>
              <span className="inline-flex items-center gap-2 clip-slant-right bg-white/5 border-l-2 border-white/20 px-3 py-1 text-xs font-mono uppercase tracking-[0.2em] text-white/70">
                ID {steamId}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className={cn("text-4xl md:text-5xl font-display font-black tracking-tight text-white drop-shadow-[0_0_15px_rgba(0,243,255,0.4)]", headerGlow)}>
                {player.personaname}
              </h1>
              {player.loccountrycode && (
                <span className="text-sm text-neon-cyan/80 font-mono uppercase tracking-widest border border-neon-cyan/30 px-2 py-0.5">{player.loccountrycode}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-white/60 font-mono">
              {player.realname && <span className="text-white/40">&quot;{player.realname}&quot;</span>}
              <span className="text-neon-cyan">Games: <span className="text-white">{totals.count}</span></span>
              <span className="text-neon-magenta">Total Hours: <span className="text-white">{totals.totalHours}</span></span>
            </div>
            <div className="flex flex-wrap gap-4">
              <a
                href={player.profileurl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 clip-slant-right border border-white/15 bg-black/40 hover:bg-neon-cyan/10 px-4 py-1.5 text-xs font-display uppercase tracking-[0.2em] text-white/80 hover:text-white hover:border-neon-cyan/60 transition-all group"
              >
                Steam Profile
                <ExternalLink className="w-3.5 h-3.5 group-hover:text-neon-cyan transition-colors" />
              </a>
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={cn(
                  "inline-flex items-center gap-2 clip-slant-right border px-4 py-1.5 text-xs font-display uppercase tracking-[0.2em] transition-all",
                  isRefreshing
                    ? "border-white/10 text-white/40 cursor-wait bg-black/40"
                    : "border-neon-magenta/40 text-neon-magenta hover:text-white hover:border-neon-magenta hover:bg-neon-magenta/10 hover:shadow-[0_0_10px_rgba(255,0,255,0.2)]"
                )}
              >
                <RefreshCw className={cn("w-3.5 h-3.5", isRefreshing && "animate-spin")} />
                {isRefreshing ? "Refreshing..." : "Force Refresh"}
              </button>
              <GameRecommendations steamId={steamId} />
              <Link
                href={`/profile/${steamId}/card`}
                className="inline-flex items-center gap-2 clip-slant-right border border-purple-500/40 bg-black/40 hover:bg-purple-500/10 px-4 py-1.5 text-xs font-display uppercase tracking-[0.2em] text-purple-400 hover:text-white hover:border-purple-500 transition-all group"
              >
                <Share2 className="w-3.5 h-3.5 group-hover:text-purple-300 transition-colors" />
                Embed Card
              </Link>
              <Link
                href={`/discovery?steamId=${steamId}`}
                className="inline-flex items-center gap-2 clip-slant-right border border-emerald-500/40 bg-black/40 hover:bg-emerald-500/10 px-4 py-1.5 text-xs font-display uppercase tracking-[0.2em] text-emerald-400 hover:text-white hover:border-emerald-500 transition-all group"
              >
                <Compass className="w-3.5 h-3.5 group-hover:text-emerald-300 transition-colors" />
                Discover
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatChip
          icon={<Gamepad2 className="w-5 h-5" />}
          label="Owned Titles"
          value={totals.count.toLocaleString()}
          accent="cyan"
          description="Across all platforms"
        />
        <StatChip
          icon={<Clock className="w-5 h-5" />}
          label="Lifetime Hours"
          value={totals.totalHours.toLocaleString()}
          accent="magenta"
          description="Summed playtime"
        />
        <StatChip
          icon={<Flame className="w-5 h-5" />}
          label="Last 2 Weeks"
          value={totals.recentHours.toLocaleString()}
          accent="dual"
          description="Recent engagement"
        />
      </div>

      {/* Analytics Link */}
      <Link
        href={`/profile/${steamId}/analytics`}
        className="group relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl p-4 hover:border-neon-cyan/50 transition-all"
      >
        <div className="absolute inset-0 bg-linear-to-r from-neon-cyan/5 via-transparent to-neon-magenta/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-neon-cyan/30 bg-black/40 text-neon-cyan">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold uppercase tracking-[0.15em] text-white">
                Library Analytics
              </h3>
              <p className="text-xs text-white/50 font-mono">
                View detailed stats, charts, and insights about your gaming library
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-neon-cyan group-hover:translate-x-1 transition-all" />
        </div>
      </Link>

      {/* Wishlist Deals */}
      <WishlistDiscounts steamId={steamId} />

      {/* Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between sticky top-4 z-40 bg-black/80 backdrop-blur-xl p-4 clip-chamfer border-b-2 border-neon-cyan/20 shadow-2xl">
        <div className="relative w-full md:max-w-md group">
          <div className="absolute inset-0 clip-slant-right bg-linear-to-r from-neon-cyan/15 via-white/10 to-neon-magenta/15 blur opacity-50 group-hover:opacity-100 transition-opacity" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title"
            className="relative w-full clip-slant-right border-l-2 border-white/20 bg-black/80 px-4 py-3 text-sm font-mono uppercase tracking-[0.2em] text-white/80 focus:border-neon-cyan focus:outline-none focus:bg-black/90 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-white/60 overflow-x-auto">
          <ListFilter className="w-4 h-4 shrink-0 text-neon-cyan" /> Sort
          <SortPill
            active={sortKey === "recent"}
            onClick={() => setSortKey("recent")}
            icon={<TimerReset className="w-4 h-4" />}
            label="Recent"
          />
          <SortPill
            active={sortKey === "total"}
            onClick={() => setSortKey("total")}
            icon={<Clock className="w-4 h-4" />}
            label="Total"
          />
          <SortPill
            active={sortKey === "name"}
            onClick={() => setSortKey("name")}
            icon={<ArrowUpAZ className="w-4 h-4" />}
            label="A-Z"
          />
          <div className="w-px h-4 bg-white/10 mx-2" />
          <div className="flex bg-black/40 border border-white/10 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-1.5 rounded transition-all",
                view === "grid"
                  ? "bg-neon-cyan/20 text-neon-cyan"
                  : "text-white/40 hover:text-white"
              )}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={cn(
                "p-1.5 rounded transition-all",
                view === "table"
                  ? "bg-neon-cyan/20 text-neon-cyan"
                  : "text-white/40 hover:text-white"
              )}
              title="Table View"
            >
              <Rows className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Games Grid */}
      <div ref={gamesContainerRef} className="min-h-[50vh] scroll-mt-32">
        <AnimatePresence initial={false} mode="wait">
          {viewGames.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-20 text-center text-white/60 font-mono uppercase tracking-[0.2em] border border-white/10 rounded-2xl bg-white/5"
            >
              No games match your filters.
            </motion.div>
          ) : (
            <motion.div
              key={`${view}-${currentPage}-${search}`}
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 },
                },
              }}
              className={cn(
                view === "grid" 
                  ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                  : "flex flex-col gap-2"
              )}
            >
              {view === "grid" ? (
                // Grid View
                renderedGames.map((game) => (
                  <motion.div
                    key={game.appid}
                    variants={{
                      hidden: { opacity: 0, scale: 0.9, y: 20 },
                      visible: { opacity: 1, scale: 1, y: 0 },
                    }}
                    className="group relative aspect-2/3 overflow-hidden clip-slant-right border-l-2 border-white/10 bg-black/40 transition-all hover:border-l-neon-cyan hover:shadow-[0_0_30px_rgba(0,243,255,0.2)] hover:z-10"
                    id={`game-card-${game.appid}`}
                  >
                    <ViewTransitionLink 
                        href={`/game/${game.appid}?steamId=${steamId}`} 
                        className="block w-full h-full relative cursor-pointer"
                        onClick={() => handleGameClick(game.appid)}
                    >
                      <div className="w-full h-full" style={{ viewTransitionName: `game-image-${game.appid}` } as React.CSSProperties}>
                        <GameCover game={game} />
                      </div>
                      {/* ... existing grid item content ... */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-size-[100%_2px,3px_100%] pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity" />
                      
                      <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-white/20 group-hover:border-neon-cyan transition-colors duration-300 z-20" />

                      <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90 z-10" />

                      <div className="absolute inset-0 flex flex-col justify-end p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-30">
                          <div className="transform translate-y-4 transition-transform duration-300 group-hover:translate-y-0">
                            <h3 className="line-clamp-2 text-sm font-bold text-white font-display uppercase tracking-wider mb-2 leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                            {game.name}
                            </h3>
                            
                            <div className="space-y-1.5 p-2 bg-black/60 backdrop-blur-md clip-slant-right border-l-2 border-neon-magenta/50">
                            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-neon-cyan">
                                <Clock className="h-3 w-3" />
                                <span>{game.playtimeHours}h Total</span>
                            </div>
                            {game.playtimeRecentHours > 0 && (
                                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-neon-magenta">
                                    <Flame className="h-3 w-3" />
                                    <span>{game.playtimeRecentHours}h Recent</span>
                                </div>
                            )}
                            {game.lastPlayed && (
                                <div className="text-[9px] text-white/40 font-mono mt-2 pt-2 border-t border-white/10">
                                    Last: {new Date(game.lastPlayed * 1000).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                                </div>
                            )}
                            </div>
                        </div>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 p-3 transition-opacity duration-300 group-hover:opacity-0 z-20">
                          <h3 className="line-clamp-1 text-xs font-bold text-white/90 font-display uppercase tracking-wider shadow-black drop-shadow-md">
                              {game.name}
                          </h3>
                      </div>
                    </ViewTransitionLink>
                  </motion.div>
                ))
              ) : (
                // Table View
                renderedGames.map((game) => (
                  <motion.div
                    key={game.appid}
                    variants={{
                      hidden: { opacity: 0, x: -20 },
                      visible: { opacity: 1, x: 0 },
                    }}
                  >
                    <Link 
                      href={`/game/${game.appid}?steamId=${steamId}`}
                      className="group flex items-center gap-4 p-4 bg-black/40 border-l-2 border-white/10 hover:border-l-neon-cyan hover:bg-white/5 transition-all clip-slant-right min-h-20"
                    >
                      <div className="relative w-24 h-12 shrink-0 overflow-hidden rounded-sm border border-white/10 group-hover:border-neon-cyan/50 transition-colors">
                        {game.logoUrl ? (
                          <Image
                            src={game.logoUrl}
                            alt={game.name}
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        ) : (
                          <div className="w-full h-full bg-white/5 flex items-center justify-center">
                            <Gamepad2 className="w-5 h-5 text-white/20" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display font-bold text-white/90 uppercase tracking-wide truncate group-hover:text-neon-cyan transition-colors text-lg">
                          {game.name}
                        </h3>
                      </div>

                      <div className="hidden sm:flex items-center gap-8 text-xs font-mono">
                         <div className="w-24 text-right">
                          <div className="text-white/40 uppercase tracking-wider text-[10px]">Price</div>
                          <div className={cn("flex items-center justify-end gap-1", prices[game.appid] === "Free" ? "text-green-400" : "text-white/70")}>
                            {prices[game.appid] ? (
                                <>
                                    <Tag className="w-3 h-3" />
                                    {prices[game.appid]}
                                </>
                            ) : (
                                <span className="text-white/20">...</span>
                            )}
                          </div>
                        </div>
                        <div className="w-24 text-right">
                          <div className="text-white/40 uppercase tracking-wider text-[10px]">Total</div>
                          <div className="text-neon-cyan">{game.playtimeHours}h</div>
                        </div>
                        <div className="w-24 text-right">
                          <div className="text-white/40 uppercase tracking-wider text-[10px]">Recent</div>
                          <div className={cn(game.playtimeRecentHours > 0 ? "text-neon-magenta" : "text-white/20")}>
                            {game.playtimeRecentHours > 0 ? `${game.playtimeRecentHours}h` : "-"}
                          </div>
                        </div>
                        <div className="w-32 text-right">
                          <div className="text-white/40 uppercase tracking-wider text-[10px]">Last Played</div>
                          <div className="text-white/70">
                            {game.lastPlayed 
                              ? new Date(game.lastPlayed * 1000).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
                              : "Never"
                            }
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 py-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-white/10 bg-black/40 text-white/60 hover:text-white hover:border-neon-cyan disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <span className="text-sm font-mono text-white/60">
              Page <span className="text-neon-cyan">{currentPage}</span> of <span className="text-white">{totalPages}</span>
            </span>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-white/10 bg-black/40 text-white/60 hover:text-white hover:border-neon-cyan disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function GameCover({ game }: { game: GameViewModel }) {
  const [src, setSrc] = React.useState<string | null>(
    `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_600x900.jpg`
  );
  const [retryWithHeader, setRetryWithHeader] = React.useState(false);

  React.useEffect(() => {
    // Reset state when game changes (recycling)
    setSrc(`https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${game.appid}/library_600x900.jpg`);
    setRetryWithHeader(false);
  }, [game.appid]);

  const handleError = () => {
    if (!retryWithHeader) {
      setRetryWithHeader(true);
      setSrc(`https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${game.appid}/header.jpg`);
    } else {
      setSrc(null);
    }
  };

  if (!src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-white/5 p-4 text-center">
        <Gamepad2 className="mb-2 h-8 w-8 text-white/20" />
        <span className="text-xs font-display uppercase tracking-widest text-white/40">
          {game.name}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={game.name}
      fill
      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
      className="object-cover transition-transform duration-500 group-hover:scale-110"
      unoptimized
      onError={handleError}
    />
  );
}

function StatChip({
  icon,
  label,
  value,
  description,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  description?: string;
  accent: "cyan" | "magenta" | "dual";
}) {
  const accentClasses =
    accent === "cyan"
      ? "from-neon-cyan/20 via-white/10 to-transparent border-neon-cyan/40"
      : accent === "magenta"
        ? "from-neon-magenta/20 via-white/10 to-transparent border-neon-magenta/40"
        : "from-neon-cyan/15 via-white/10 to-neon-magenta/15 border-white/15";

  return (
    <div className="relative overflow-hidden clip-slant-right border border-white/10 bg-panel-bg/60 backdrop-blur group hover:border-white/20 transition-colors">
      <div className={cn("absolute inset-0 bg-linear-to-br opacity-50", accentClasses)} />
      <div className="relative flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center clip-slant-right border border-white/10 bg-black/40 text-neon-cyan shadow-[0_0_10px_rgba(0,243,255,0.1)] group-hover:shadow-[0_0_15px_rgba(0,243,255,0.3)] transition-shadow">
          {icon}
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-white/50">{label}</span>
          <span className="text-2xl font-display font-black text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{value}</span>
          {description && <span className="text-[11px] text-white/40">{description}</span>}
        </div>
      </div>
    </div>
  );
}

function SortPill({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 clip-slant-right border px-4 py-1.5 transition-all uppercase tracking-widest text-[10px] font-bold",
        active
          ? "border-neon-cyan bg-neon-cyan/20 text-white shadow-[0_0_15px_rgba(0,243,255,0.4)]"
          : "border-white/10 bg-black/40 text-white/40 hover:border-white/30 hover:text-white hover:bg-white/5"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
