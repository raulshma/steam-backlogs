"use client";

import * as React from "react";
import { Brain, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Popover } from "@base-ui-components/react/popover";

interface GameRecommendationsProps {
  steamId: string;
  className?: string;
}

export function GameRecommendations({ steamId, className }: GameRecommendationsProps) {
  const [hasAiCredentials, setHasAiCredentials] = React.useState<boolean | null>(null);
  const [popoverOpen, setPopoverOpen] = React.useState(false);

  // Check if AI credentials are configured
  React.useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        setHasAiCredentials(data.hasAiCredentials || false);
      })
      .catch(() => {
        setHasAiCredentials(false);
      });
  }, []);

  // Don't render until we know credential status
  if (hasAiCredentials === null) {
    return null;
  }

  // If credentials not configured, show icon button with popover
  if (!hasAiCredentials) {
    return (
      <Popover.Root open={popoverOpen} onOpenChange={setPopoverOpen}>
        <Popover.Trigger
          className={cn(
            "inline-flex items-center justify-center p-2 clip-slant-right border border-white/20 bg-black/40 text-white/60 hover:text-neon-cyan hover:border-neon-cyan/40 transition-all",
            className
          )}
        >
          <Brain className="w-4 h-4" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} className="z-50">
            <Popover.Popup className="clip-slant-right border border-neon-cyan/30 bg-panel-bg/95 backdrop-blur-xl p-4 shadow-[0_0_30px_rgba(0,243,255,0.2)] max-w-sm">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 clip-slant-right bg-neon-cyan/10 border border-neon-cyan/30">
                    <Settings className="w-5 h-5 text-neon-cyan" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm uppercase tracking-wider text-white">
                      AI Setup Required
                    </h3>
                    <p className="mt-1 text-xs text-white/60 font-mono leading-relaxed">
                      Configure your AI model and OpenRouter API key to get personalized game recommendations.
                    </p>
                  </div>
                </div>
                <Link
                  href="/profile"
                  className="block w-full text-center clip-slant-right border border-neon-cyan/40 bg-neon-cyan/10 hover:bg-neon-cyan/20 px-4 py-2 text-xs font-display uppercase tracking-wider text-neon-cyan hover:text-white transition-all"
                  onClick={() => setPopoverOpen(false)}
                >
                  <Settings className="inline w-3 h-3 mr-2" />
                  Go to Profile Settings
                </Link>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  }

  // If configured, show link to recommendations page
  return (
    <Link
      href={`/profile/${steamId}/recommendations`}
      className={cn(
        "inline-flex items-center gap-2 clip-slant-right border px-4 py-1.5 text-xs font-display uppercase tracking-[0.2em] transition-all",
        "border-neon-cyan/40 text-neon-cyan hover:text-white hover:border-neon-cyan hover:bg-neon-cyan/10 hover:shadow-[0_0_15px_rgba(0,243,255,0.3)]",
        className
      )}
    >
      <Brain className="w-3.5 h-3.5" />
      AI Recommendations
    </Link>
  );
}
