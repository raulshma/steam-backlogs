

import { Suspense } from "react";
import { cookies } from "next/headers";
import { Background } from "@/components/Background";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeRecommendationsWrapper } from "@/components/home/HomeRecommendationsWrapper";
import { HomeRecommendationsSkeleton } from "@/components/skeletons/HomeRecommendationsSkeleton";
import { SteamMostPlayed } from "@/components/home/SteamMostPlayed";
import { getRecentSearches } from "@/app/actions";

export default async function Home() {
  const cookieStore = await cookies();
  const apiKey = cookieStore.get("steam_api_key")?.value;
  const accessToken = cookieStore.get("steam_access_token")?.value;
  const hasCredentials = !!(apiKey && accessToken);

  const initialRecentSearches = await getRecentSearches();

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden">
      <Background />

      <HomeHeader />

      {/* Floating Most Played List */}
      <SteamMostPlayed />

      <HomeHero 
        initialRecentSearches={initialRecentSearches} 
        initialHasCredentials={hasCredentials}
      />
      
      <Suspense fallback={<HomeRecommendationsSkeleton />}>
        <HomeRecommendationsWrapper />
      </Suspense>

      <HomeFooter hasCredentials={hasCredentials} />
    </main>
  );
}

