"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Eye, EyeOff, Save, Check, AlertCircle, Sparkles, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfileFormProps {
  onSuccess?: () => void;
}

export function ProfileForm({ onSuccess }: ProfileFormProps) {
  const [apiKey, setApiKey] = React.useState("");
  const [accessToken, setAccessToken] = React.useState("");
  const [aiModel, setAiModel] = React.useState("openai/gpt-4o-mini");
  const [aiApiKey, setAiApiKey] = React.useState("");
  const [showApiKey, setShowApiKey] = React.useState(false);
  const [showToken, setShowToken] = React.useState(false);
  const [showAiApiKey, setShowAiApiKey] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const [focusedField, setFocusedField] = React.useState<string | null>(null);
  
  // Track original masked values to detect changes
  const [originalValues, setOriginalValues] = React.useState<{
    apiKey: string;
    accessToken: string;
    aiModel: string;
    aiApiKey: string;
  }>({ apiKey: "", accessToken: "", aiModel: "", aiApiKey: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Build update object with only changed fields
    const updates: Partial<{
      apiKey: string;
      accessToken: string;
      aiModel: string;
      aiApiKey: string;
    }> = {};

    // Only include fields that have changed from original masked values
    if (apiKey.trim() && apiKey !== originalValues.apiKey) {
      updates.apiKey = apiKey.trim();
    }
    if (accessToken.trim() && accessToken !== originalValues.accessToken) {
      updates.accessToken = accessToken.trim();
    }
    if (aiModel.trim() && aiModel !== originalValues.aiModel) {
      updates.aiModel = aiModel.trim();
    }
    if (aiApiKey.trim() && aiApiKey !== originalValues.aiApiKey) {
      updates.aiApiKey = aiApiKey.trim();
    }

    // Check if at least Steam credentials are present (either unchanged or new)
    const hasApiKey = apiKey.trim() !== "";
    const hasAccessToken = accessToken.trim() !== "";
    
    if (!hasApiKey || !hasAccessToken) {
      setError("Steam API Key and Access Token are required");
      return;
    }

    // If no fields changed, show success without making request
    if (Object.keys(updates).length === 0) {
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save credentials");
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch existing credentials on mount
  React.useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        // Store original masked values for comparison
        const original = {
          apiKey: data.apiKey || "",
          accessToken: data.accessToken || "",
          aiModel: data.aiModel || "openai/gpt-4o-mini",
          aiApiKey: data.aiApiKey || "",
        };
        setOriginalValues(original);
        
        // Prefill with masked versions if they exist
        if (data.apiKey) {
          setApiKey(data.apiKey);
        }
        if (data.accessToken) {
          setAccessToken(data.accessToken);
        }
        if (data.aiModel) {
          setAiModel(data.aiModel);
        }
        if (data.aiApiKey) {
          setAiApiKey(data.aiApiKey);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch credentials:", err);
      });
  }, []);

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        {/* Decorative Background Glow */}
        <div className="absolute -inset-4 bg-linear-to-r from-neon-cyan/20 via-neon-magenta/20 to-neon-cyan/20 opacity-30 blur-3xl animate-pulse-slow" />

        {/* Main Panel */}
        <div className="relative bg-panel-bg/50 backdrop-blur-2xl border border-white/10 p-8 clip-path-slant">
          {/* Inner Content */}
          <div className="relative space-y-8">
            {/* Header */}
            <div className="text-center space-y-2 pb-6 border-b border-white/10">
              <motion.h2
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-display font-bold tracking-wider text-transparent bg-clip-text bg-linear-to-r from-neon-cyan via-white to-neon-magenta"
              >
                STEAM CREDENTIALS
              </motion.h2>
              <p className="text-sm text-white/40 font-mono uppercase tracking-widest">
                Secure Configuration Panel
              </p>
            </div>

            {/* API Key Input */}
            <div className="space-y-3">
              <label className="block text-sm font-display font-semibold tracking-wider text-neon-cyan/90 uppercase">
                <span className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  Steam API Key
                  <a
                    href="https://steamcommunity.com/dev/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-normal normal-case text-white/40 hover:text-neon-cyan transition-colors flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-3 h-3" />
                    Get API Key
                  </a>
                </span>
              </label>
              <div className="relative group">
                {/* Glow effect on focus */}
                <div
                  className={cn(
                    "absolute -inset-1 bg-linear-to-r from-neon-cyan to-neon-cyan/50 opacity-0 blur transition-opacity duration-500",
                    focusedField === "apiKey" && "opacity-60"
                  )}
                />
                <div className="relative bg-deep-bg border border-white/10 p-1">
                  <div className="flex items-center bg-black/50 backdrop-blur-sm">
                    <input
                      type={showApiKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      onFocus={() => setFocusedField("apiKey")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="ENTER YOUR STEAM API KEY"
                      className="flex-1 px-4 py-4 bg-transparent text-white/90 font-mono text-sm placeholder:text-white/20 focus:outline-none tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="px-4 text-white/40 hover:text-neon-cyan transition-colors duration-300"
                    >
                      {showApiKey ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
                {/* Corner accents */}
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-neon-cyan" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-neon-cyan" />
              </div>
              <p className="text-xs text-white/30 font-mono">
                {apiKey.length} characters
              </p>
            </div>

            {/* Access Token Input */}
            <div className="space-y-3">
              <label className="block text-sm font-display font-semibold tracking-wider text-neon-magenta/90 uppercase">
                <span className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  Steam Access Token
                  <a
                    href="https://store.steampowered.com/pointssummary/ajaxgetasyncconfig"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-normal normal-case text-white/40 hover:text-neon-magenta transition-colors flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-3 h-3" />
                    Get Token
                  </a>
                </span>
              </label>
              <div className="relative group">
                {/* Glow effect on focus */}
                <div
                  className={cn(
                    "absolute -inset-1 bg-linear-to-r from-neon-magenta to-neon-magenta/50 opacity-0 blur transition-opacity duration-500",
                    focusedField === "accessToken" && "opacity-60"
                  )}
                />
                <div className="relative bg-deep-bg border border-white/10 p-1">
                  <div className="flex items-center bg-black/50 backdrop-blur-sm">
                    <input
                      type={showToken ? "text" : "password"}
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                      onFocus={() => setFocusedField("accessToken")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="ENTER YOUR STEAM ACCESS TOKEN"
                      className="flex-1 px-4 py-4 bg-transparent text-white/90 font-mono text-sm placeholder:text-white/20 focus:outline-none tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="px-4 text-white/40 hover:text-neon-magenta transition-colors duration-300"
                    >
                      {showToken ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
                {/* Corner accents */}
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-neon-magenta" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-neon-magenta" />
              </div>
              <p className="text-xs text-white/30 font-mono">
                {accessToken.length} characters
              </p>
            </div>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-panel-bg/50 px-4 text-xs font-mono uppercase tracking-widest text-white/40">
                  AI Configuration (Optional)
                </span>
              </div>
            </div>

            {/* AI Model Input */}
            <div className="space-y-3">
              <label className="block text-sm font-display font-semibold tracking-wider text-neon-cyan/90 uppercase">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Model
                </span>
              </label>
              <div className="relative group">
                <div
                  className={cn(
                    "absolute -inset-1 bg-linear-to-r from-neon-cyan to-neon-cyan/50 opacity-0 blur transition-opacity duration-500",
                    focusedField === "aiModel" && "opacity-60"
                  )}
                />
                <div className="relative bg-deep-bg border border-white/10 p-1">
                  <div className="flex items-center bg-black/50 backdrop-blur-sm">
                    <input
                      type="text"
                      value={aiModel}
                      onChange={(e) => setAiModel(e.target.value)}
                      onFocus={() => setFocusedField("aiModel")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="e.g., openai/gpt-4o-mini, anthropic/claude-3-haiku"
                      className="flex-1 px-4 py-4 bg-transparent text-white/90 font-mono text-sm placeholder:text-white/20 focus:outline-none tracking-wider"
                    />
                  </div>
                </div>
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-neon-cyan" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-neon-cyan" />
              </div>
              <p className="text-xs text-white/30 font-mono">
                OpenRouter model ID for recommendations
              </p>
            </div>

            {/* AI API Key Input */}
            <div className="space-y-3">
              <label className="block text-sm font-display font-semibold tracking-wider text-neon-magenta/90 uppercase">
                <span className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  OpenRouter API Key
                  <a
                    href="https://openrouter.ai/settings/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-normal normal-case text-white/40 hover:text-neon-magenta transition-colors flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-3 h-3" />
                    Get API Key
                  </a>
                </span>
              </label>
              <div className="relative group">
                {/* Glow effect on focus */}
                <div
                  className={cn(
                    "absolute -inset-1 bg-linear-to-r from-neon-magenta to-neon-magenta/50 opacity-0 blur transition-opacity duration-500",
                    focusedField === "accessToken" && "opacity-60"
                  )}
                />
                <div className="relative bg-deep-bg border border-white/10 p-1">
                  <div className="flex items-center bg-black/50 backdrop-blur-sm">
                    <input
                      type={showAiApiKey ? "text" : "password"}
                      value={aiApiKey}
                      onChange={(e) => setAiApiKey(e.target.value)}
                      onFocus={() => setFocusedField("aiApiKey")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="ENTER YOUR OPENROUTER API KEY (OPTIONAL)"
                      className="flex-1 px-4 py-4 bg-transparent text-white/90 font-mono text-sm placeholder:text-white/20 focus:outline-none tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAiApiKey(!showAiApiKey)}
                      className="px-4 text-white/40 hover:text-neon-magenta transition-colors duration-300"
                    >
                      {showAiApiKey ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
                {/* Corner accents */}
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-neon-magenta" />
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-neon-magenta" />
              </div>
              <p className="text-xs text-white/30 font-mono">
                {aiApiKey.length} characters - Get your key at openrouter.ai
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <motion.button
                type="submit"
                disabled={isLoading || success}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "relative w-full py-4 px-6 font-display font-bold text-lg tracking-widest uppercase overflow-hidden transition-all duration-300",
                  success
                    ? "bg-green-500/20 text-green-400 border-green-500/50"
                    : "bg-linear-to-r from-neon-cyan/10 to-neon-magenta/10 hover:from-neon-cyan/20 hover:to-neon-magenta/20 text-white border-white/20",
                  "border-2 clip-path-slant"
                )}
              >
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {isLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/20 border-t-neon-cyan rounded-full"
                      />
                      Processing...
                    </>
                  ) : success ? (
                    <>
                      <Check className="w-5 h-5" />
                      Saved Successfully
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Save Credentials
                    </>
                  )}
                </span>
                {/* Animated background on hover */}
                <motion.div
                  className="absolute inset-0 bg-linear-to-r from-neon-cyan/20 to-neon-magenta/20"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              </motion.button>
            </div>

            {/* Error/Success Messages */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 text-red-400 font-display tracking-wide"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 text-green-400 font-display tracking-wide"
                >
                  <Check className="w-5 h-5 shrink-0" />
                  <span>Credentials saved securely</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Main Panel Corner Accents */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-neon-cyan -translate-x-2 -translate-y-2" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-neon-magenta translate-x-2 -translate-y-2" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-neon-magenta -translate-x-2 translate-y-2" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-neon-cyan translate-x-2 translate-y-2" />
        </div>

        {/* Hexagonal pattern overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-5">
          <div className="hexagon-pattern" />
        </div>
      </form>

      {/* Info Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 p-4 bg-white/5 border border-white/10 backdrop-blur-sm"
      >
        <p className="text-xs text-white/40 font-mono leading-relaxed">
          <span className="text-neon-cyan">SECURE:</span> Your credentials are
          stored in HTTP-only cookies and cannot be accessed by client-side
          JavaScript. <span className="text-neon-magenta">ENCRYPTED:</span>{" "}
          All data is transmitted securely over HTTPS.
        </p>
      </motion.div>
    </div>
  );
}
