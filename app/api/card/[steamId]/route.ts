import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getOwnedGames,
  getPlayerSummaries,
  resolveVanityUrl,
} from "@/lib/steam-client";

// Cache for 6 hours
export const revalidate = 21600;

interface CardParams {
  params: Promise<{ steamId: string }>;
}

async function normalizeSteamId(steamId: string, apiKey: string) {
  if (/^\d{17}$/.test(steamId)) return steamId;
  return resolveVanityUrl({ vanity: steamId, apiKey });
}

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "k";
  }
  return num.toString();
}

function generateSVGCard(
  player: { personaname: string; avatarfull: string },
  stats: {
    totalGames: number;
    totalHours: number;
    playedGames: number;
    unplayedGames: number;
    completionRate: number;
    avgHoursPerGame: number;
  },
  theme: "dark" | "neon" | "light" = "neon"
): string {
  const themes = {
    dark: {
      bg: "#0d1117",
      bgGradient: "#161b22",
      border: "#30363d",
      text: "#e6edf3",
      textSecondary: "#8b949e", 
      accent: "#58a6ff",
      accentSecondary: "#8b5cf6",
      success: "#3fb950",
      warning: "#f0883e",
    },
    neon: {
      bg: "#0a0a0f",
      bgGradient: "#12121a",
      border: "#00f3ff33",
      text: "#ffffff",
      textSecondary: "#a0a0b0",
      accent: "#00f3ff",
      accentSecondary: "#ff00ff",
      success: "#22c55e",
      warning: "#f97316",
    },
    light: {
      bg: "#ffffff",
      bgGradient: "#f6f8fa",
      border: "#d0d7de",
      text: "#1f2328",
      textSecondary: "#656d76",
      accent: "#0969da",
      accentSecondary: "#8250df",
      success: "#1a7f37",
      warning: "#bf8700",
    },
  };

  const t = themes[theme] || themes.neon;
  const width = 480;
  const height = 160;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${t.bg}"/>
      <stop offset="100%" style="stop-color:${t.bgGradient}"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:${t.accent}"/>
      <stop offset="100%" style="stop-color:${t.accentSecondary}"/>
    </linearGradient>
    <clipPath id="avatarClip">
      <rect x="16" y="16" width="88" height="88" rx="8"/>
    </clipPath>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  
  <!-- Background -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" rx="12"/>
  <rect width="${width}" height="${height}" fill="none" stroke="${t.border}" stroke-width="1" rx="12"/>
  
  <!-- Decorative corner accent -->
  <path d="M${width - 60} 0 L${width} 0 L${width} 60" fill="none" stroke="url(#accentGrad)" stroke-width="2" opacity="0.5"/>
  <path d="M0 ${height - 40} L0 ${height} L40 ${height}" fill="none" stroke="url(#accentGrad)" stroke-width="2" opacity="0.5"/>
  
  <!-- Avatar with gradient border -->
  <rect x="14" y="14" width="92" height="92" rx="10" fill="none" stroke="url(#accentGrad)" stroke-width="2"/>
  <rect x="16" y="16" width="88" height="88" rx="8" fill="${t.bgGradient}"/>
  <image x="16" y="16" width="88" height="88" clip-path="url(#avatarClip)" preserveAspectRatio="xMidYMid slice" href="${player.avatarfull}"/>
  
  <!-- Name -->
  <text x="120" y="36" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="700" fill="${t.text}" filter="${theme === 'neon' ? 'url(#glow)' : 'none'}">${escapeXml(player.personaname.length > 20 ? player.personaname.slice(0, 20) + '...' : player.personaname)}</text>
  
  <!-- Stats Row 1 -->
  <g transform="translate(120, 50)">
    <!-- Total Games -->
    <g>
      <text y="12" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="500" fill="${t.textSecondary}" letter-spacing="0.5">GAMES</text>
      <text y="28" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="${t.accent}">${formatNumber(stats.totalGames)}</text>
    </g>
    
    <!-- Total Hours -->
    <g transform="translate(65, 0)">
      <text y="12" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="500" fill="${t.textSecondary}" letter-spacing="0.5">HOURS</text>
      <text y="28" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="${t.accentSecondary}">${formatNumber(stats.totalHours)}</text>
    </g>
    
    <!-- Played Games -->
    <g transform="translate(130, 0)">
      <text y="12" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="500" fill="${t.textSecondary}" letter-spacing="0.5">PLAYED</text>
      <text y="28" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="${t.success}">${formatNumber(stats.playedGames)}</text>
    </g>
    
    <!-- Unplayed Games (Backlog) -->
    <g transform="translate(195, 0)">
      <text y="12" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="500" fill="${t.textSecondary}" letter-spacing="0.5">BACKLOG</text>
      <text y="28" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="${t.warning}">${formatNumber(stats.unplayedGames)}</text>
    </g>
    
    <!-- Average Hours/Game -->
    <g transform="translate(270, 0)">
      <text y="12" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="500" fill="${t.textSecondary}" letter-spacing="0.5">AVG H/GAME</text>
      <text y="28" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="${t.text}">${stats.avgHoursPerGame}h</text>
    </g>
  </g>
  
  <!-- Completion Label -->
  <text x="120" y="105" font-family="system-ui, -apple-system, sans-serif" font-size="9" font-weight="500" fill="${t.textSecondary}" letter-spacing="0.5">COMPLETION RATE</text>
  <text x="${width - 16}" y="105" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700" fill="${t.accent}" text-anchor="end">${stats.completionRate}%</text>
  
  <!-- Progress bar -->
  <rect x="120" y="112" width="344" height="8" rx="4" fill="${t.border}"/>
  <rect x="120" y="112" width="${Math.max(0, Math.min(344, (stats.completionRate / 100) * 344))}" height="8" rx="4" fill="url(#accentGrad)"/>
  
  <!-- Branding -->
  <text x="${width - 16}" y="${height - 10}" font-family="system-ui, -apple-system, sans-serif" font-size="9" fill="${t.textSecondary}" text-anchor="end" opacity="0.6">Steam Backlog Tracker</text>
</svg>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(request: NextRequest, { params }: CardParams) {
  try {
    const { steamId: rawSteamId } = await params;
    const providedId = decodeURIComponent(rawSteamId);
    
    // Get theme from query params
    const { searchParams } = new URL(request.url);
    const theme = (searchParams.get("theme") as "dark" | "neon" | "light") || "neon";

    // Try env var first, then fall back to user cookies
    let apiKey = process.env.STEAM_API_KEY;
    if (!apiKey) {
      const cookieStore = await cookies();
      apiKey = cookieStore.get("steam_api_key")?.value;
    }
    
    if (!apiKey) {
      return new NextResponse(
        generateErrorSVG("API key not configured"),
        { status: 500, headers: { "Content-Type": "image/svg+xml" } }
      );
    }

    const resolvedSteamId = await normalizeSteamId(providedId, apiKey);
    if (!resolvedSteamId) {
      return new NextResponse(
        generateErrorSVG("Invalid Steam ID"),
        { status: 404, headers: { "Content-Type": "image/svg+xml" } }
      );
    }

    // Fetch player data
    const [playerSummaries, ownedGames] = await Promise.all([
      getPlayerSummaries({ steamIds: [resolvedSteamId], apiKey }),
      getOwnedGames({ steamId: resolvedSteamId, apiKey }),
    ]);

    const player = playerSummaries[0];
    if (!player) {
      return new NextResponse(
        generateErrorSVG("Player not found"),
        { status: 404, headers: { "Content-Type": "image/svg+xml" } }
      );
    }

    const games = ownedGames.games ?? [];
    const totalGames = games.length;
    const playedGames = games.filter((g) => (g.playtime_forever ?? 0) > 0).length;
    const unplayedGames = totalGames - playedGames;
    const totalMinutes = games.reduce((acc, g) => acc + (g.playtime_forever ?? 0), 0);
    const totalHours = Math.round(totalMinutes / 60);
    const completionRate = totalGames > 0 ? Math.round((playedGames / totalGames) * 100) : 0;
    const avgHoursPerGame = playedGames > 0 ? Math.round((totalHours / playedGames) * 10) / 10 : 0;

    const svg = generateSVGCard(
      player,
      { totalGames, totalHours, playedGames, unplayedGames, completionRate, avgHoursPerGame },
      theme
    );

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=21600, s-maxage=21600", // 6 hours
      },
    });
  } catch (error) {
    console.error("Error generating card:", error);
    return new NextResponse(
      generateErrorSVG("Error generating card"),
      { status: 500, headers: { "Content-Type": "image/svg+xml" } }
    );
  }
}

function generateErrorSVG(message: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="160" viewBox="0 0 480 160">
  <rect width="480" height="160" fill="#0a0a0f" rx="12"/>
  <rect width="480" height="160" fill="none" stroke="#ff4444" stroke-width="1" rx="12"/>
  <text x="240" y="85" font-family="system-ui, sans-serif" font-size="14" fill="#ff4444" text-anchor="middle">${escapeXml(message)}</text>
</svg>`;
}
