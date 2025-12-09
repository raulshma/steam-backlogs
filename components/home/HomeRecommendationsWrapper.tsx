
import { getLatestRecommendations } from "@/app/actions";
import { HomeRecommendations } from "@/components/HomeRecommendations";

export async function HomeRecommendationsWrapper() {
  const latestRecs = await getLatestRecommendations();

  if (!latestRecs) {
    return null;
  }

  return (
    <HomeRecommendations 
      steamId={latestRecs.steamId} 
      recommendations={latestRecs.recommendations}
      generatedAt={latestRecs.generatedAt}
    />
  );
}
