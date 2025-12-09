import "server-only";

const STEAM_API_BASE = "https://api.steampowered.com";

export type OwnedGame = {
  appid: number;
  name?: string;
  img_icon_url?: string;
  img_logo_url?: string;
  playtime_forever?: number; // minutes
  playtime_2weeks?: number; // minutes
  rtime_last_played?: number; // unix seconds
  has_community_visible_stats?: boolean;
  playtime_windows_forever?: number;
  playtime_mac_forever?: number;
  playtime_linux_forever?: number;
  content_descriptorids?: number[];
  sortas?: string;
  capsule_filename?: string;
};

export type PlayerSummary = {
  steamid: string;
  personaname: string;
  profileurl: string;
  avatar: string;
  avatarmedium: string;
  avatarfull: string;
  personastate: number;
  realname?: string;
  timecreated?: number;
  loccountrycode?: string;
  gameid?: string;
  gameextrainfo?: string;
  lastlogoff?: number;
};

type OwnedGamesResponse = {
  game_count?: number;
  games?: OwnedGame[];
};

type PlayerSummaryResponse = {
  players: PlayerSummary[];
};

type ResolveVanityResponse = {
  success: number;
  steamid?: string;
  message?: string;
};

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: 900 } }); // 15 minutes cache
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Steam API error (${res.status}): ${text}`);
  }
  return res.json() as Promise<T>;
}

export async function getOwnedGames(params: {
  steamId: string;
  apiKey?: string;
  accessToken?: string;
  language?: string;
}): Promise<OwnedGamesResponse> {
  const { steamId, apiKey, accessToken, language = "en" } = params;
  const query = new URLSearchParams({
    steamid: steamId,
    include_appinfo: "true",
    include_played_free_games: "true",
    include_free_sub: "true",
    skip_unvetted_apps: "false",
    include_extended_appinfo: "true",
    language,
  });

  // Prefer access_token when provided; fall back to API key for compatibility.
  if (accessToken) {
    query.set("access_token", accessToken);
  } else if (apiKey) {
    query.set("key", apiKey);
  }

  if (!query.get("access_token") && !query.get("key")) {
    throw new Error("Steam credentials are missing (apiKey or accessToken required)");
  }

  const url = `${STEAM_API_BASE}/IPlayerService/GetOwnedGames/v1/?${query.toString()}`;
  const data = await fetchJson<{ response: OwnedGamesResponse }>(url);
  return data.response ?? {};
}

export async function getPlayerSummaries(params: {
  steamIds: string[];
  apiKey?: string;
}): Promise<PlayerSummary[]> {
  const { steamIds, apiKey } = params;
  if (!apiKey) {
    throw new Error("Steam API key is required for GetPlayerSummaries");
  }

  const query = new URLSearchParams({
    key: apiKey,
    steamids: steamIds.join(","),
  });

  const url = `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v2/?${query.toString()}`;
  const data = await fetchJson<{ response: PlayerSummaryResponse }>(url);
  return data.response?.players ?? [];
}

export async function resolveVanityUrl(params: { vanity: string; apiKey?: string }): Promise<string | null> {
  const { vanity, apiKey } = params;
  if (!apiKey) return null;

  const query = new URLSearchParams({ key: apiKey, vanityurl: vanity });
  const url = `${STEAM_API_BASE}/ISteamUser/ResolveVanityURL/v1/?${query.toString()}`;
  const data = await fetchJson<{ response: ResolveVanityResponse }>(url);
  if (data.response?.success === 1 && data.response.steamid) {
    return data.response.steamid;
  }
  return null;
}

// --- New Game Details Types & Functions ---

export type GameDetails = {
  type: string;
  name: string;
  steam_appid: number;
  required_age: number;
  is_free: boolean;
  header_image: string;
  short_description: string;
  detailed_description: string;
  about_the_game: string;
  supported_languages: string;
  website: string;
  pc_requirements: { minimum: string; recommended?: string };
  mac_requirements: { minimum: string; recommended?: string };
  linux_requirements: { minimum: string; recommended?: string };
  developers: string[];
  publishers: string[];
  price_overview?: {
    currency: string;
    initial: number;
    final: number;
    discount_percent: number;
    initial_formatted: string;
    final_formatted: string;
  };
  platforms: { windows: boolean; mac: boolean; linux: boolean };
  metacritic?: { score: number; url: string };
  categories?: { id: number; description: string }[];
  genres?: { id: string; description: string }[];
  screenshots?: { id: number; path_thumbnail: string; path_full: string }[];
  movies?: { 
    id: number; 
    name: string; 
    thumbnail: string; 
    webm?: { 480: string; max: string }; 
    mp4?: { 480: string; max: string };
    dash_av1?: string;
    dash_h264?: string;
    hls_h264?: string;
    highlight?: boolean;
  }[];
  recommendations?: { total: number };
  release_date: { coming_soon: boolean; date: string };
  background: string;
  background_raw: string;
};

export type GameNewsItem = {
  gid: string;
  title: string;
  url: string;
  is_external_url: boolean;
  author: string;
  contents: string;
  feedlabel: string;
  date: number;
  feedname: string;
  feed_type: number;
  appid: number;
};

export type GameUserStats = {
  steamID: string;
  gameName: string;
  stats?: { name: string; value: number }[];
  achievements?: { apiname: string; achieved: number; unlocktime: number }[];
};

export type GameSchema = {
  gameName: string;
  gameVersion: string;
  availableGameStats?: {
    stats?: { name: string; defaultvalue: number; displayName: string }[];
    achievements?: {
      name: string;
      defaultvalue: number;
      displayName: string;
      hidden: number;
      description: string;
      icon: string;
      icongray: string;
    }[];
  };
};

export async function getGameDetails(appId: string, countryCode?: string): Promise<GameDetails | null> {
  // Determine query param for language if needed, but AppDetails usually takes 'l' or 'cc'
  // using store.steampowered.com/api/appdetails
  let url = `https://store.steampowered.com/api/appdetails?appids=${appId}`;
  if (countryCode) {
    url += `&cc=${countryCode}`;
  }
  
  // Note: The Store API is rate limited. Next.js caching helps.
  const res = await fetch(url, { next: { revalidate: 86400 } }); // Cache for 24 hours
  if (!res.ok) return null; // API might block server IPs or be down

  const data = await res.json();
  // Response format: { [appId]: { success: boolean, data: GameDetails } }
  if (data && data[appId] && data[appId].success) {
    return data[appId].data;
  }
  return null;
}

