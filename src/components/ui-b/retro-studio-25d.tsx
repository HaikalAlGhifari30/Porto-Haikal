"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Monitor,
  Moon,
  Music,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  VolumeX,
  X,
} from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa6";
import { toast } from "sonner";
import { vintageRadio, type RadioStatus } from "./radio-audio";
import { parseProjectImages } from "@/lib/project-images";
import { RollingNumber, StaggerContainer, StaggerItem } from "@/components/ui/motion-primitives";
import { cn } from "@/lib/utils";

export type RetroSceneId = "desk" | "projects" | "skills" | "wall" | "cv" | "gallery" | "contact";
export type StudioTimeOfDay = "morning" | "evening" | "night";

function getStudioTimeOfDay(date: Date = new Date()): StudioTimeOfDay {
  const hour = date.getHours();
  const minutes = date.getMinutes();
  if (hour >= 5 && hour < 15) return "morning";
  if (hour >= 15 && (hour < 18 || (hour === 18 && minutes < 30))) return "evening";
  return "night";
}

const STUDIO_BG_MAP: Record<StudioTimeOfDay, string> = {
  morning: "/studio/retro-desk-morning.jpg",
  evening: "/studio/retro-desk-evening.jpg",
  night: "/studio/retro-desk.jpg",
};

const SEGMENT_MAP: Record<string, [boolean, boolean, boolean, boolean, boolean, boolean, boolean]> = {
  // [top, topRight, bottomRight, bottom, bottomLeft, topLeft, middle]
  "0": [true, true, true, true, true, true, false],
  "1": [false, true, true, false, false, false, false],
  "2": [true, true, false, true, true, false, true],
  "3": [true, true, true, true, false, false, true],
  "4": [false, true, true, false, false, true, true],
  "5": [true, false, true, true, false, true, true],
  "6": [true, false, true, true, true, true, true],
  "7": [true, true, true, false, false, false, false],
  "8": [true, true, true, true, true, true, true],
  "9": [true, true, true, true, false, true, true],
};

function SevenSegmentDigit({ digit, eerie = false }: { digit: string; eerie?: boolean }) {
  const segs = SEGMENT_MAP[digit] ?? SEGMENT_MAP["0"];
  const on = eerie ? "rgba(220, 38, 38, 0.95)" : "rgba(24, 30, 18, 0.88)";
  const off = eerie ? "rgba(220, 38, 38, 0.12)" : "rgba(24, 30, 18, 0.06)";
  return (
    <svg viewBox="0 0 24 40" className="h-full w-auto overflow-visible" aria-hidden="true">
      {/* Top */}
      <polygon points="3,1 21,1 17.5,5.5 6.5,5.5" fill={segs[0] ? on : off} />
      {/* Top-Right */}
      <polygon points="22,2 22,18.5 18,16 18,6" fill={segs[1] ? on : off} />
      {/* Bottom-Right */}
      <polygon points="22,21.5 22,38 18,34 18,24" fill={segs[2] ? on : off} />
      {/* Bottom */}
      <polygon points="3,39 21,39 17.5,34.5 6.5,34.5" fill={segs[3] ? on : off} />
      {/* Bottom-Left */}
      <polygon points="2,21.5 2,38 6,34 6,24" fill={segs[4] ? on : off} />
      {/* Top-Left */}
      <polygon points="2,2 2,18.5 6,16 6,6" fill={segs[5] ? on : off} />
      {/* Middle */}
      <polygon points="3.5,20 6.5,17.5 17.5,17.5 20.5,20 17.5,22.5 6.5,22.5" fill={segs[6] ? on : off} />
    </svg>
  );
}

const SCENE_ORDER: RetroSceneId[] = ["desk", "projects", "skills", "wall", "contact"];

interface RetroStudio25DProps {
  settings?: any;
  projects?: any[];
  skills?: any[];
  experiences?: any[];
  educations?: any[];
  certificates?: any[];
  organizations?: any[];
  galleryItems?: any[];
  isEn: boolean;
  bottomLeftSlot?: React.ReactNode;
}

