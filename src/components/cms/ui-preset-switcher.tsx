"use client";

import { useState, useTransition } from "react";
import { updateUiPreset } from "@/actions/settings";
import { toast } from "sonner";
import { Check, ExternalLink, Gamepad2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface UiPresetSwitcherProps {
  initialPreset?: string | null;
}

const PRESETS = [
  {
    id: "retro" as const,
    badge: "UI A",
    title: "Retro 8-Bit Arcade",
    description:
      "Tampilan klasik bergaya arcade/pixel dengan navigasi per-scene dan border neo-brutalist.",
    icon: Gamepad2,
    previewHref: "/?ui=retro",
  },
  {
    id: "modern" as const,
    badge: "UI B",
    title: "Modern Editorial",
    description:
      "Tampilan baru yang bersih, modern, dan responsif dengan layout scroll kontemporer.",
    icon: Sparkles,
    previewHref: "/?ui=modern",
  },
];

export function UiPresetSwitcher({ initialPreset }: UiPresetSwitcherProps) {
  const normalized = initialPreset === "modern" ? "modern" : "retro";
  const [selected, setSelected] = useState<"retro" | "modern">(normalized);
  const [isPending, startTransition] = useTransition();

  const handleSelect = (preset: "retro" | "modern") => {
    if (preset === selected || isPending) return;
    const prev = selected;
    setSelected(preset);

    startTransition(async () => {
      try {
        const res = await updateUiPreset(preset);
        if (res.success) {
          toast.success(
            preset === "modern"
              ? "Frontend portofolio dialihkan ke UI B (Modern)"
              : "Frontend portofolio dialihkan ke UI A (Retro 8-Bit)"
          );
        } else {
          setSelected(prev);
          toast.error(res.error || "Gagal menyimpan preset UI");
        }
      } catch {
        setSelected(prev);
        toast.error("Terjadi kesalahan saat menyimpan preset UI");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PRESETS.map((preset) => {
          const isActive = selected === preset.id;
          const Icon = preset.icon;

          return (
            <motion.div
              key={preset.id}
              whileTap={{ scale: 0.985 }}
              onClick={() => handleSelect(preset.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSelect(preset.id);
                }
              }}
              className={cn(
                "relative p-4 sm:p-5 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 select-none",
                isActive
                  ? "border-amber-500 dark:border-[#FACC15] bg-amber-50/70 dark:bg-[#FACC15]/10 shadow-sm"
                  : "border-slate-200 dark:border-white/15 bg-slate-50/50 dark:bg-[#0E1217] hover:border-slate-400 dark:hover:border-white/30"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg border-2 flex items-center justify-center shrink-0",
                      isActive
                        ? "bg-[#FACC15] text-black border-black"
                        : "bg-white dark:bg-[#151B22] text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/20"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white dark:bg-white dark:text-black">
                        {preset.badge}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                        {preset.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                    isActive
                      ? "bg-emerald-500 border-emerald-600 text-white"
                      : "border-slate-300 dark:border-white/20 bg-white dark:bg-[#151B22]"
                  )}
                >
                  {isActive && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
                <span
                  className={cn(
                    "font-semibold",
                    isActive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500 dark:text-zinc-500"
                  )}
                >
                  {isPending && isActive
                    ? "Menyimpan..."
                    : isActive
                    ? "Aktif di Halaman Publik"
                    : "Klik untuk mengaktifkan"}
                </span>

                <a
                  href={preset.previewHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-[#FACC15]"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
