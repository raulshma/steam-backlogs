import "server-only";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";
import { type OwnedGame } from "./steam-client";

interface GameAnalysis {
  played: {
    appid: number;
    name: string;
    playtimeHours: number;
    recentHours: number;
  }[];
  unplayed: {
    appid: number;
    name: string;
  }[];
}

interface Recommendation {
  appid: number;
  name: string;
  reasoning: string;
  confidenceScore: number;
}

interface RecommendationResult {
  recommendations: Recommendation[];
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

function analyzeGames(games: OwnedGame[]): GameAnalysis {
  const played = games
    .filter((g) => g.playtime_forever && g.playtime_forever > 30) // At least 30 minutes
    .map((g) => ({
      appid: g.appid,
      name: g.name || `Game ${g.appid}`,
      playtimeHours: Math.round((g.playtime_forever || 0) / 60 * 10) / 10,
      recentHours: Math.round((g.playtime_2weeks || 0) / 60 * 10) / 10,
    }))
    .sort((a, b) => b.playtimeHours - a.playtimeHours);

  const unplayed = games
    .filter((g) => !g.playtime_forever || g.playtime_forever < 30)
    .map((g) => ({
      appid: g.appid,
      name: g.name || `Game ${g.appid}`,
    }));

  return { played, unplayed };
}

function buildRecommendationPrompt(analysis: GameAnalysis, mood?: string | null, type?: string | null): string {
  const topGames = analysis.played.slice(0, 20);
  const recentGames = analysis.played
    .filter((g) => g.recentHours > 0)
    .slice(0, 10);

  // Build context based on filters
  let filterContext = "";
  if (mood || type) {
    filterContext = "\n\n## User Preferences\n";
    if (mood) {
      const moodDescriptions: Record<string, string> = {
        relaxing: "The user is looking for relaxing, calm, stress-free games",
        intense: "The user wants intense, high-stakes, challenging experiences",
        creative: "The user wants creative games where they can build and express themselves",
        social: "The user wants social games to play with friends or online communities",
        story: "The user is interested in story-driven games with rich narratives",
        competitive: "The user wants competitive games to test their skills against other players",
        cooperative: "The user prefers cooperative team-based gameplay experiences",
        exploration: "The user enjoys exploration and discovering new areas and secrets",
        nostalgic: "The user is in the mood for nostalgic, classic, or retro-style games",
        scary: "The user wants scary horror games with suspense and tension",
        cozy: "The user wants cozy, warm, comforting games",
        experimental: "The user is interested in experimental games with unique mechanics and innovative ideas",
      };
      filterContext += `Mood: ${moodDescriptions[mood] || mood}\n`;
    }
    if (type) {
      const typeDescriptions: Record<string, string> = {
        action: "Action games with fast-paced gameplay",
        strategy: "Strategy games requiring tactical thinking and planning",
        rpg: "RPG games with character progression and development",
        puzzle: "Puzzle games with brain teasers and problem-solving",
        simulation: "Simulation games with realistic experiences",
        adventure: "Adventure games with exploration and discovery",
        platformer: "Platformer games with jumping and running challenges",
        shooter: "Shooter games (FPS/TPS) with shooting mechanics",
        roguelike: "Roguelike or roguelite games with procedural generation and permadeath",
        horror: "Horror games with survival horror elements",
        fighting: "Fighting games with combat mechanics and combos",
        racing: "Racing games focused on speed and competition",
        sports: "Sports games featuring athletic competitions",
        survival: "Survival games with resource management and crafting",
        sandbox: "Sandbox games with open-world freedom",
        stealth: "Stealth games requiring sneaking and tactical approaches",
      };
      filterContext += `Preferred Type: ${typeDescriptions[type] || type}\n`;
    }
  }

  return `You are a game recommendation expert. Analyze the user's gaming patterns and recommend games from their library that they haven't played yet.
${filterContext}

## User's Gaming Pattern

### Top Played Games (by total hours):
${topGames.map((g, i) => `${i + 1}. "${g.name}" - ${g.playtimeHours}h total${g.recentHours > 0 ? ` (${g.recentHours}h recent)` : ""}`).join("\n")}

${recentGames.length > 0 ? `### Recently Active Games (last 2 weeks):
${recentGames.map((g) => `- "${g.name}" - ${g.recentHours}h`).join("\n")}` : ""}

### Unplayed Games in Library:
${analysis.unplayed.slice(0, 100).map((g) => `- "${g.name}" (ID: ${g.appid})`).join("\n")}

## Your Task

Based on collaborative filtering principles${mood || type ? ', the user\'s stated preferences,' : ''} and the user's play patterns:
1. Identify the user's gaming preferences (genres, playstyles, themes)
2. Recommend 5 games from their unplayed library that match these preferences
3. Explain WHY each game fits their taste based on their play history

## Output Format (JSON)

Return ONLY a valid JSON object with this structure:
{
  "recommendations": [
    {
      "appid": 123456,
      "name": "Game Name",
      "reasoning": "Why this game fits based on your play history",
      "confidenceScore": 0.85
    }
  ]
}

Rules:
- Recommend ONLY games from the unplayed list above
- Include the exact appid and name from the unplayed list
- Keep reasoning concise (1-2 sentences)
- Confidence score between 0 and 1
- Return 5 recommendations ordered by confidence (highest first)`;
}

export async function getGameRecommendations(
  games: OwnedGame[],
  aiModel: string,
  aiApiKey: string,
  mood?: string | null,
  type?: string | null
): Promise<RecommendationResult> {
  const analysis = analyzeGames(games);

  if (analysis.unplayed.length === 0) {
    return {
      recommendations: [],
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
    };
  }

  const openrouter = createOpenRouter({
    apiKey: aiApiKey,
  });

  const prompt = buildRecommendationPrompt(analysis, mood, type);

  const result = await generateText({
    model: openrouter.chat(aiModel),
    prompt,
    temperature: 0.7,
  });

  // Parse the AI response
  let recommendations: Recommendation[] = [];
  try {
    // Try to extract JSON from the response
    const jsonMatch = result.text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      recommendations = parsed.recommendations || [];
      
      // Validate recommendations
      recommendations = recommendations
        .filter((r) => r.appid && r.name && r.reasoning)
        .filter((r) => analysis.unplayed.some((g) => g.appid === r.appid))
        .slice(0, 5);
    }
  } catch (error) {
    console.error("Failed to parse AI recommendations:", error);
    // Return empty recommendations if parsing fails
    recommendations = [];
  }

  return {
    recommendations,
    inputTokens: result.usage?.inputTokens,
    outputTokens: result.usage?.outputTokens,
    totalTokens: result.usage?.totalTokens,
  };
}
