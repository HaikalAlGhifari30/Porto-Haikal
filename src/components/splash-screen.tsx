"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HagLogo } from "@/components/hag-logo";

/**
 * 14. Splash Screen — Spring-scaling logo, rising title, and smooth fade-out.
 * Shown once per browser session and skipped when Reduced Motion is enabled.
 */
export function SplashScreen() {
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || shouldReduceMotion) return;

    const alreadyShown = sessionStorage.getItem("hag_splash_shown");
    if (alreadyShown) return;

    sessionStorage.setItem("hag_splash_shown", "true");
    setVisible(true);

    const timer = setTimeout(() => {
      setVisible(false);
    }, 950);

    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FAF6ED] dark:bg-[#0A0E14] px-6 select-none pointer-events-auto"
        >
          <motion.div
            initial={{ scale: 0.55, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="mb-4"
          >
            <HagLogo size="xl" />
          </motion.div>

          <motion.div
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.16, duration: 0.35, ease: "easeOut" }}
            className="text-center space-y-1"
          >
            <p className="font-pixel font-black text-lg sm:text-xl tracking-wider uppercase text-black dark:text-white">
              HAIKAL AL GHIFARI
            </p>
            <p className="font-pixel text-[10px] sm:text-xs font-bold tracking-widest uppercase text-zinc-600 dark:text-[#FACC15]">
              QUALITY ASSURANCE PORTFOLIO
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
