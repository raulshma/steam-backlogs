"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowLeft, Settings } from "lucide-react";
import { ProfileForm } from "@/components/ProfileForm";
import { Background } from "@/components/Background";

export default function ProfilePage() {
  const router = useRouter();

  const handleSuccess = () => {
    // Optionally redirect after success
    setTimeout(() => {
      router.push("/");
    }, 1500);
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden">
      <Background />

      <div className="w-full max-w-5xl z-10 flex flex-col items-center gap-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full flex items-center justify-between"
        >
          {/* Back Button */}
          <button
            onClick={() => router.push("/")}
            className="group flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-neon-cyan/50 transition-all duration-300"
          >
            <ArrowLeft className="w-5 h-5 text-white/40 group-hover:text-neon-cyan transition-colors duration-300" />
            <span className="text-sm font-display tracking-wider text-white/60 group-hover:text-white uppercase">
              Back
            </span>
          </button>

          {/* Title */}
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-neon-cyan animate-pulse-slow" />
            <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tighter text-transparent bg-clip-text bg-linear-to-r from-neon-cyan to-neon-magenta">
              PROFILE
            </h1>
          </div>

          {/* Spacer for layout balance */}
          <div className="w-24" />
        </motion.div>

        {/* Profile Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="w-full"
        >
          <ProfileForm onSuccess={handleSuccess} />
        </motion.div>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="flex items-center gap-8 text-xs text-white/30 font-mono uppercase tracking-widest"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>System Online</span>
          </div>
          <span>•</span>
          <span>Encryption: AES-256</span>
          <span>•</span>
          <span>Status: Secure</span>
        </motion.div>
      </div>

      {/* Scanning Line Effect */}
      <motion.div
        initial={{ top: "-10%" }}
        animate={{ top: "110%" }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute left-0 right-0 h-px bg-linear-to-r from-transparent via-neon-magenta/30 to-transparent blur-sm pointer-events-none z-20"
      />
    </main>
  );
}
