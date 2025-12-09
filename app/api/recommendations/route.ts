import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getOwnedGames } from "@/lib/steam-client";
import { getGameRecommendations } from "@/lib/ai-recommendations";
import { 
  logAIRequest, 
  getCachedRecommendations, 
  saveRecommendations, 
  canRefreshRecommendations 
} from "@/app/actions";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const body = await request.json();
    const { steamId, forceRefresh = false, mood = null, type = null } = body;

    if (!steamId || typeof steamId !== "string") {
      return NextResponse.json(
        { error: "Steam ID is required" },
        { status: 400 }
      );
    }

    // Check if we can use cached recommendations (only if no filters applied)
    if (!forceRefresh && !mood && !type) {
      const cached = await getCachedRecommendations(steamId);
      
      if (cached) {
        const refreshStatus = await canRefreshRecommendations(steamId);
        
        if (!refreshStatus.allowed) {
          // Return cached recommendations
          return NextResponse.json({
            success: true,
            recommendations: JSON.parse(cached.recommendations),
            usage: {
              inputTokens: cached.inputTokens,
              outputTokens: cached.outputTokens,
              totalTokens: cached.totalTokens,
            },
            cached: true,
            generatedAt: cached.generatedAt,
            nextRefreshDate: refreshStatus.nextRefreshDate,
            daysRemaining: refreshStatus.daysRemaining,
            generationCount: refreshStatus.generationCount,
            generationsRemaining: refreshStatus.generationsRemaining,
            weeklyLimitReached: refreshStatus.weeklyLimitReached,
          });
        }
      }
    }

    // Check weekly generation limit before generating new recommendations
    const refreshStatus = await canRefreshRecommendations(steamId);
    
    if (refreshStatus.weeklyLimitReached) {
      return NextResponse.json(
        { 
          error: "Weekly generation limit reached",
          message: `You've generated recommendations 5 times this week. Please wait until ${new Date(refreshStatus.nextRefreshDate!).toLocaleDateString()} to generate new recommendations.`,
          weeklyLimitReached: true,
          generationCount: refreshStatus.generationCount,
          nextRefreshDate: refreshStatus.nextRefreshDate,
          daysRemaining: refreshStatus.daysRemaining,
        },
        { status: 429 }
      );
    }

    // Get credentials from cookies
    const cookieStore = await cookies();
    const apiKey = cookieStore.get("steam_api_key")?.value;
    const accessToken = cookieStore.get("steam_access_token")?.value;
    const aiModel = cookieStore.get("ai_model")?.value;
    const aiApiKey = cookieStore.get("ai_api_key")?.value;

    // Check if AI credentials are configured
    if (!aiModel || !aiApiKey) {
      return NextResponse.json(
        { 
          error: "AI credentials not configured",
          message: "Please configure your AI model and OpenRouter API key in profile settings" 
        },
        { status: 400 }
      );
    }

    // Fetch user's games
    const gamesResponse = await getOwnedGames({
      steamId,
      apiKey,
      accessToken,
    });

    if (!gamesResponse.games || gamesResponse.games.length === 0) {
      return NextResponse.json(
        { error: "No games found in library" },
        { status: 404 }
      );
    }

    // Get AI recommendations
    try {
      const result = await getGameRecommendations(
        gamesResponse.games,
        aiModel,
        aiApiKey,
        mood,
        type
      );

      const responseTime = Date.now() - startTime;

      // Save recommendations to cache
      await saveRecommendations({
        steamId,
        recommendations: result.recommendations,
        modelName: aiModel,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        totalTokens: result.totalTokens,
      });

      // Log the request anonymously (no user data)
      await logAIRequest({
        modelName: aiModel,
        responseTimeMs: responseTime,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        totalTokens: result.totalTokens,
        success: true,
      });

      return NextResponse.json({
        success: true,
        recommendations: result.recommendations,
        usage: {
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          totalTokens: result.totalTokens,
        },
        cached: false,
        generatedAt: new Date().toISOString(),
      });
    } catch (aiError) {
      const responseTime = Date.now() - startTime;
      const errorMessage = aiError instanceof Error ? aiError.message : "Unknown AI error";
      
      // Log the failed request
      await logAIRequest({
        modelName: aiModel,
        responseTimeMs: responseTime,
        success: false,
        errorType: errorMessage.substring(0, 255), // Limit error length
      });

      return NextResponse.json(
        { 
          error: "Failed to generate recommendations",
          message: errorMessage
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error in recommendations API:", error);
    
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
