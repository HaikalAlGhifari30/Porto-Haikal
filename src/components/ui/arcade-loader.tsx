"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HagLogo } from "@/components/hag-logo";
import { cn } from "@/lib/utils";

interface ArcadeLoaderProps {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * 13. HAG Arcade Loader — Rotating pixel ring, breathing/glowing logo, and bouncing dots.
 */
export function ArcadeLoader({
  label,
  size = "md",
  className,
}: ArcadeLoaderProps) {
  const shouldReduceMotion = useReducedMotion();

  const ringSizes = {
    sm: "w-12 h-12",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  const logoSizes = {
    sm: "xs" as const,
    md: "sm" as const,
    lg: "md" as const,
  };

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <div className={cn("relative flex items-center justify-center", ringSizes[size])}>
        {/* Rotating outer ring */}
        <motion.div
          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { repeat: Infinity, duration: 1.4, ease: "linear" }
          }
          className="absolute inset-0 border-3 border-black/15 dark:border-white/15 border-t-[#FACC15] border-r-[#FACC15] rounded-none"
        />

        {/* Breathing & glowing HAG Logo */}
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    "0 0 0px rgba(250,204,21,0)",
                    "0 0 18px rgba(250,204,21,0.55)",
                    "0 0 0px rgba(250,204,21,0)",
                  ],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { repeat: Infinity, duration: 1.6, ease: "easeInOut" }
          }
        >
          <HagLogo size={logoSizes[size]} />
        </motion.div>
      </div>

      {/* Bouncing pixel dots */}
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((idx) => (
          <motion.span
            key={idx}
            animate={
              shouldReduceMotion
                ? undefined
                : { y: [0, -5, 0], opacity: [0.5, 1, 0.5] }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    repeat: Infinity,
                    duration: 0.75,
                    delay: idx * 0.14,
                    ease: "easeInOut",
                  }
            }
            className="w-2 h-2 bg-[#FACC15] border border-black dark:border-white"
          />
        ))}
      </div>

      {label && (
        <span className="font-pixel text-[11px] font-bold uppercase tracking-widest text-zinc-700 dark:text-zinc-300">
          {label}
        </span>
      )}
    </div>
  );
}