export function RetroStudio25D({
  settings,
  projects = [],
  skills = [],
  experiences = [],
  educations = [],
  certificates = [],
  organizations = [],
  galleryItems = [],
  isEn,
  bottomLeftSlot,
}: RetroStudio25DProps) {
  const reducedMotion = useReducedMotion();
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [scene, setScene] = useState<RetroSceneId>("desk");
  const [isZoomingToMonitor, setIsZoomingToMonitor] = useState(false);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [radioStatus, setRadioStatus] = useState<RadioStatus>("idle");
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [projIndex, setProjIndex] = useState(0);
  const [selectedCert, setSelectedCert] = useState<any | null>(null);
  const [wallTab, setWallTab] = useState<"about" | "certs" | "journey" | "orgs">("about");
  const [lampOn, setLampOn] = useState(true);
  const [coffeeToast, setCoffeeToast] = useState(false);
  const [selectedPolaroid, setSelectedPolaroid] = useState<any | null>(null);
  const [expandedExp, setExpandedExp] = useState<Record<number, boolean>>({});
  const [typedLineIdx, setTypedLineIdx] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState<StudioTimeOfDay>("night");
  const [clockText, setClockText] = useState("--:--:--");
  const [dateText, setDateText] = useState("");
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [clockMode, setClockMode] = useState<"clock" | "timer">("clock");
  const [isNoirMode, setIsNoirMode] = useState(true);
  const [normalTrack, setNormalTrack] = useState<"lofi-synth" | "mp3">("lofi-synth");
  const isTransitionLockedRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  const studioBg = isNoirMode ? "/studio/retro-desk-creepy.jpg" : STUDIO_BG_MAP[timeOfDay];

  // Sync CMS radio track settings (YouTube or Audio URL) into the audio engine
  useEffect(() => {
    vintageRadio.configureUrls({
      normalUrl: settings?.radioNormalUrl,
      noirUrl: settings?.radioNoirUrl,
      sameTrack: settings?.radioSameTrack,
    });
  }, [settings?.radioNormalUrl, settings?.radioNoirUrl, settings?.radioSameTrack]);

  useEffect(() => {
    return vintageRadio.subscribeStatus((status) => {
      setRadioStatus(status);
      if (status === "fallback") {
        toast.info(
          isEn
            ? "YouTube embed blocked by owner — switched to built-in studio audio."
            : "Embed YouTube diblokir pemilik video — beralih ke audio bawaan studio."
        );
      }
    });
  }, [isEn]);

  // Sync studio clock, window lighting, and live session timer every second
  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      setTimeOfDay(getStudioTimeOfDay(now));
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      setClockText(`${hh}:${mm}:${ss}`);

      const daysId = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
      const daysEn = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
      const monthsId = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
      const monthsEn = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
      const d = isEn ? daysEn[now.getDay()] : daysId[now.getDay()];
      const m = isEn ? monthsEn[now.getMonth()] : monthsId[now.getMonth()];
      setDateText(`${d}, ${now.getDate()} ${m}`);
    };
    syncClock();
    const timer = window.setInterval(() => {
      syncClock();
      setTimerSeconds((prev) => (isTimerRunning ? prev + 1 : prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isEn, isTimerRunning]);

  // 0-100% Loading Screen
  useEffect(() => {
    if (reducedMotion) {
      setLoadProgress(100);
      setIsLoaded(true);
      return;
    }
    let cur = 0;
    const id = window.setInterval(() => {
      cur += Math.floor(Math.random() * 18) + 20;
      if (cur >= 100) {
        setLoadProgress(100);
        window.clearInterval(id);
        window.setTimeout(() => setIsLoaded(true), 220);
      } else {
        setLoadProgress(cur);
      }
    }, 65);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      vintageRadio.stop();
    };
  }, []);

  // Typewriter cycling inside CRT screen
  useEffect(() => {
    const id = window.setInterval(() => {
      setTypedLineIdx((prev) => (prev + 1) % 3);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  const enterProjectsPortal = useCallback(() => {
    vintageRadio.playSfx("portal", sfxEnabled);
    if (reducedMotion || scene !== "desk") {
      setScene("projects");
      return;
    }
    setIsZoomingToMonitor(true);
    window.setTimeout(() => {
      setScene("projects");
      setIsZoomingToMonitor(false);
    }, 520);
  }, [reducedMotion, scene, sfxEnabled]);

  const handleToggleRadio = async () => {
    vintageRadio.playSfx("switch", sfxEnabled);
    const playing = await vintageRadio.toggle(isNoirMode ? "noir" : "normal");
    setIsRadioPlaying(playing);
  };

  // Keyboard ESC / Quick Back to Desk (no accidental wheel scene switching!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedCert || selectedPolaroid) {
          setSelectedCert(null);
          setSelectedPolaroid(null);
        } else if (scene !== "desk") {
          vintageRadio.playSfx("click", sfxEnabled);
          setScene("desk");
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scene, selectedCert, selectedPolaroid, sfxEnabled]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || (scene !== "desk" && scene !== "contact")) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const currentProject = projects[projIndex] || projects[0];
  const email = settings?.email || "alghifaribahren03@gmail.com";
  const linkedin = settings?.linkedin || "https://www.linkedin.com/in/haikalalghifari/";
  const instagram = settings?.instagram || "https://www.instagram.com/alghfri_bhren/";
  const cvUrl =
    settings?.heroCtaLink &&
    settings.heroCtaLink !== "#" &&
    settings.heroCtaLink !== "#projects"
      ? settings.heroCtaLink
      : "/cv-haikal-al-ghifari.pdf";

  const sceneLabels: Record<RetroSceneId, string> = {
    desk: isEn ? "01 STUDIO DESK" : "01 MEJA STUDIO",
    projects: isEn ? "02 CRT PROJECTS" : "02 PROYEK CRT",
    skills: isEn ? "03 QA CORRIDOR" : "03 LORONG SKILL",
    wall: isEn ? "04 STUDIO WALL" : "04 DINDING STUDIO",
    cv: "05 CURRICULUM VITAE",
    gallery: isEn ? "06 PHOTO GALLERY" : "06 GALERI FOTO",
    contact: isEn ? "07 CONNECT" : "07 KONTAK",
  };

  const skillCategories = [
    {
      title: isEn ? "QA & TESTING" : "PENGUJIAN QA",
      items: skills.filter((s) => s.category === "Frontend"),
    },
    {
      title: isEn ? "SYSTEM ANALYSIS" : "ANALISIS SISTEM",
      items: skills.filter((s) => s.category === "Backend"),
    },
    {
      title: isEn ? "TOOLS & API" : "PERANGKAT & API",
      items: skills.filter((s) => s.category === "Database"),
    },
    {
      title: isEn ? "LEADERSHIP" : "KEPEMIMPINAN",
      items: skills.filter((s) => s.category === "Tools"),
    },
  ].filter((c) => c.items.length > 0);

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative w-full h-full bg-[#0A0E17] text-zinc-100 overflow-hidden select-none"
    >
      {/* 1. Loading Screen (0 - 100%) */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 z-50 bg-[#0A0F1C] flex flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-[#FACC15] mb-2">
              90S RETRO QA STUDIO
            </p>
            <h2 className="text-2xl sm:text-4xl font-pixel font-black tracking-tight text-white uppercase">
              HAIKAL AL GHIFARI
            </h2>
            <div className="w-56 sm:w-64 h-2 bg-white/10 rounded-full overflow-hidden mt-5 border border-white/15">
              <div
                className="h-full bg-[#FACC15] transition-all duration-100"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs font-mono text-zinc-400">
              {isEn ? "Loading retro studio..." : "Memuat studio retro..."} {loadProgress}%
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Bottom-Left Radio + Noir + Utility Slot (Responsive wrap on narrow phones) */}
      <div className="flex flex-wrap max-w-[calc(100vw-5.5rem)] sm:max-w-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-40 items-center gap-1.5">
        <button
          type="button"
          onClick={handleToggleRadio}
          className={cn(
            "inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono font-semibold border backdrop-blur-md transition-all cursor-pointer",
            isRadioPlaying
              ? "bg-[#FACC15] text-black border-[#FACC15]"
              : "bg-zinc-950/80 text-zinc-200 border-white/15 hover:border-[#FACC15]/60"
          )}
        >
          {radioStatus === "loading" ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : isRadioPlaying ? (
            <Music className="w-3 h-3 animate-pulse" />
          ) : (
            <VolumeX className="w-3 h-3" />
          )}
          <span>
            {radioStatus === "loading"
              ? isEn ? "RADIO..." : "MEMUAT..."
              : isRadioPlaying
                ? `RADIO • ${vintageRadio.getTrackLabel(isEn)}`
                : "RADIO"}
          </span>
        </button>

        {isRadioPlaying && !isNoirMode && !vintageRadio.hasCustomTrackForMode("normal") && (
          <button
            type="button"
            onClick={async () => {
              vintageRadio.playSfx("click", sfxEnabled);
              const next = await vintageRadio.nextNormalTrack();
              setNormalTrack(next);
            }}
            className="px-2 py-1.5 rounded-full text-[10px] font-mono font-bold border border-[#FACC15]/50 bg-zinc-950/85 text-[#FACC15] hover:bg-[#FACC15] hover:text-black backdrop-blur-md transition-all cursor-pointer"
            title={isEn ? "Switch between built-in Lo-Fi & MP3" : "Ganti antara Lo-Fi bawaan & MP3"}
          >
            {normalTrack === "lofi-synth" ? "LO-FI ↻" : "MP3 ↻"}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            vintageRadio.playSfx("switch", sfxEnabled);
            const next = !isNoirMode;
            setIsNoirMode(next);
            void vintageRadio.setMode(next ? "noir" : "normal");
          }}
          className={cn(
            "px-2 py-1.5 rounded-full text-[10px] font-mono font-bold border backdrop-blur-md transition-all cursor-pointer",
            isNoirMode
              ? "bg-red-950/85 text-red-300 border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.25)]"
              : "bg-zinc-950/80 text-zinc-300 border-white/15 hover:border-[#FACC15]/60"
          )}
          title={isEn ? "Toggle Detective Noir Mode" : "Mode Detektif Noir / Creepy"}
        >
          NOIR {isNoirMode ? "ON" : "OFF"}
        </button>

        {bottomLeftSlot}
      </div>

      {/* Clean Point-and-Click Desk (No scroll dots or scrollbars) */}

      {/* Game-style [X] Close Button in Top-Right when inside any component */}
      {scene !== "desk" && (
        <div className="absolute top-3 right-3 sm:top-4 sm:right-5 z-40">
          <button
            type="button"
            onClick={() => {
              vintageRadio.playSfx("click", sfxEnabled);
              setScene("desk");
            }}
            className="group relative w-10 h-10 flex items-center justify-center bg-[#140E0A]/95 hover:bg-[#FACC15] text-[#FACC15] hover:text-black border-2 border-[#FACC15] shadow-[4px_4px_0_#000] cursor-pointer transition-colors"
            aria-label={isEn ? "Close [ESC]" : "Tutup [ESC]"}
            title={isEn ? "Close [ESC]" : "Tutup [ESC]"}
          >
            <X className="w-5 h-5 stroke-[2.75]" />
            <span className="absolute right-full mr-2.5 px-2 py-0.5 bg-black border border-[#FACC15] text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-[2px_2px_0_#000]">
              ESC
            </span>
          </button>
        </div>
      )}

      {/* ── SCENE 1: DESK HERO (2.5D Pixel Art Studio + CRT Zoom Portal) ── */}
      <AnimatePresence mode="wait">
        {(scene === "desk" || scene === "contact") && (
          <motion.div
            key={scene}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative w-full h-full overflow-hidden"
          >
            {/* 2.5D Parallax & Deep CRT Zoom Portal Layer */}
            <motion.div
              animate={
                isZoomingToMonitor
                  ? { scale: 4.4, x: "-14%", y: "-9%", filter: "brightness(1.18)" }
                  : {
                      scale: 1.06,
                      x: -parallax.x * 16,
                      y: -parallax.y * 10,
                      filter: "brightness(1)",
                    }
              }
              transition={
                isZoomingToMonitor
                  ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
                  : { type: "spring", stiffness: 120, damping: 24 }
              }
              style={{ transformOrigin: "59% 57%" }}
              className="absolute inset-0"
            >
              {/* Exact 16:9 cover stage so image & hotspots/clock never drift across aspect ratios */}
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: "max(100%, calc(100vh * 16 / 9))",
                  height: "max(100%, calc(100vw * 9 / 16))",
                }}
              >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studioBg}
                alt="90s Retro QA Studio Desk"
                className={cn(
                  "w-full h-full object-fill transition-all duration-500",
                  !lampOn
                    ? "brightness-[0.42] contrast-125 saturate-50"
                    : isNoirMode
                      ? "brightness-[0.95] contrast-[1.12] saturate-[0.78]"
                      : "brightness-100 saturate-100"
                )}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#090D16]/70 via-[#090D16]/15 to-transparent" />

              {/* Creepy Detective Noir (Visible & Unsettling, Not Too Dark) */}
              {isNoirMode && (
                <>
                  {/* Soft atmospheric vignette (keeps desk & props clearly visible) */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 60% 48%, transparent 38%, rgba(4, 7, 12, 0.48) 100%)",
                    }}
                  />

                  {/* Subtle sickly cold-teal / eerie amber horror color grade */}
                  <div
                    className="pointer-events-none absolute inset-0 mix-blend-color opacity-35"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(20, 83, 45, 0.35) 0%, rgba(15, 23, 42, 0.2) 55%, rgba(127, 29, 29, 0.35) 100%)",
                    }}
                  />

                  {/* Occasional distant lightning flash outside the window */}
                  <motion.div
                    aria-hidden="true"
                    animate={{
                      opacity: [0, 0, 0, 0.5, 0.1, 0.7, 0, 0, 0, 0],
                    }}
                    transition={{
                      duration: 8.5,
                      repeat: Infinity,
                      times: [0, 0.72, 0.74, 0.75, 0.765, 0.78, 0.81, 0.9, 0.95, 1],
                      ease: "linear",
                    }}
                    className="pointer-events-none absolute inset-0 mix-blend-screen"
                    style={{
                      background:
                        "radial-gradient(circle at 88% 32%, rgba(186, 230, 253, 0.4) 0%, rgba(125, 211, 252, 0.1) 35%, transparent 65%)",
                    }}
                  />

                  {/* Subtle bulb flicker (stays bright & readable) */}
                  {lampOn && (
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        opacity: [0, 0, 0.18, 0, 0.1, 0.22, 0, 0],
                      }}
                      transition={{
                        duration: 6,
                        repeat: Infinity,
                        times: [0, 0.3, 0.32, 0.35, 0.7, 0.72, 0.75, 1],
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-0 bg-black"
                    />
                  )}

                  {/* Drifting VHS / CCTV tracking glitch bar */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ y: ["-10%", "110%"] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute inset-x-0 h-8 opacity-[0.14]"
                    style={{
                      background:
                        "linear-gradient(to bottom, transparent, rgba(255,255,255,0.28), transparent)",
                    }}
                  />

                  {/* Crisp retro CRT / CCTV scanlines */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.20]"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 1px, transparent 1px, transparent 3px)",
                    }}
                  />

                  {/* Cracked & Glitching CRT Monitor Screen Overlay */}
                  <div
                    style={{ transform: "translate(-50%, -50%) rotateZ(-1deg) skewY(2deg)" }}
                    className="pointer-events-none absolute left-[58.6%] top-[56.8%] w-[12.2%] h-[15.2%] overflow-hidden"
                  >
                    {/* Spiderweb glass crack */}
                    <svg viewBox="0 0 120 100" className="w-full h-full opacity-85" aria-hidden="true">
                      <g stroke="rgba(10,15,12,0.85)" strokeWidth="1.8" fill="none" strokeLinecap="round">
                        <path d="M84,28 L60,46 L38,34 M60,46 L44,68 L22,74 M60,46 L78,72 L96,86 M60,46 L94,42 M60,46 L62,18" />
                        <path d="M72,37 L76,52 L54,58 L48,40 Z" strokeWidth="1.1" />
                      </g>
                      <g stroke="rgba(215,240,220,0.5)" strokeWidth="0.9" fill="none" strokeLinecap="round">
                        <path d="M84,28 L60,46 L38,34 M60,46 L44,68 L22,74 M60,46 L78,72 L96,86 M60,46 L94,42 M60,46 L62,18" />
                      </g>
                    </svg>
                    {/* Flickering glitch static tear */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        opacity: [0, 0.7, 0, 0, 0.5, 0],
                        y: ["15%", "65%", "25%", "80%", "40%", "15%"],
                      }}
                      transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-x-0 top-0 h-2 bg-emerald-300/35 mix-blend-screen"
                    />
                  </div>

                  {/* Missing / Broken Keycaps on the Keyboard */}
                  <div
                    style={{ transform: "translate(-50%, -50%) rotateZ(-4deg) skewX(-18deg)" }}
                    className="pointer-events-none absolute left-[52.5%] top-[77.5%] w-[21%] h-[7%]"
                  >
                    <span className="absolute left-[18%] top-[24%] w-[6%] h-[28%] bg-[#130E0B]/95 rounded-[1px] shadow-inner" />
                    <span className="absolute left-[42%] top-[48%] w-[6.5%] h-[28%] bg-[#130E0B]/95 rounded-[1px] shadow-inner" />
                    <span className="absolute left-[63%] top-[22%] w-[5.5%] h-[26%] bg-[#130E0B]/95 rounded-[1px] shadow-inner" />
                    <span className="absolute left-[78%] top-[52%] w-[6%] h-[28%] bg-[#130E0B]/95 rounded-[1px] shadow-inner" />
                    <span className="absolute left-[49%] top-[20%] w-[5.5%] h-[24%] bg-[#C8BEAA]/80 border border-black/60 rotate-12 rounded-[1px]" />
                  </div>

                  {/* Broken Boombox: Cracked Grille & Tangled Cassette Tape */}
                  <svg
                    viewBox="0 0 120 90"
                    className="pointer-events-none absolute left-[17.5%] top-[69.5%] -translate-x-1/2 -translate-y-1/2 w-[16%] h-[20%] opacity-85"
                    aria-hidden="true"
                  >
                    {/* Cracked speaker / cassette window */}
                    <path
                      d="M46,38 L58,49 L52,58 M58,49 L68,44"
                      stroke="rgba(15,15,15,0.85)"
                      strokeWidth="1.5"
                      fill="none"
                    />
                    {/* Tangled magnetic tape spilling from cassette deck */}
                    <path
                      d="M54,56 C48,66 64,70 57,79 C50,86 68,87 74,80"
                      stroke="rgba(22,14,10,0.92)"
                      strokeWidth="1.4"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </>
              )}

              {/* Warm Architect Lamp Cone Glow when lampOn (full-bleed circular radial, zero box clipping) */}
              {lampOn && (
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500 mix-blend-screen"
                  style={{
                    background:
                      "radial-gradient(circle at 68% 45%, rgba(250, 204, 21, 0.22) 0%, rgba(250, 204, 21, 0.07) 18%, transparent 42%)",
                  }}
                />
              )}

              {/* CRT Screen Glow Flash when zooming into monitor */}
              {isZoomingToMonitor && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.45, 0.9] }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 bg-[radial-gradient(circle_at_59%_57%,rgba(250,204,21,0.45),rgba(10,14,23,0.95)_65%)]"
                />
              )}

              {/* Transparent Interactive CRT Monitor Hotspot (No opaque sticker overlay) */}
              {scene === "desk" && !isZoomingToMonitor && (
                <button
                  type="button"
                  onClick={enterProjectsPortal}
                  className="hidden md:flex group absolute left-[59%] top-[58%] -translate-x-1/2 -translate-y-1/2 w-[14%] h-[17%] items-center justify-center cursor-pointer"
                  aria-label="Enter CRT Monitor"
                >
                  <span className="w-4 h-4 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15] animate-pulse group-hover:scale-125 transition-transform" />
                  <span className="absolute -top-6 px-2.5 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/70 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
                    {isEn ? "OPEN MONITOR (PROJECTS)" : "BUKA MONITOR (PROYEK)"}
                  </span>
                </button>
              )}

              {/* Subtle Interactive Object Hotspots (Clean pulsing rings, label on hover!) */}
              {scene === "desk" && !isZoomingToMonitor && (
                <>
                  {/* Boombox Radio */}
                  <button
                    type="button"
                    onClick={handleToggleRadio}
                    className="hidden md:flex group absolute left-[16%] top-[69%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Toggle Radio"
                  >
                    <span className={cn(
                      "w-4 h-4 rounded-full border-2 transition-all",
                      isRadioPlaying
                        ? "bg-emerald-400/30 border-emerald-400 animate-ping"
                        : "bg-[#FACC15]/20 border-[#FACC15]/80 group-hover:scale-125"
                    )} />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {isRadioPlaying ? "RADIO ON ♪ (PAUSE)" : "PLAY RADIO ♪"}
                    </span>
                  </button>

                  {/* Corkboard Sticky Notes/Papers (About, Certs, Journey) */}
                  <button
                    type="button"
                    onClick={() => setScene("wall")}
                    className="hidden md:flex group absolute left-[51%] top-[44.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Open Studio Wall"
                  >
                    <span className="w-4 h-4 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {isEn ? "CERTS & JOURNEY" : "SERTIFIKAT & PROFIL"}
                    </span>
                  </button>

                  {/* Corkboard Polaroid Photo -> Dedicated Gallery View */}
                  <button
                    type="button"
                    onClick={() => {
                      vintageRadio.playSfx("click", sfxEnabled);
                      setScene("gallery");
                    }}
                    className="hidden md:flex group absolute left-[40.5%] top-[47%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Open Polaroid Gallery"
                  >
                    <span className="w-4 h-4 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {isEn ? "PHOTO GALLERY" : "GALERI FOTO"}
                    </span>
                  </button>

                  {/* Corkboard White Paper -> Dedicated CV View */}
                  <button
                    type="button"
                    onClick={() => {
                      vintageRadio.playSfx("click", sfxEnabled);
                      setScene("cv");
                    }}
                    className="hidden md:flex group absolute left-[55.3%] top-[31.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Open CV Paper"
                  >
                    <span className="w-4 h-4 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      CV / RESUME
                    </span>
                  </button>

                  {/* Brass Architect Lamp */}
                  <button
                    type="button"
                    onClick={() => {
                      vintageRadio.playSfx("switch", sfxEnabled);
                      setLampOn((p) => !p);
                    }}
                    className="hidden md:flex group absolute left-[70%] top-[37%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Toggle Desk Lamp"
                  >
                    <span className="w-4 h-4 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {lampOn ? (isEn ? "TURN LAMP OFF" : "MATIKAN LAMPU") : isEn ? "TURN LAMP ON" : "NYALAKAN LAMPU"}
                    </span>
                  </button>

                  {/* Coffee Mug */}
                  <button
                    type="button"
                    onClick={() => {
                      vintageRadio.playSfx("coffee", sfxEnabled);
                      setCoffeeToast(true);
                      window.setTimeout(() => setCoffeeToast(false), 2000);
                    }}
                    className="hidden md:flex group absolute left-[76%] top-[74%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Coffee Mug"
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {isEn ? "REFILL COFFEE ☕" : "MINUM KOPI ☕"}
                    </span>
                  </button>

                  {/* Live 7-Segment LCD Flip-Clock Digits aligned onto the painted white/cream 90s Flip-LCD Desk Clock */}
                  <button
                    type="button"
                    onClick={() => {
                      vintageRadio.playSfx("click", sfxEnabled);
                      setClockMode((prev) => (prev === "clock" ? "timer" : "clock"));
                    }}
                    className="hidden md:block group absolute inset-0 pointer-events-none z-20 select-none"
                    aria-label={isEn ? "Toggle Flip-LCD Clock / Timer" : "Ubah Mode Jam Flip-LCD / Timer"}
                  >
                    {(() => {
                      const leftDigits =
                        clockMode === "clock"
                          ? clockText.slice(0, 2)
                          : String(Math.floor(timerSeconds / 60)).padStart(2, "0");
                      const rightDigits =
                        clockMode === "clock"
                          ? clockText.slice(3, 5)
                          : String(timerSeconds % 60).padStart(2, "0");

                      return (
                        <>
                          {/* Left LCD Panel (Hours / Timer Min) */}
                          <span
                            style={{ transform: "translate(-50%, -50%) skewY(-7deg)" }}
                            className={cn(
                              "pointer-events-auto cursor-pointer absolute left-[31.0%] top-[84.2%] w-[2.4%] h-[3.4%] flex items-center justify-center gap-[10%]",
                              isNoirMode
                                ? "drop-shadow-[0_0_6px_rgba(220,38,38,0.75)]"
                                : "mix-blend-multiply"
                            )}
                          >
                            <SevenSegmentDigit digit={leftDigits[0]} eerie={isNoirMode} />
                            <SevenSegmentDigit digit={leftDigits[1]} eerie={isNoirMode} />
                          </span>

                          {/* Right LCD Panel (Minutes / Timer Sec) */}
                          <span
                            style={{ transform: "translate(-50%, -50%) skewY(-7deg)" }}
                            className={cn(
                              "pointer-events-auto cursor-pointer absolute left-[34.4%] top-[83.5%] w-[2.4%] h-[3.4%] flex items-center justify-center gap-[10%]",
                              isNoirMode
                                ? "drop-shadow-[0_0_6px_rgba(220,38,38,0.75)]"
                                : "mix-blend-multiply"
                            )}
                          >
                            <SevenSegmentDigit digit={rightDigits[0]} eerie={isNoirMode} />
                            <SevenSegmentDigit digit={rightDigits[1]} eerie={isNoirMode} />
                          </span>

                          {/* Hover Tooltip */}
                          <span className="absolute left-[33.2%] top-[80.5%] -translate-x-1/2 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            {clockMode === "clock"
                              ? isEn ? "CLOCK • CLICK FOR TIMER" : "JAM • KLIK UNTUK TIMER"
                              : isEn ? "TIMER • CLICK FOR CLOCK" : "TIMER • KLIK UNTUK JAM"}
                          </span>
                        </>
                      );
                    })()}
                  </button>

                  {/* Keyboard -> Skills Corridor */}
                  <button
                    type="button"
                    onClick={() => {
                      vintageRadio.playSfx("click", sfxEnabled);
                      setScene("skills");
                    }}
                    className="hidden md:flex group absolute left-[52%] top-[77%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Skills & Tech Stack"
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {isEn ? "SKILLS & TOOLS" : "KEAHLIAN & TOOLS"}
                    </span>
                  </button>

                  {/* Floppy Disk -> Contact / Outro */}
                  <button
                    type="button"
                    onClick={() => setScene("contact")}
                    className="hidden md:flex group absolute left-[83%] top-[78%] -translate-x-1/2 -translate-y-1/2 items-center justify-center cursor-pointer"
                    aria-label="Contact"
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-[#FACC15]/20 border-2 border-[#FACC15]/80 group-hover:scale-125 transition-transform" />
                    <span className="absolute -top-7 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-[#FACC15]/60 text-[#FACC15] text-[10px] font-mono font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {isEn ? "CONTACT" : "KONTAK"}
                    </span>
                  </button>
                </>
              )}

              {/* Coffee Refill Toast */}
              <AnimatePresence>
                {coffeeToast && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute left-[76%] top-[62%] -translate-x-1/2 px-3 py-1 rounded-full bg-zinc-950/90 border border-[#FACC15] text-[#FACC15] text-[11px] font-mono font-bold shadow-xl pointer-events-none"
                  >
                    ☕ QA ENERGY 100%
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            </motion.div>

            {/* Left Editorial Hero Overlay (Scrollable on short mobile screens so dock stays clear) */}
            {scene === "desk" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isZoomingToMonitor ? 0 : 1, x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-20 h-full overflow-y-auto hide-scrollbar md:overflow-visible flex items-start pt-5 pb-36 sm:pt-20 md:pb-0 px-4 sm:px-8 lg:px-12 pointer-events-none"
              >
                <div className="pointer-events-auto max-w-sm space-y-3 drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
                  <p className="text-xs font-mono text-[#FACC15] tracking-wider uppercase">
                    {isEn ? "HELLO, I'M" : "HALO, SAYA"}
                  </p>
                  <div>
                    <h1 className="text-2xl sm:text-4xl font-pixel font-black tracking-tight text-white leading-[1.08]">
                      HAIKAL <span className="text-[#FACC15]">AL GHIFARI</span>
                    </h1>
                    <p className="text-xs font-mono font-bold text-zinc-200 mt-1.5">
                      Quality Assurance Specialist • COMO 1907
                    </p>
                  </div>
                  <p className="text-xs text-zinc-200/95 leading-relaxed">
                    {isEn
                      ? settings?.aboutTextEn ||
                        "Quality Assurance Engineer experienced in web & mobile manual testing, regression, smoke testing, and UAT."
                      : settings?.aboutText ||
                        "Quality Assurance Engineer berpengalaman dalam pengujian manual web & mobile, verifikasi end-to-end, regresi, serta UAT."}
                  </p>

                  <div className="flex items-center gap-2.5 pt-0.5">
                    <div className="px-2.5 py-1 rounded-lg bg-zinc-950/75 border border-white/15 backdrop-blur-md">
                      <RollingNumber value={projects.length} suffix="+" className="text-sm font-bold text-[#FACC15]" />
                      <span className="text-[10px] text-zinc-300 ml-1">{isEn ? "Projects" : "Proyek"}</span>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-zinc-950/75 border border-white/15 backdrop-blur-md">
                      <RollingNumber value={certificates.length} suffix="+" className="text-sm font-bold text-[#FACC15]" />
                      <span className="text-[10px] text-zinc-300 ml-1">{isEn ? "Certs" : "Sertifikat"}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={enterProjectsPortal}
                      className="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black text-xs font-pixel font-black uppercase cursor-pointer shadow-lg"
                    >
                      {isEn ? "Enter Monitor →" : "Masuk Monitor →"}
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => setScene("wall")}
                      className="px-4 py-2 rounded-xl bg-zinc-950/75 hover:bg-zinc-900 border border-white/20 text-white text-xs font-mono font-bold cursor-pointer backdrop-blur-md"
                    >
                      {isEn ? "About & Certs" : "Profil & Sertifikat"}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Mobile & Tablet Quick-Access Studio Dock (replaces hidden desk hotspots on < md) */}
            {scene === "desk" && !isZoomingToMonitor && (
              <div className="md:hidden absolute bottom-[4.25rem] left-3 right-16 z-30 flex flex-wrap gap-1.5 pointer-events-auto">
                {[
                  { label: isEn ? "Projects" : "Proyek", action: enterProjectsPortal },
                  { label: "Skills", action: () => { vintageRadio.playSfx("click", sfxEnabled); setScene("skills"); } },
                  { label: isEn ? "Gallery" : "Galeri", action: () => { vintageRadio.playSfx("click", sfxEnabled); setScene("gallery"); } },
                  { label: "CV", action: () => { vintageRadio.playSfx("click", sfxEnabled); setScene("cv"); } },
                  { label: lampOn ? (isEn ? "Lamp Off" : "Lampu Off") : (isEn ? "Lamp On" : "Lampu On"), action: () => { vintageRadio.playSfx("switch", sfxEnabled); setLampOn((p) => !p); } },
                  { label: isEn ? "Contact" : "Kontak", action: () => { vintageRadio.playSfx("click", sfxEnabled); setScene("contact"); } },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-950/85 border border-white/15 text-zinc-100 text-[10px] font-mono font-bold backdrop-blur-md active:scale-95 transition-transform cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {/* Left HUD Overlay for Contact Outro (Scene 5) */}
            {scene === "contact" && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="relative z-20 h-full overflow-y-auto hide-scrollbar flex items-center px-4 sm:px-8 lg:px-14 py-16 pointer-events-none"
              >
                <div className="pointer-events-auto w-full max-w-md p-6 sm:p-7 rounded-2xl bg-zinc-950/85 border border-white/15 backdrop-blur-xl space-y-4 shadow-2xl">
                  <div className="flex items-center gap-2 text-[#FACC15] text-xs font-mono font-bold">
                    <Phone className="w-4 h-4" />
                    <span>{isEn ? "OUTRO // CONTACT" : "PENUTUP // KONTAK"}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-pixel font-black text-white">
                    {isEn ? "LET'S CONNECT." : "MARI TERHUBUNG."}
                  </h2>
                  <div className="space-y-2 text-xs">
                    <a
                      href={`mailto:${email}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
                    >
                      <Mail className="w-4 h-4 text-[#FACC15]" />
                      <span className="truncate">{email}</span>
                    </a>
                    <a
                      href={linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
                    >
                      <FaLinkedin className="w-4 h-4 text-[#FACC15]" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href="https://github.com/HaikalAlGhifari30"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
                    >
                      <FaGithub className="w-4 h-4 text-[#FACC15]" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
                    >
                      <FaInstagram className="w-4 h-4 text-[#FACC15]" />
                      <span>Instagram</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ── SCENE 2 & 3: INSIDE 90s CRT MONITOR (AUTHENTIC MONITOR BEZEL + RETRO OS) ── */}
        {(scene === "projects" || scene === "skills") && (
          <motion.div
            key="crt-monitor"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full flex items-center justify-center p-2 sm:p-6 pt-14 pb-16 bg-[#07090D]"
          >
            {/* Outer 90s CRT Monitor Plastic Casing (weathered in Noir mode) */}
            <div
              className={cn(
                "relative z-10 w-full max-w-5xl max-h-full flex flex-col p-3 sm:p-5 pb-4 sm:pb-6 rounded-2xl border-4 shadow-[0_25px_80px_rgba(0,0,0,0.95),inset_0_2px_0_rgba(255,255,255,0.45)] transition-colors duration-300",
                isNoirMode
                  ? "bg-gradient-to-b from-[#6B655B] via-[#544F47] to-[#3B3731] border-[#24201C]"
                  : "bg-gradient-to-b from-[#DDD5C0] via-[#CFC5AC] to-[#B8AD92] border-[#5C5343]"
              )}
            >
              {/* Recessed Dark Plastic Inner Bezel */}
              <div className="relative flex-1 min-h-0 bg-[#1B1915] p-2 sm:p-3 rounded-xl border-4 border-[#8E846E] shadow-[inset_0_6px_18px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden">
                {/* CRT Glass Screen (Phosphor Dark Green/Black or Crimson Noir + Scanlines) */}
                <div
                  className={cn(
                    "relative flex-1 min-h-0 rounded-lg overflow-hidden flex flex-col border-2 border-[#020504] shadow-[inset_0_0_45px_rgba(0,0,0,0.95)] text-zinc-100",
                    isNoirMode ? "bg-[#0D0607]" : "bg-[#07110D]"
                  )}
                >
                  {/* CRT Glass Scanlines & Vignette */}
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 z-30",
                      isNoirMode ? "opacity-[0.30]" : "opacity-[0.22]"
                    )}
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(0deg, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 1px, transparent 1px, transparent 3px)",
                    }}
                  />
                  {isNoirMode && (
                    <svg
                      viewBox="0 0 200 120"
                      className="pointer-events-none absolute right-0 top-0 z-30 w-44 h-28 opacity-55"
                      aria-hidden="true"
                    >
                      <path
                        d="M178,12 L152,28 L136,20 M152,28 L142,48 M152,28 L174,40"
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth="1.1"
                        fill="none"
                      />
                    </svg>
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 z-30"
                    style={{
                      background: isNoirMode
                        ? "radial-gradient(circle at 50% 50%, transparent 50%, rgba(0,0,0,0.72) 100%)"
                        : "radial-gradient(circle at 50% 50%, transparent 62%, rgba(0,0,0,0.55) 100%)",
                    }}
                  />

                  {/* Retro OS Top Bar inside CRT */}
                  <div
                    className={cn(
                      "relative z-20 px-3 sm:px-4 py-2 border-b-2 flex flex-wrap items-center justify-between gap-2",
                      isNoirMode
                        ? "bg-[#1B090B] border-red-500/40"
                        : "bg-[#0D211A] border-emerald-500/30"
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-2 text-[11px] font-mono font-bold",
                        isNoirMode ? "text-red-300" : "text-emerald-300"
                      )}
                    >
                      <span
                        className={cn(
                          "w-2 h-2 animate-pulse",
                          isNoirMode ? "bg-red-500" : "bg-emerald-400"
                        )}
                      />
                      <span>{isNoirMode ? "NOIR-OS v1.96" : "HAG-QA OS v1.96"}</span>
                      <span className={cn("hidden sm:inline", isNoirMode ? "text-red-600" : "text-emerald-600")}>//</span>
                      <span className="text-[#FACC15] hidden sm:inline">
                        {scene === "projects"
                          ? isNoirMode
                            ? `CASE_FILES.EXE (${projIndex + 1}/${projects.length})`
                            : `PROJECTS.EXE (${projIndex + 1}/${projects.length})`
                          : isNoirMode
                            ? "FORENSIC_TOOLS.SYS"
                            : "SKILLS.SYS"}
                      </span>
                    </div>

                    {/* Switch between PROJECTS.EXE & SKILLS.SYS inside the Monitor */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          vintageRadio.playSfx("click", sfxEnabled);
                          setScene("projects");
                        }}
                        className={cn(
                          "px-2.5 py-1 text-[11px] font-mono font-black border transition-colors cursor-pointer",
                          scene === "projects"
                            ? "bg-[#FACC15] text-black border-black"
                            : "bg-black/50 text-emerald-300 border-emerald-500/40 hover:border-[#FACC15]"
                        )}
                      >
                        PROJECTS.EXE
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          vintageRadio.playSfx("click", sfxEnabled);
                          setScene("skills");
                        }}
                        className={cn(
                          "px-2.5 py-1 text-[11px] font-mono font-black border transition-colors cursor-pointer",
                          scene === "skills"
                            ? "bg-[#FACC15] text-black border-black"
                            : "bg-black/50 text-emerald-300 border-emerald-500/40 hover:border-[#FACC15]"
                        )}
                      >
                        SKILLS.SYS
                      </button>
                    </div>
                  </div>

                  {/* CRT SCREEN CONTENT: PROJECTS.EXE */}
                  {scene === "projects" && currentProject && (
                    <div className="relative z-20 flex-1 min-h-0 flex flex-col">
                      {/* Address / Navigation Bar */}
                      <div className="px-3 sm:px-4 py-1.5 bg-[#091611] border-b border-emerald-500/20 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            vintageRadio.playSfx("click", sfxEnabled);
                            setProjIndex((p) => (p === 0 ? projects.length - 1 : p - 1));
                          }}
                          className="px-2 py-1 bg-[#10261E] hover:bg-[#FACC15] hover:text-black border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold cursor-pointer transition-colors"
                          aria-label="Previous Project"
                        >
                          &lt; PREV
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            vintageRadio.playSfx("click", sfxEnabled);
                            setProjIndex((p) => (p === projects.length - 1 ? 0 : p + 1));
                          }}
                          className="px-2 py-1 bg-[#10261E] hover:bg-[#FACC15] hover:text-black border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold cursor-pointer transition-colors"
                          aria-label="Next Project"
                        >
                          NEXT &gt;
                        </button>
                        <div className="flex-1 px-2.5 py-1 bg-black/60 border border-emerald-500/25 text-[11px] font-mono text-emerald-300/90 truncate">
                          C:\QA\PROJECTS\{currentProject.slug}
                        </div>
                      </div>

                      <div
                        ref={scrollAreaRef}
                        className="p-4 sm:p-6 overflow-y-auto hide-scrollbar grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
                      >
                        <div className="md:col-span-6 aspect-[16/10] overflow-hidden border-2 border-emerald-500/40 bg-black shadow-[4px_4px_0_rgba(0,0,0,0.8)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              parseProjectImages(currentProject.imageUrl)[0] ||
                              "/projects/fintrack-login.png"
                            }
                            alt={currentProject.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="md:col-span-6 space-y-3">
                          <span className="inline-block px-2 py-0.5 bg-[#FACC15] text-black text-[10px] font-mono font-black uppercase">
                            {isEn && currentProject.categoryEn
                              ? currentProject.categoryEn
                              : currentProject.category || "QA & Web Project"}
                          </span>
                          <h2 className="text-xl sm:text-2xl font-pixel font-black text-[#FAF0CA]">
                            {isEn && currentProject.titleEn
                              ? currentProject.titleEn
                              : currentProject.title}
                          </h2>
                          <p className="text-xs sm:text-sm font-mono text-emerald-100/85 leading-relaxed">
                            {isEn && currentProject.descriptionEn
                              ? currentProject.descriptionEn
                              : currentProject.description}
                          </p>
                          {currentProject.techStack && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {String(currentProject.techStack)
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean)
                                .map((tech) => (
                                  <span
                                    key={tech}
                                    className="px-2 py-0.5 bg-emerald-950/80 border border-emerald-500/35 text-emerald-300 text-[10px] font-mono"
                                  >
                                    {tech}
                                  </span>
                                ))}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 pt-2">
                            <a
                              href={`/projects/${currentProject.slug}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FACC15] hover:bg-yellow-300 text-black border-2 border-black text-xs font-mono font-black shadow-[3px_3px_0_#000]"
                            >
                              <span>{isEn ? "Open Case Study" : "Buka Detail Proyek"}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                            {currentProject.url && currentProject.url !== "#" && (
                              <a
                                href={currentProject.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-black/60 hover:bg-emerald-950 border-2 border-emerald-500/50 text-emerald-300 text-xs font-mono font-bold"
                              >
                                <span>Live Demo</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CRT SCREEN CONTENT: SKILLS.SYS */}
                  {scene === "skills" && (
                    <div
                      ref={scrollAreaRef}
                      className="relative z-20 flex-1 min-h-0 overflow-y-auto hide-scrollbar p-4 sm:p-6 space-y-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-emerald-500/25">
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
                            C:\QA\SYSTEM\SKILLS.SYS
                          </span>
                          <h2 className="text-xl sm:text-2xl font-pixel font-black text-[#FACC15] mt-0.5">
                            {isEn ? "SKILL & TECH STACK" : "KEAHLIAN & PERANGKAT"}
                          </h2>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-300/80">
                          STATUS: READY // {skills.length} MODULES
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {skillCategories.map((cat) => (
                          <div
                            key={cat.title}
                            className="p-4 bg-[#0A1913] border-2 border-emerald-500/35 shadow-[4px_4px_0_rgba(0,0,0,0.75)] space-y-3"
                          >
                            <h3 className="text-xs font-mono font-black tracking-wider text-[#FACC15] flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{cat.title}</span>
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {cat.items.map((sk: any, i: number) => (
                                <span
                                  key={sk.id || i}
                                  className="px-2.5 py-1 bg-black/70 border border-emerald-500/40 text-xs font-mono font-bold text-emerald-200"
                                >
                                  &gt; {sk.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Monitor Bottom Chin (Brand Badge + Power LED + Knobs) */}
              <div className="pt-2.5 sm:pt-3 px-2 flex items-center justify-between text-[#463E30]">
                <div className="flex items-center gap-2 font-mono text-[11px] font-black tracking-widest uppercase">
                  <span className="px-2 py-0.5 bg-[#B3A88E] border border-[#7A705B] shadow-inner">
                    HAG-VISION 96
                  </span>
                  <span className="hidden sm:inline text-[10px] font-bold opacity-75">
                    14&quot; COLOR CRT
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#9D9279] border border-[#5C5343] shadow-inner" />
                    <span className="w-3 h-3 rounded-full bg-[#9D9279] border border-[#5C5343] shadow-inner" />
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold">
                    <span>PWR</span>
                    <span
                      className={cn(
                        "w-2.5 h-2.5 rounded-full border",
                        isNoirMode
                          ? "bg-red-500 border-red-950 shadow-[0_0_8px_#ef4444]"
                          : "bg-emerald-400 border-emerald-900 shadow-[0_0_8px_#34d399]"
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── SCENE 4: ZOOMED-IN 8-BIT CREEPY CASE CORKBOARD ── */}
        {scene === "wall" && (
          <motion.div
            key="wall"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full overflow-y-auto hide-scrollbar p-3 sm:p-6 pt-14 pb-20 bg-[#0B0807]"
            ref={scrollAreaRef}
          >
            {/* Dark Blurred Studio Backdrop + Vignette */}
            <div
              className="pointer-events-none fixed inset-0 opacity-15 blur-md bg-cover bg-center"
              style={{ backgroundImage: `url('${studioBg}')` }}
            />
            <div
              className="pointer-events-none fixed inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0px, rgba(0,0,0,0.5) 1px, transparent 1px, transparent 3px)",
              }}
            />

            {/* Giant Aged Wooden-Framed 8-Bit Corkboard */}
            <div
              className={cn(
                "relative z-10 max-w-6xl mx-auto border-[6px] sm:border-[14px] shadow-[0_25px_80px_rgba(0,0,0,0.95)] p-3.5 sm:p-8 space-y-5 sm:space-y-6 transition-colors",
                isNoirMode ? "border-[#190E08]" : "border-[#2E1A0F]"
              )}
              style={{
                backgroundColor: isNoirMode ? "#3B2216" : "#5B3A23",
                backgroundImage:
                  "radial-gradient(rgba(20,10,5,0.5) 1px, transparent 1px), radial-gradient(rgba(168,124,86,0.18) 1px, transparent 1px)",
                backgroundSize: "12px 12px",
                backgroundPosition: "0 0, 6px 6px",
              }}
            >
              {/* Corkboard Header & Pinned Section Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b-2 border-[#2E1A0F]">
                <div>
                  <span
                    className={cn(
                      "inline-block px-2.5 py-0.5 bg-[#1C1008] border text-[10px] font-mono font-bold uppercase tracking-widest shadow-[2px_2px_0_#000]",
                      isNoirMode
                        ? "border-red-500/60 text-red-400"
                        : "border-red-700/70 text-[#FACC15]"
                    )}
                  >
                    {isNoirMode ? "CRIME_CASE_BOARD // 04 // SUBJECT: HAIKAL" : "CASE_BOARD // 04 // SUBJECT: HAIKAL"}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-pixel font-black text-[#FAF0CA] drop-shadow-[3px_3px_0_#1A0E07] mt-1.5">
                    {wallTab === "about" && (isEn ? "ABOUT & EXPERIENCE" : "TENTANG & PENGALAMAN")}
                    {wallTab === "certs" && (isEn ? "PINNED CERTIFICATES" : "SERTIFIKAT TERTEMPEL")}
                    {wallTab === "journey" && (isEn ? "EDUCATION & JOURNEY" : "PENDIDIKAN & PERJALANAN")}
                    {wallTab === "orgs" && (isEn ? "ORGANIZATIONS" : "ORGANISASI")}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "about" as const, label: isEn ? "About & Exp" : "About & Exp" },
                    { id: "certs" as const, label: isEn ? "Certificates" : "Sertifikat" },
                    { id: "journey" as const, label: isEn ? "Education" : "Pendidikan" },
                    { id: "orgs" as const, label: isEn ? "Organizations" : "Organisasi" },
                  ].map((tab) => {
                    const active = wallTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          vintageRadio.playSfx("click", sfxEnabled);
                          setWallTab(tab.id);
                        }}
                        className={cn(
                          "relative px-3.5 py-2 font-mono text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer",
                          active
                            ? "bg-[#EAE0C8] text-[#1A110B] border-[#1A110B] shadow-[4px_4px_0_#000] -translate-y-0.5"
                            : "bg-[#3A2315] text-[#E6D5B8] border-[#1A110B] hover:bg-[#4A2E1C] shadow-[2px_2px_0_#000]"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block w-2 h-2 mr-1.5 border",
                            active
                              ? "bg-red-700 border-black"
                              : "bg-zinc-500 border-black"
                          )}
                        />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 1: ABOUT & EXPERIENCE */}
              {wallTab === "about" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Pinned Portrait Polaroid */}
                  <div className="lg:col-span-4 relative bg-[#E8DFCA] p-3 pb-7 shadow-[6px_6px_0_rgba(0,0,0,0.7)] rotate-[-1.5deg] border-2 border-[#2A180D]">
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-700 border-2 border-black shadow-[2px_2px_0_#000]" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/haikal-al-ghifari.jpg"
                      alt="Haikal Al Ghifari"
                      className="w-full aspect-[4/5] object-cover object-top contrast-110 saturate-90 border border-[#2A180D]/40"
                    />
                    <p className="mt-2.5 text-center font-mono text-xs font-black text-[#1A110B]">
                      FILE_ID: HAIKAL AL GHIFARI
                    </p>
                  </div>

                  {/* Pinned Aged Dossier Note (About & Experience) */}
                  <div className="lg:col-span-8 relative bg-[#EAE0C8] text-[#1A110B] p-5 sm:p-6 shadow-[6px_6px_0_rgba(0,0,0,0.7)] rotate-[0.4deg] border-2 border-[#2A180D] space-y-4">
                    <span className="absolute -top-2.5 left-8 w-4 h-4 bg-red-700 border-2 border-black shadow-[2px_2px_0_#000]" />
                    <span className="absolute -top-2.5 right-8 w-4 h-4 bg-red-700 border-2 border-black shadow-[2px_2px_0_#000]" />

                    <div>
                      <span className="text-[11px] font-mono font-black uppercase tracking-widest text-[#7C2D12]">
                        [ DOSSIER // QA ENGINEER ]
                      </span>
                      <p className="text-xs sm:text-sm text-[#2B1D12] leading-relaxed mt-1.5 font-mono font-medium">
                        {isEn
                          ? settings?.aboutTextEn ||
                            "Informatics Engineering graduate from UNIKOM dedicated as a Quality Assurance Engineer at COMO 1907."
                          : settings?.aboutText ||
                            "Lulusan S1 Teknik Informatika UNIKOM yang berdedikasi sebagai Quality Assurance Engineer di COMO 1907."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {experiences.slice(0, 4).map((exp, idx) => {
                        const isExpOpen = !!expandedExp[idx];
                        return (
                          <button
                            key={exp.id || idx}
                            type="button"
                            onClick={() => setExpandedExp((p) => ({ ...p, [idx]: !p[idx] }))}
                            className="text-left p-3.5 bg-[#DFD2B5] hover:bg-[#D5C4A1] border-2 border-[#2A180D] shadow-[3px_3px_0_rgba(0,0,0,0.55)] transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2 font-mono font-black text-xs text-[#1A110B]">
                              <div className="flex items-center gap-2 truncate">
                                <Briefcase className="w-3.5 h-3.5 text-[#7C2D12] shrink-0" />
                                <span className="truncate">{isEn && exp.positionEn ? exp.positionEn : exp.position}</span>
                              </div>
                              <ChevronDown className={cn("w-3.5 h-3.5 text-[#3B2314] transition-transform shrink-0", isExpOpen && "rotate-180")} />
                            </div>
                            <p className="text-[11px] font-mono font-bold text-[#7C2D12] mt-0.5 truncate">
                              {isEn && exp.companyEn ? exp.companyEn : exp.company}
                            </p>
                            <p className="text-[10px] font-mono font-semibold text-[#4A2C18]">
                              {isEn && exp.periodEn ? exp.periodEn : exp.period}
                            </p>
                            {isExpOpen && (exp.description || exp.descriptionEn) && (
                              <p className="text-[11px] font-mono text-[#2B1D12] mt-2 pt-2 border-t border-[#2A180D]/25 leading-relaxed">
                                {isEn && exp.descriptionEn ? exp.descriptionEn : exp.description}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PINNED CERTIFICATES */}
              {wallTab === "certs" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 pt-2">
                  {certificates.map((cert, idx) => (
                    <button
                      key={cert.id || idx}
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="relative text-left p-3 bg-[#EAE0C8] text-[#1A110B] shadow-[5px_5px_0_rgba(0,0,0,0.7)] rotate-[-1deg] odd:rotate-[1deg] hover:rotate-0 hover:scale-105 transition-transform cursor-pointer space-y-2 border-2 border-[#2A180D]"
                    >
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-red-700 border-2 border-black shadow" />
                      {cert.imageUrl && (
                        <div className="aspect-[4/3] bg-white overflow-hidden border border-[#2A180D]/40">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={cert.imageUrl}
                            alt={cert.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <p className="text-[10px] font-mono font-black uppercase tracking-wide text-[#7C2D12] truncate">
                        {isEn && cert.issuerEn ? cert.issuerEn : cert.issuer}
                      </p>
                      <h4 className="text-xs font-mono font-bold text-[#1A110B] line-clamp-2">
                        {isEn && cert.titleEn ? cert.titleEn : cert.title}
                      </h4>
                    </button>
                  ))}
                </div>
              )}

              {/* TAB 3: EDUCATION & JOURNEY */}
              {wallTab === "journey" && (
                <div className="max-w-2xl mx-auto pt-2">
                  <div className="relative p-6 sm:p-7 bg-[#E7D388] text-[#1A110B] shadow-[6px_6px_0_rgba(0,0,0,0.75)] rotate-[-0.6deg] space-y-4 border-2 border-[#2A180D]">
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-700 border-2 border-black shadow" />
                    <div className="flex items-center gap-2 text-xs font-mono font-black text-[#1A110B]">
                      <MapPin className="w-4 h-4 text-red-700" />
                      <span>KARAWANG → BANDUNG → JAKARTA</span>
                    </div>
                    <div className="space-y-4">
                      {educations.map((edu, idx) => (
                        <div key={edu.id || idx} className="border-l-2 border-[#2A180D]/60 pl-3.5">
                          <p className="font-mono font-black text-sm text-[#1A110B]">
                            {isEn && edu.institutionEn ? edu.institutionEn : edu.institution}
                          </p>
                          <p className="text-xs font-mono font-bold text-[#7C2D12]">
                            {isEn && edu.degreeEn ? edu.degreeEn : edu.degree}
                          </p>
                          <p className="text-[11px] font-mono font-semibold text-[#4A2C18]">
                            {isEn && edu.periodEn ? edu.periodEn : edu.period}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ORGANIZATIONS */}
              {wallTab === "orgs" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  {organizations.map((org, idx) => {
                    const role = isEn && org.roleEn ? org.roleEn : org.role;
                    const name = isEn && org.nameEn ? org.nameEn : org.name;
                    const period = isEn && org.periodEn ? org.periodEn : org.period;
                    const desc = isEn && org.descriptionEn ? org.descriptionEn : org.description;

                    return (
                      <div
                        key={org.id || idx}
                        className={cn(
                          "relative p-5 text-[#1A110B] shadow-[6px_6px_0_rgba(0,0,0,0.75)] rotate-[-0.4deg] even:rotate-[0.4deg] border-2 border-[#2A180D] space-y-2.5",
                          isNoirMode ? "bg-[#D5C8AA]" : "bg-[#EAE0C8]"
                        )}
                      >
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-700 border-2 border-black shadow" />
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-mono font-black text-sm text-[#1A110B]">{role}</h3>
                            <p className="text-xs font-mono font-bold text-[#7C2D12] mt-0.5">{name}</p>
                          </div>
                          <span className="px-2 py-0.5 bg-[#2A180D]/10 border border-[#2A180D]/30 text-[10px] font-mono font-bold text-[#4A2C18] shrink-0">
                            {period}
                          </span>
                        </div>
                        {desc && (
                          <p className="text-xs font-sans text-[#2A180D]/90 leading-relaxed whitespace-pre-line border-t border-[#2A180D]/20 pt-2">
                            {desc}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          </motion.div>
        )}

        {/* ── SCENE 4B: DEDICATED POLAROID GALLERY VIEW ── */}
        {scene === "gallery" && (
          <motion.div
            key="gallery"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full overflow-y-auto hide-scrollbar p-3 sm:p-6 pt-14 pb-20 bg-[#0B0807]"
            ref={scrollAreaRef}
          >
            <div
              className="pointer-events-none fixed inset-0 opacity-15 blur-md bg-cover bg-center"
              style={{ backgroundImage: `url('${studioBg}')` }}
            />
            <div
              className="pointer-events-none fixed inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0px, rgba(0,0,0,0.5) 1px, transparent 1px, transparent 3px)",
              }}
            />

            <div
              className={cn(
                "relative z-10 max-w-6xl mx-auto border-[6px] sm:border-[14px] shadow-[0_25px_80px_rgba(0,0,0,0.95)] p-3.5 sm:p-8 space-y-5 sm:space-y-6 transition-colors",
                isNoirMode ? "border-[#190E08]" : "border-[#2E1A0F]"
              )}
              style={{
                backgroundColor: isNoirMode ? "#3B2216" : "#5B3A23",
                backgroundImage:
                  "radial-gradient(rgba(20,10,5,0.5) 1px, transparent 1px), radial-gradient(rgba(168,124,86,0.18) 1px, transparent 1px)",
                backgroundSize: "12px 12px",
                backgroundPosition: "0 0, 6px 6px",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-[#2E1A0F]/60">
                <div>
                  <span
                    className={cn(
                      "px-2 py-0.5 bg-[#1E120A] border text-[10px] font-mono font-bold uppercase tracking-widest",
                      isNoirMode
                        ? "border-red-500/45 text-red-400"
                        : "border-[#C89D66]/40 text-[#FACC15]"
                    )}
                  >
                    {isNoirMode ? "EVIDENCE_ARCHIVE // CRIME SCENE PHOTOS" : "POLAROID_ARCHIVE // EVIDENCE PHOTOS"}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-pixel font-black text-[#FAF0CA] drop-shadow-[3px_3px_0_#1A0E07] mt-1.5">
                    {isNoirMode
                      ? isEn ? "EVIDENCE POLAROIDS" : "FOTO BUKTI POLAROID"
                      : isEn ? "POLAROID GALLERY" : "GALERI POLAROID"}
                  </h2>
                </div>
                <span className="px-3 py-1.5 bg-[#3A2315] text-[#E6D5B8] border-2 border-[#1A110B] shadow-[3px_3px_0_#000] font-mono text-xs font-bold">
                  {galleryItems.length} {isEn ? "PHOTOS" : "FOTO"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 pt-2">
                {galleryItems.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => setSelectedPolaroid(item)}
                    className={cn(
                      "relative text-left p-2.5 pb-5 text-[#1A110B] shadow-[5px_5px_0_rgba(0,0,0,0.75)] rotate-[-1.5deg] odd:rotate-[1.5deg] hover:rotate-0 hover:scale-105 transition-transform cursor-pointer border-2 border-[#2A180D]",
                      isNoirMode ? "bg-[#D5C8AA]" : "bg-[#EAE0C8]"
                    )}
                  >
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-red-700 border-2 border-black shadow" />
                    <div className="aspect-[4/3] overflow-hidden bg-zinc-900 border border-[#2A180D]/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.title || "Polaroid"}
                        className={cn(
                          "w-full h-full object-cover",
                          isNoirMode ? "contrast-125 saturate-[0.55] sepia-[0.2]" : "contrast-105 saturate-90"
                        )}
                      />
                    </div>
                    <p className="mt-2 text-center font-mono text-[11px] font-black text-[#1A110B] truncate">
                      {item.title || "Memory"}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── SCENE 5: DEDICATED PAPER CV VIEW ── */}
        {scene === "cv" && (
          <motion.div
            key="cv"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full overflow-y-auto hide-scrollbar p-3 sm:p-6 pt-14 pb-20 bg-[#0B0807]"
            ref={scrollAreaRef}
          >
            <div
              className="pointer-events-none fixed inset-0 opacity-15 blur-md bg-cover bg-center"
              style={{ backgroundImage: `url('${studioBg}')` }}
            />

            <div className="relative z-10 max-w-4xl mx-auto">
              <div
                className={cn(
                  "relative text-[#1A110B] p-4 sm:p-6 border-2 border-[#2A180D] shadow-[8px_8px_0_rgba(0,0,0,0.85)] space-y-4 transition-colors",
                  isNoirMode ? "bg-[#D5C8AA]" : "bg-[#EAE0C8]"
                )}
              >
                <span className="absolute -top-2.5 left-8 w-4 h-4 bg-red-700 border-2 border-black shadow-[2px_2px_0_#000]" />
                <span className="absolute -top-2.5 right-8 w-4 h-4 bg-red-700 border-2 border-black shadow-[2px_2px_0_#000]" />

                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#2A180D]/25">
                  <div>
                    <span className="text-[11px] font-mono font-black uppercase tracking-widest text-[#7C2D12]">
                      {isNoirMode
                        ? "[ CLASSIFIED DOSSIER // CURRICULUM VITAE ]"
                        : "[ DOCUMENT // CURRICULUM VITAE ]"}
                    </span>
                    <h2 className="text-lg sm:text-xl font-pixel font-black text-[#1A110B] mt-0.5">
                      CV — HAIKAL AL GHIFARI
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#DFD2B5] hover:bg-[#D5C4A1] text-[#1A110B] border-2 border-[#2A180D] text-xs font-mono font-bold shadow-[3px_3px_0_rgba(0,0,0,0.55)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isEn ? "OPEN TAB" : "BUKA TAB"}</span>
                    </a>
                    <a
                      href={cvUrl}
                      download="CV-Haikal-Al-Ghifari.pdf"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FACC15] hover:bg-yellow-300 text-black border-2 border-black text-xs font-mono font-black shadow-[3px_3px_0_#000]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isEn ? "DOWNLOAD PDF" : "UNDUH PDF"}</span>
                    </a>
                  </div>
                </div>

                {/* Embedded Live PDF Preview inside Aged Paper Sheet */}
                <div className="w-full h-[52dvh] sm:h-[64vh] min-h-[280px] bg-white border-2 border-[#2A180D] shadow-inner overflow-hidden">
                  <iframe
                    src={`${cvUrl}#toolbar=0&navpanes=0`}
                    title="CV Haikal Al Ghifari"
                    className="w-full h-full"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Certificate or Polaroid Zoom Modal */}
      <AnimatePresence>
        {(selectedCert || selectedPolaroid) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSelectedCert(null);
              setSelectedPolaroid(null);
            }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full bg-white dark:bg-[#141820] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            >
              <div className="px-4 py-3 flex items-center justify-between border-b border-zinc-200 dark:border-white/10">
                <h4 className="font-bold text-sm truncate">
                  {selectedCert
                    ? isEn && selectedCert.titleEn
                      ? selectedCert.titleEn
                      : selectedCert.title
                    : selectedPolaroid?.title || "Polaroid"}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCert(null);
                    setSelectedPolaroid(null);
                  }}
                  className="p-1 rounded-lg hover:bg-zinc-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {(selectedCert?.imageUrl || selectedPolaroid?.imageUrl) && (
                <div className="p-4 bg-zinc-100 dark:bg-black/40 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedCert?.imageUrl || selectedPolaroid?.imageUrl}
                    alt={selectedCert?.title || selectedPolaroid?.title || "Preview"}
                    className="max-h-[65vh] object-contain rounded-lg"
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