export async function getGameNews(appId: string, count = 5): Promise<GameNewsItem[]> {
  const url = `${STEAM_API_BASE}/ISteamNews/GetNewsForApp/v2/?appid=${appId}&count=${count}&maxlength=300&format=json`;
  const data = await fetchJson<{ appnews: { newsitems: GameNewsItem[] } }>(url);
  return data.appnews?.newsitems ?? [];
}

export async function getUserGameStats(params: {
  steamId: string;
  appId: string;
  apiKey?: string;
}): Promise<GameUserStats | null> {
  const { steamId, appId, apiKey } = params;
  if (!apiKey) return null;

  const url = `${STEAM_API_BASE}/ISteamUserStats/GetUserStatsForGame/v2/?appid=${appId}&key=${apiKey}&steamid=${steamId}`;
  try {
    const data = await fetchJson<{ playerstats: GameUserStats }>(url);
    return data.playerstats;
  } catch (e) {
    // This endpoint 400s if user has no stats/game not owned
    console.error("Error fetching user stats:", e);
    return null;
  }
}

export async function getGameSchema(params: {
  appId: string;
  apiKey?: string;
}): Promise<GameSchema | null> {
  const { appId, apiKey } = params;
  if (!apiKey) return null;

  const url = `${STEAM_API_BASE}/ISteamUserStats/GetSchemaForGame/v2/?key=${apiKey}&appid=${appId}`;
  try {
    const data = await fetchJson<{ game: GameSchema }>(url);
    return data.game;
  } catch (e) {
    console.error("Error fetching game schema:", e);
    return null;
  }
}

