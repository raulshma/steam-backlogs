import type { Metadata } from "next";
import { Rajdhani, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Steam Backlogs",
  description: "Visualize and conquer your Steam library",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={cn(
          rajdhani.variable,
          inter.variable,
          "antialiased bg-black text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-100"
        )}
      >
        {children}
      </body>
    </html>
  );
}
