"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Copy, Check, ExternalLink, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlayerSummary {
  personaname: string;
  avatarfull: string;
}

interface CardPreviewProps {
  player: PlayerSummary;
  cardUrl: string;
}

type Theme = "neon" | "dark" | "light";

export function CardPreview({ player, cardUrl }: CardPreviewProps) {
  const [theme, setTheme] = React.useState<Theme>("neon");
  const [copiedFormat, setCopiedFormat] = React.useState<string | null>(null);

  const themedCardUrl = `${cardUrl}?theme=${theme}`;
  
  const embedFormats = {
    url: themedCardUrl,
    markdown: `![${player.personaname}'s Steam Stats](${themedCardUrl})`,
    html: `<img src="${themedCardUrl}" alt="${player.personaname}'s Steam Stats" />`,
    bbcode: `[img]${themedCardUrl}[/img]`,
  };

  const copyToClipboard = async (format: keyof typeof embedFormats) => {
    try {
      await navigator.clipboard.writeText(embedFormats[format]);
      setCopiedFormat(format);
      setTimeout(() => setCopiedFormat(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const themes: { id: Theme; label: string; colors: string[] }[] = [
    { id: "neon", label: "Neon", colors: ["#00f3ff", "#ff00ff"] },
    { id: "dark", label: "Dark", colors: ["#58a6ff", "#8b5cf6"] },
    { id: "light", label: "Light", colors: ["#0969da", "#8250df"] },
  ];

  return (
    <div className="space-y-6">
      {/* Theme Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-white/50">
          <Palette className="w-4 h-4" />
          <span className="font-mono uppercase tracking-wider text-xs">Theme</span>
        </div>
        <div className="flex gap-2">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={cn(
                "relative px-4 py-2 text-xs font-mono uppercase tracking-wider border transition-all",
                theme === t.id
                  ? "border-neon-cyan bg-neon-cyan/10 text-white"
                  : "border-white/10 text-white/50 hover:border-white/30 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})` }}
                />
                {t.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Live Card Preview */}
      <motion.div
        key={theme}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden border border-white/10 bg-panel-bg/60 backdrop-blur-xl p-8"
      >
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_30%_20%,rgba(0,243,255,0.1),transparent_45%)]" />
        
        <div className="relative flex flex-col items-center gap-4">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-white/40">Preview</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={themedCardUrl} 
            alt={`${player.personaname}'s Steam Stats Card`}
            className="max-w-full h-auto rounded-lg shadow-2xl"
          />
          <a
            href={themedCardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-mono text-neon-cyan hover:text-white transition-colors"
          >
            Open in new tab <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </motion.div>

      {/* Embed Codes */}
      <div className="space-y-4">
        <h2 className="text-lg font-display font-bold text-white uppercase tracking-wider">
          Embed Codes
        </h2>
        
        <div className="grid gap-3">
          {Object.entries(embedFormats).map(([format, code]) => (
            <div
              key={format}
              className="relative overflow-hidden border border-white/10 bg-black/40 p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono uppercase tracking-wider text-white/50 mb-2">
                    {format === "url" ? "Direct URL" : format.toUpperCase()}
                  </p>
                  <code className="block text-sm font-mono text-white/80 break-all bg-black/40 p-3 rounded border border-white/5">
                    {code}
                  </code>
                </div>
                <button
                  onClick={() => copyToClipboard(format as keyof typeof embedFormats)}
                  className={cn(
                    "shrink-0 p-2 border transition-all",
                    copiedFormat === format
                      ? "border-green-500 bg-green-500/10 text-green-400"
                      : "border-white/10 text-white/50 hover:border-neon-cyan hover:text-neon-cyan"
                  )}
                >
                  {copiedFormat === format ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Usage Tips */}
      <div className="border border-white/10 bg-black/40 p-4">
        <h3 className="text-sm font-display font-bold text-white uppercase tracking-wider mb-3">
          Usage Tips
        </h3>
        <ul className="space-y-2 text-xs text-white/60 font-mono">
          <li>• Use <span className="text-neon-cyan">Markdown</span> format for GitHub READMEs and Discord</li>
          <li>• Use <span className="text-neon-cyan">HTML</span> format for websites and blogs</li>
          <li>• Use <span className="text-neon-cyan">BBCode</span> format for forum signatures</li>
          <li>• Card data refreshes every 6 hours automatically</li>
        </ul>
      </div>
    </div>
  );
}