// --- Profile Customization Types & Functions ---

export type ProfileItemEquipped = {
  communityitemid?: string;
  item_type?: number;
  appid?: number;
  item_class?: number;
  item_name?: string;
  item_title?: string;
  item_description?: string;
  item_image_small?: string;
  item_image_large?: string;
  item_movie_webm?: string;
  item_movie_mp4?: string;
  item_movie_webm_small?: string;
  item_movie_mp4_small?: string;
};

export type ProfileItemsEquipped = {
  profile_background?: ProfileItemEquipped;
  mini_profile_background?: ProfileItemEquipped;
  avatar_frame?: ProfileItemEquipped;
  animated_avatar?: ProfileItemEquipped;
  profile_modifier?: ProfileItemEquipped;
};

export async function getProfileItemsEquipped(params: {
  steamId: string;
  apiKey?: string;
}): Promise<ProfileItemsEquipped | null> {
  const { steamId, apiKey } = params;
  if (!apiKey) return null;

  const query = new URLSearchParams({
    key: apiKey,
    steamid: steamId,
  });

  const url = `${STEAM_API_BASE}/IPlayerService/GetProfileItemsEquipped/v1/?${query.toString()}`;
  try {
    const data = await fetchJson<{ response: ProfileItemsEquipped }>(url);
    return data.response ?? null;
  } catch (e) {
    console.error("Error fetching profile items equipped:", e);
    return null;
  }
}

// --- Featured Games Types & Functions ---

export type FeaturedGame = {
  id: number;
  type: number;
  name: string;
  discounted: boolean;
  discount_percent: number;
  original_price: number | null;
  final_price: number | null;
  currency: string;
  large_capsule_image: string;
  small_capsule_image: string;
  header_image: string;
  windows_available: boolean;
  mac_available: boolean;
  linux_available: boolean;
  controller_support?: string;
};

export type FeaturedCategoriesResponse = {
  top_sellers?: { id: string; name: string; items: FeaturedGame[] };
  specials?: { id: string; name: string; items: FeaturedGame[] };
  new_releases?: { id: string; name: string; items: FeaturedGame[] };
  coming_soon?: { id: string; name: string; items: FeaturedGame[] };
};

// --- Wishlist Types & Functions ---

export type WishlistItem = {
  appid: number;
  priority: number;
  date_added: number;
};

export async function getWishlist(params: {
  steamId: string;
  apiKey?: string;
}): Promise<WishlistItem[]> {
  const { steamId, apiKey } = params;
  if (!apiKey) {
    console.warn("No API key provided for wishlist fetch");
    return [];
  }

  const query = new URLSearchParams({
    steamid: steamId,
    key: apiKey,
  });

  const url = `${STEAM_API_BASE}/IWishlistService/GetWishlist/v1/?${query.toString()}`;
  
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } }); // Cache for 1 hour
    if (!res.ok) {
      console.error(`Wishlist API error (${res.status})`);
      return [];
    }

    const data = await res.json();
    return data.response?.items ?? [];
  } catch (e) {
    console.error("Error fetching wishlist:", e);
    return [];
  }
}

export async function getFeaturedGames(): Promise<FeaturedGame[]> {
  const url = "https://store.steampowered.com/api/featuredcategories";
  
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } }); // Cache for 1 hour
    if (!res.ok) return [];

    const data: FeaturedCategoriesResponse = await res.json();
    
    // Combine top sellers and specials, prioritizing top sellers
    const topSellers = data.top_sellers?.items || [];
    const specials = data.specials?.items || [];
    
    // Create a unique list by appid, preferring top sellers order
    const seen = new Set<number>();
    const combined: FeaturedGame[] = [];
    
    for (const game of [...topSellers, ...specials]) {
      // Skip non-game items (like Steam Deck) and duplicates
      if (game.type === 0 && !seen.has(game.id)) {
        seen.add(game.id);
        combined.push(game);
      }
    }
    
    // Shuffle for variety and take top 20
    const shuffled = combined.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 20);
  } catch (e) {
    console.error("Error fetching featured games:", e);
    return [];
  }
}

