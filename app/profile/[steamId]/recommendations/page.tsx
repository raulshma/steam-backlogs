import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RecommendationsContent } from "@/components/RecommendationsContent";

interface PageProps {
  params: Promise<{
    steamId: string;
  }>;
}

export default async function RecommendationsPage({ params }: PageProps) {
  const { steamId } = await params;

  if (!steamId) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-deep-bg">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-white/60 font-mono">Loading recommendations...</div>
        </div>
      }>
        <RecommendationsContent steamId={steamId} />
      </Suspense>
    </div>
  );
}
