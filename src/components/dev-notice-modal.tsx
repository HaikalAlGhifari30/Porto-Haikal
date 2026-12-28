"use client";

import { useState, useEffect, useCallback } from "react";
import { useSafeLang } from "@/store/lang";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
  Star,
  Zap,
  X,
  Gamepad2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

const LOADING_DURATION_MS = 3200;

function formatHudClock(date: Date, isEn: boolean) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const daysId = ["MINGGU", "SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];
  const daysEn = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  const monthsId = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
  const monthsEn = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const dayName = isEn ? daysEn[date.getDay()] : daysId[date.getDay()];
  const monthName = isEn ? monthsEn[date.getMonth()] : monthsId[date.getMonth()];
  return {
    time: `${hours}.${minutes}`,
    dateLabel: `${dayName}, ${date.getDate()} ${monthName}`,
  };
}

export function DevNoticeModal() {
  const pathname = usePathname();
  const { lang } = useSafeLang();
  const isEn = lang === "en";
  const [isOpen, setIsOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [clock, setClock] = useState(() => formatHudClock(new Date(), isEn));

  const handleDismiss = useCallback(() => {
    try {
      sessionStorage.setItem("hasSeenDevNotice", "true");
    } catch {
      // Ignore storage error in restricted webviews
    }
    setIsOpen(false);
  }, []);

  useEffect(() => {
    setClock(formatHudClock(new Date(), isEn));
  }, [isEn]);

  useEffect(() => {
    if (pathname?.startsWith("/cms")) return;
    try {
      const hasSeen = sessionStorage.getItem("hasSeenDevNotice");
      if (!hasSeen) {
        setIsOpen(true);
        setProgress(0);
      }
    } catch {
      setIsOpen(true);
      setProgress(0);
    }
  }, [pathname]);

  // Smooth loading progress from 0% to 100%, then auto-enter
  useEffect(() => {
    if (!isOpen) return;

    const startTime = performance.now();
    let frameId = 0;
    let closeTimeout: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / LOADING_DURATION_MS) * 100));
      setProgress(pct);

      if (pct < 100) {
        frameId = requestAnimationFrame(tick);
      } else {
        closeTimeout = setTimeout(() => {
          handleDismiss();
        }, 250);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      if (closeTimeout) clearTimeout(closeTimeout);
    };
  }, [isOpen, handleDismiss]);

  if (pathname?.startsWith("/cms")) {
    return null;
  }

  const completedTasks = [
    {
      label: isEn ? "Portfolio scenes & 2.5D room" : "Scene portofolio & ruang 2.5D",
      threshold: 25,
    },
    {
      label: isEn ? "Brokal AI & Live Chat" : "Brokal AI & Live Chat",
      threshold: 55,
    },
    {
      label: isEn ? "QA Case Studies & Bug Logs" : "Studi Kasus QA & Bug Logs",
      threshold: 85,
    },
  ];

  const remainingSeconds = Math.max(
    0,
    Math.ceil(((100 - progress) / 100) * (LOADING_DURATION_MS / 1000))
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          data-no-scene-scroll="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleDismiss();
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 14 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 14 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            data-no-scene-scroll="true"
            className="relative w-full max-w-lg rounded-2xl bg-[#111622]/95 border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.65)] text-white overflow-hidden my-auto cursor-default"
          >
            {/* Subtle warm top glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-amber-400/12 via-emerald-400/5 to-transparent" />

            {/* Top Game HUD Header */}
            <div className="relative px-4 sm:px-5 pt-4 pb-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              {/* Left: Clock + Date + Location (inspired by game HUD) */}
              <div className="flex items-center gap-3.5">
                <div>
                  <div className="text-2xl sm:text-[26px] font-black leading-none tracking-tight text-white tabular-nums">
                    {clock.time}
                  </div>
                  <div className="mt-1 text-[10px] font-bold tracking-wider uppercase text-zinc-300">
                    {clock.dateLabel}
                  </div>
                  <div className="text-[9px] font-semibold tracking-wider uppercase text-amber-300/90">
                    {isEn ? "HAIKAL'S QA BASE" : "MARKAS QA HAIKAL"}
                  </div>
                </div>

                <div className="hidden xs:block h-10 w-px bg-white/10" />

                {/* Reputation Stars + Energy/Loading Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                      {isEn ? "QUALITY" : "REPUTASI"}
                    </span>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      <Zap className="w-3 h-3 fill-emerald-400" />
                      {isEn ? "ENERGY" : "ENERGI"} {progress}%
                    </span>
                    <div className="w-24 sm:w-28 h-2 rounded-full bg-white/10 overflow-hidden border border-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-[width] duration-75"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Status Pills + Close */}
              <div className="flex items-center gap-1.5 ml-auto">
                <span className="px-2.5 py-1 rounded-full bg-amber-400 text-zinc-950 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-sm">
                  <Gamepad2 className="w-3 h-3" />
                  QA SIM
                </span>
                <button
                  onClick={handleDismiss}
                  aria-label={isEn ? "Close" : "Tutup"}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Main HUD Body */}
            <div className="relative p-4 sm:p-5 space-y-3.5">
              {/* Active Mission Card (inspired by MISI panel) */}
              <div className="rounded-xl bg-[#0B0F17]/90 border border-white/12 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                    <Compass className="w-3.5 h-3.5" />
                    <span>{isEn ? "ACTIVE MISSION" : "MISI HARI INI"}</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {completedTasks.filter((t) => progress >= t.threshold).length}/{completedTasks.length}
                  </span>
                </div>

                {/* Highlighted Active Quest */}
                <div className="rounded-lg bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent border border-emerald-400/35 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      {isEn ? "Explore Haikal's Portfolio" : "Jelajahi Portofolio Haikal"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/30 text-[10px] font-bold text-emerald-200">
                      COMO 1907
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-200 font-medium">
                    {isEn
                      ? "Quality Assurance Specialist • Manual, E2E & Regression Testing"
                      : "Quality Assurance Specialist • Manual, E2E & Regression Testing"}
                  </p>
                </div>

                {/* Checklist items */}
                <div className="space-y-1.5 pt-0.5">
                  {completedTasks.map((task) => {
                    const done = progress >= task.threshold;
                    return (
                      <div
                        key={task.label}
                        className="flex items-center justify-between text-xs px-1"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 transition-colors ${
                              done ? "text-emerald-400" : "text-zinc-600"
                            }`}
                          />
                          <span
                            className={`transition-colors ${
                              done ? "text-zinc-200 font-medium" : "text-zinc-500"
                            }`}
                          >
                            {task.label}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono ${
                            done ? "text-emerald-400" : "text-zinc-600"
                          }`}
                        >
                          {done ? "READY" : "..."}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Action Bar (inspired by warm cream button in game HUD) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    {progress < 100
                      ? isEn
                        ? `Preparing workspace... (${remainingSeconds}s)`
                        : `Menyiapkan ruang kerja... (${remainingSeconds}d)`
                      : isEn
                        ? "Workspace ready!"
                        : "Ruang kerja siap!"}
                  </span>
                </div>

                <button
                  onClick={handleDismiss}
                  className="px-5 py-2.5 rounded-xl bg-[#F6E8B1] hover:bg-[#FDE68A] text-zinc-950 font-extrabold text-xs sm:text-sm tracking-wide shadow-[0_4px_0_#B49746] active:translate-y-0.5 active:shadow-[0_2px_0_#B49746] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isEn ? "ENTER PORTFOLIO" : "MASUK PORTOFOLIO"}
                  </span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