// --- Most Played Games Types & Functions ---

export type MostPlayedGame = {
  rank: number;
  appId: number;
  name: string;
  currentPlayers: number;
  peakPlayers: number;
  storeUrl: string;
  headerImage: string;
};

export async function getMostPlayedGames(limit = 100): Promise<MostPlayedGame[]> {
  // SteamCharts shows 25 items per page
  const itemsPerPage = 25;
  const pagesToFetch = Math.ceil(limit / itemsPerPage);
  
  // Generate URLs for required pages
  // Page 1 is /top, Page 2 is /top/p.2, etc.
  const urls = Array.from({ length: pagesToFetch }, (_, i) => {
    const pageNum = i + 1;
    return pageNum === 1 
      ? "https://steamcharts.com/top" 
      : `https://steamcharts.com/top/p.${pageNum}`;
  });

  try {
    // Fetch all pages concurrently
    const responses = await Promise.all(
      urls.map(url => 
        fetch(url, { 
          next: { revalidate: 300 }, // Cache for 5 minutes
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        }).then(res => res.ok ? res.text() : null)
      )
    );

    const games: MostPlayedGame[] = [];
    
    // Process each page
    for (const html of responses) {
      if (!html) continue;

      // Split by table rows for more robust parsing
      // This avoids issues with greedy regex matching across too much content
      const rows = html.split('</tr>');

      for (const row of rows) {
        if (games.length >= limit) break;

        // Extract App ID and Name from the link
        // <a href="/app/730">Counter-Strike 2</a>
        const linkMatch = row.match(/<a[\s\S]*?href="\/app\/(\d+)"[^>]*>([\s\S]*?)<\/a>/i);
        if (!linkMatch) continue;

        const appId = parseInt(linkMatch[1], 10);
        let name = linkMatch[2].trim();
        // Remove any internal tags from name if present
        name = name.replace(/<[^>]+>/g, '').trim();

        // Extract numbers (Rank, Current, Peak, Hours)
        // Usually contained in <td class="num">
        const numMatches = [...row.matchAll(/<td[^>]*class="[^"]*num[^"]*"[^>]*>([\d,]+)<\/td>/gi)];
        
        // We need at least Current and Peak players. 
        // Rank might be in the first num cell or might not have class="num" depending on the page logic, 
        // but usually the first few TD's contain Rank (maybe), Name (link), Current(num), Peak(num), Hours(num).
        // Let's rely on finding the numbers.
        
        // SteamCharts Structure:
        // 1. rank (td, no class num usually?) -> checked source, it's just <td>1</td>
        // 2. name (td class right, or just td)
        // 3. current (td class num)
        // 4. peak (td class num)
        // 5. hours (td class num)
        
        if (numMatches.length >= 2) {
          // If we found 2+ num cells, usually they are Current, 24h Peak, All-time Peak
          const currentPlayers = parseInt(numMatches[0][1].replace(/,/g, ''), 10);
          const peakPlayers = parseInt(numMatches[1][1].replace(/,/g, ''), 10);
          
          // Rank extraction: try to find the number before the link
          // or just fallback to games.length + 1 if we are processing in order
          const rankMatch = row.match(/<td[^>]*>(\d+)<\/td>[\s\S]*?<a/i);
          const rank = rankMatch ? parseInt(rankMatch[1], 10) : games.length + 1;

          games.push({
            rank,
            appId,
            name,
            currentPlayers,
            peakPlayers,
            storeUrl: `https://store.steampowered.com/app/${appId}`,
            headerImage: `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg`,
          });
        }
      }
    }
    
    return games;
  } catch (e) {
    console.error("Error fetching most played games:", e);
    return [];
  }
}
