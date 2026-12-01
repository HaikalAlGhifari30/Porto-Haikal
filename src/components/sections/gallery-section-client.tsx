"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSafeLang } from "@/store/lang";
import { 
  Image as ImageIcon, 
  Calendar, 
  MapPin, 
  Tag, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  X, 
  ExternalLink, 
  Sparkles,
  Layers,
  BookOpen,
  Briefcase,
  ShieldCheck,
  Users,
  Award,
  FolderOpen,
  SlidersHorizontal
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GalleryItem {
  id: string;
  title: string;
  titleEn?: string | null;
  category: string;
  categoryEn?: string | null;
  description?: string | null;
  descriptionEn?: string | null;
  date?: string | null;
  dateEn?: string | null;
  location?: string | null;
  locationEn?: string | null;
  tags?: string | null;
  imageUrl: string;
  order: number;
  isVisible: boolean;
}

interface GallerySectionClientProps {
  items?: GalleryItem[];
  onNavigateScene?: (index: number) => void;
}

const getCategoryIcon = (categoryName: string) => {
  const lower = categoryName.toLowerCase();
  if (lower.includes("all") || lower.includes("semua")) return Layers;
  if (lower.includes("work") || lower.includes("kerja") || lower.includes("partner") || lower.includes("mitra")) return Briefcase;
  if (lower.includes("qa") || lower.includes("uji") || lower.includes("eval") || lower.includes("testing")) return ShieldCheck;
  if (lower.includes("team") || lower.includes("organisasi") || lower.includes("kolabor") || lower.includes("strat")) return Users;
  if (lower.includes("event") || lower.includes("kegiatan") || lower.includes("seminar")) return Calendar;
  if (lower.includes("kampus") || lower.includes("akademik") || lower.includes("pendidikan")) return Award;
  return FolderOpen;
};

export function GallerySectionClient({ items = [], onNavigateScene }: GallerySectionClientProps) {
  const { lang, t } = useSafeLang();
  const isEn = lang === "en";

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  // Carousel ref and indices state
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeMobileIndex, setActiveMobileIndex] = useState(0);
  const [activeDesktopPage, setActiveDesktopPage] = useState(0);

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (selectedItem) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedItem]);

  // Extract unique categories
  const categories = [
    "ALL",
    ...Array.from(new Set(items.map((it) => (isEn && it.categoryEn ? it.categoryEn : it.category)).filter(Boolean)))
  ];

  const filteredItems = items.filter((it) => {
    if (selectedCategory === "ALL") return true;
    const cat = isEn && it.categoryEn ? it.categoryEn : it.category;
    return cat === selectedCategory;
  });

  const totalDesktopPages = Math.ceil(filteredItems.length / 3);

  // Dynamic Scroll State Checker (calculates exact scroll capabilities & active dots)
  const updateScrollState = useCallback(() => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const { scrollLeft, scrollWidth, clientWidth } = container;

    // Direct scroll capabilities (bulletproof tolerance of 5px)
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);

    // Mobile: calculate centered card
    const cards = container.children;
    if (cards.length > 0) {
      const centerPoint = scrollLeft + clientWidth / 2;
      let closestIndex = 0;
      let minDistance = Infinity;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i] as HTMLElement;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(centerPoint - cardCenter);
        if (dist < minDistance) {
          minDistance = dist;
          closestIndex = i;
        }
      }
      setActiveMobileIndex(closestIndex);
    }

    // Desktop: calculate active page index proportional to max scroll
    const maxScroll = scrollWidth - clientWidth;
    const totalPages = Math.ceil(filteredItems.length / 3);
    if (maxScroll <= 6 || totalPages <= 1) {
      setActiveDesktopPage(0);
    } else {
      const progress = Math.min(Math.max(scrollLeft / maxScroll, 0), 1);
      const pageIdx = Math.round(progress * (totalPages - 1));
      setActiveDesktopPage(pageIdx);
    }
  }, [filteredItems.length]);

  // Sync scroll state on category change or mount
  useEffect(() => {
    const timer = setTimeout(updateScrollState, 80);
    return () => clearTimeout(timer);
  }, [selectedCategory, filteredItems.length, updateScrollState]);

  // Sync scroll state on resize
  useEffect(() => {
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  // Mobile navigation
  const scrollToMobileIndex = (index: number) => {
    if (!carouselRef.current) return;
    const cards = carouselRef.current.children;
    if (cards[index]) {
      (cards[index] as HTMLElement).scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      setActiveMobileIndex(index);
    }
  };

  const handleMobilePrev = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const card = container.firstElementChild as HTMLElement | null;
    const cardStep = card ? card.offsetWidth + 16 : container.clientWidth * 0.85;
    container.scrollBy({
      left: -cardStep,
      behavior: "smooth",
    });
  };

  const handleMobileNext = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const card = container.firstElementChild as HTMLElement | null;
    const cardStep = card ? card.offsetWidth + 16 : container.clientWidth * 0.85;
    container.scrollBy({
      left: cardStep,
      behavior: "smooth",
    });
  };

  // Desktop navigation (3 items at a time)
  const handleDesktopPrev = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const card = container.firstElementChild as HTMLElement | null;
    const cardStep = card ? (card.offsetWidth + 20) * 3 : container.clientWidth;
    container.scrollBy({
      left: -cardStep,
      behavior: "smooth",
    });
  };

  const handleDesktopNext = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const card = container.firstElementChild as HTMLElement | null;
    const cardStep = card ? (card.offsetWidth + 20) * 3 : container.clientWidth;
    container.scrollBy({
      left: cardStep,
      behavior: "smooth",
    });
  };

  const scrollToDesktopPage = (pageIdx: number) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const { scrollWidth, clientWidth } = container;
    const maxScroll = scrollWidth - clientWidth;
    const totalPages = Math.ceil(filteredItems.length / 3);
    if (totalPages <= 1 || maxScroll <= 0) return;

    const targetScroll = (pageIdx / (totalPages - 1)) * maxScroll;
    container.scrollTo({
      left: targetScroll,
      behavior: "smooth",
    });
  };

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedItem) return;
      if (e.key === "Escape") {
        setSelectedItem(null);
      } else if (e.key === "ArrowRight") {
        const currentIdx = filteredItems.findIndex((it) => it.id === selectedItem.id);
        if (currentIdx !== -1 && currentIdx < filteredItems.length - 1) {
          setSelectedItem(filteredItems[currentIdx + 1]);
        } else if (currentIdx === filteredItems.length - 1) {
          setSelectedItem(filteredItems[0]);
        }
      } else if (e.key === "ArrowLeft") {
        const currentIdx = filteredItems.findIndex((it) => it.id === selectedItem.id);
        if (currentIdx > 0) {
          setSelectedItem(filteredItems[currentIdx - 1]);
        } else if (currentIdx === 0) {
          setSelectedItem(filteredItems[filteredItems.length - 1]);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem, filteredItems]);

  const handleNextLightbox = () => {
    if (!selectedItem) return;
    const currentIdx = filteredItems.findIndex((it) => it.id === selectedItem.id);
    const nextIdx = currentIdx >= filteredItems.length - 1 ? 0 : currentIdx + 1;
    setSelectedItem(filteredItems[nextIdx]);
  };

  const handlePrevLightbox = () => {
    if (!selectedItem) return;
    const currentIdx = filteredItems.findIndex((it) => it.id === selectedItem.id);
    const prevIdx = currentIdx <= 0 ? filteredItems.length - 1 : currentIdx - 1;
    setSelectedItem(filteredItems[prevIdx]);
  };

  // Helper renderer for gallery card
  const renderGalleryCard = (item: GalleryItem, idx: number) => {
    const tit = isEn && item.titleEn ? item.titleEn : item.title;
    const cat = isEn && item.categoryEn ? item.categoryEn : item.category;
    const desc = isEn && item.descriptionEn ? item.descriptionEn : item.description;
    const dt = isEn && item.dateEn ? item.dateEn : item.date;
    const loc = isEn && item.locationEn ? item.locationEn : item.location;
    const tagList = item.tags ? item.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

    return (
      <motion.div
        key={item.id || idx}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: idx * 0.05 }}
        className={cn(
          "bg-white dark:bg-[#151B22] border-3 border-black dark:border-white shadow-retro-md hover:shadow-retro-lg transition-all flex flex-col justify-between overflow-hidden group shrink-0",
          "w-[84vw] max-w-[340px] snap-center",
          "md:w-[calc((100%-2.5rem)/3)] md:max-w-none md:snap-start"
        )}
      >
        {/* Image Container with Hover Overlay & Preview Button */}
        <div
          onClick={() => setSelectedItem(item)}
          className="relative aspect-[16/10] w-full border-b-2 border-black dark:border-white overflow-hidden bg-zinc-100 dark:bg-zinc-900 cursor-pointer"
        >
          <img
            src={item.imageUrl}
            alt={tit}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Corner Badge */}
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-[#FACC15] text-black border border-black font-sans text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-retro-xs">
            {cat}
          </div>

          {/* Static Corner Preview Indicator (fades out on hover) */}
          <div className="absolute top-2.5 right-2.5 px-2 py-1 bg-black/80 text-white border border-black font-sans text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-retro-xs transition-opacity duration-300 group-hover:opacity-0 pointer-events-none">
            <Eye className="w-3 h-3 text-[#FACC15]" />
            <span>PREVIEW</span>
          </div>

          {/* Dark Backdrop Overlay on Hover */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center p-4">
            <div className="px-4 py-2 bg-[#FACC15] text-black border-2 border-black shadow-retro-sm font-sans text-xs font-black uppercase tracking-wider btn-retro flex items-center gap-1.5 transform translate-y-1 group-hover:translate-y-0 transition-transform">
              <Eye className="w-4 h-4 stroke-[2.5]" />
              <span>{isEn ? "VIEW LOG DETAILS" : "LIHAT DETAIL LOG"}</span>
            </div>
          </div>
        </div>

        {/* Card Body — Rich Contextual Data */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            {/* Metadata Strip: Date & Location */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 font-bold border-b border-black/10 dark:border-white/10 pb-2">
              {dt && (
                <span className="flex items-center gap-1 text-black dark:text-yellow-400">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{dt}</span>
                </span>
              )}
              {loc && (
                <span className="flex items-center gap-1 truncate max-w-[200px]" title={loc}>
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span className="truncate">{loc}</span>
                </span>
              )}
            </div>

            {/* Title */}
            <h3 
              onClick={() => setSelectedItem(item)}
              className="font-sans text-base sm:text-lg font-black text-black dark:text-white leading-snug line-clamp-2 cursor-pointer hover:text-blue-600 dark:hover:text-yellow-400 transition-colors"
            >
              {tit}
            </h3>

            {/* Description Teaser */}
            {desc && (
              <p className="font-sans text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium line-clamp-2">
                {desc}
              </p>
            )}
          </div>

          {/* Tags & Action Link */}
          <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2.5">
            {tagList.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {tagList.slice(0, 3).map((tagStr, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2 py-0.5 bg-[#FAF6ED] dark:bg-[#0E1217] border border-black/30 dark:border-white/30 text-[10px] font-sans font-bold text-zinc-800 dark:text-zinc-200"
                  >
                    #{tagStr}
                  </span>
                ))}
                {tagList.length > 3 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-zinc-500">
                    +{tagList.length - 3}
                  </span>
                )}
              </div>
            )}

            <button
              onClick={() => setSelectedItem(item)}
              className="font-sans text-xs font-black text-blue-600 dark:text-yellow-400 hover:underline uppercase tracking-wider flex items-center gap-1 cursor-pointer pt-0.5"
            >
              <span>{isEn ? "► READ BRIEF" : "► BACA CATATAN LENGKAP"}</span>
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <section className="w-full max-w-6xl xl:max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col justify-center items-center text-zinc-900 dark:text-white">
      {/* 8-Bit Header */}
      <div className="max-w-3xl space-y-1.5 sm:space-y-2.5 mb-4 sm:mb-6 text-center mx-auto px-1">
        <div className="inline-block px-3.5 py-1 sm:py-1.5 bg-[#FACC15] border-2 border-black dark:border-white shadow-retro-sm text-black font-pixel text-[10px] sm:text-xs uppercase font-bold tracking-wider mb-0.5 sm:mb-1">
          GALLERY ARCHIVES // PHOTO LOGS
        </div>
        <h2 className="text-2xl sm:text-5xl font-pixel font-black tracking-tight text-black dark:text-white uppercase">
          {t('section.gallery')}
        </h2>
        <p className="font-sans text-xs sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium max-w-2xl mx-auto">
          {isEn
            ? "Visual documentation of work milestones, system testing, team collaboration, and professional events."
            : "Dokumentasi kegiatan profesional, pengujian QA, kolaborasi tim, dan momen penting Haikal Al Ghifari."}
        </p>
      </div>

      {/* ── Retro Category Filter Pills ── */}
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-6 sm:mb-8 max-w-4xl mx-auto px-2">
          {categories.map((cat) => {
            const isAll = cat === "ALL";
            const label = isAll ? (isEn ? "ALL LOGS" : "SEMUA LOG") : cat;
            const count = isAll ? items.length : items.filter((it) => (isEn && it.categoryEn ? it.categoryEn : it.category) === cat).length;
            const isActive = selectedCategory === cat;
            const IconComponent = getCategoryIcon(cat);

            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveMobileIndex(0);
                  setActiveDesktopPage(0);
                  if (carouselRef.current) {
                    carouselRef.current.scrollTo({ left: 0, behavior: "smooth" });
                  }
                }}
                className={cn(
                  "px-3.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-sans font-black uppercase tracking-wider transition-all duration-150 border-2 cursor-pointer btn-retro flex items-center gap-2 select-none",
                  isActive
                    ? "bg-[#FACC15] text-black border-black dark:border-white shadow-retro-xs"
                    : "bg-white dark:bg-[#151B22] text-zinc-700 dark:text-zinc-300 border-black/40 dark:border-white/40 hover:border-black dark:hover:border-white hover:bg-yellow-50 dark:hover:bg-zinc-800 hover:text-black dark:hover:text-white"
                )}
              >
                <IconComponent className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-black stroke-[2.5]" : "text-yellow-600 dark:text-yellow-400")} />
                <span>{label}</span>
                <span className={cn(
                  "px-1.5 py-0.2 text-[9px] sm:text-[10px] font-mono font-black border",
                  isActive
                    ? "bg-black text-[#FACC15] border-black"
                    : "bg-[#FAF6ED] dark:bg-[#0E1217] text-zinc-800 dark:text-zinc-200 border-black/30 dark:border-white/30"
                )}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Gallery Cards: 3-by-3 Carousel on Desktop & Peek Carousel on Mobile */}
      {filteredItems.length > 0 ? (
        <div className="w-full flex flex-col items-center">
          {/* ── Unified Horizontal Carousel Track (Mobile 1-card peek, Desktop 3-cards) ── */}
          <div
            ref={carouselRef}
            data-no-scene-scroll="true"
            onScroll={updateScrollState}
            className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth hide-scrollbar gap-4 md:gap-5 w-full px-3 sm:px-4 md:px-0 py-2 -mx-3 sm:-mx-4 md:mx-0 overscroll-x-contain"
          >
            {filteredItems.map((item, idx) => renderGalleryCard(item, idx))}
          </div>

          {/* ── Mobile Carousel Controls (< md) ── */}
          {filteredItems.length > 1 && (
            <div className="flex md:hidden items-center justify-center gap-3.5 w-full pt-4 px-2">
              <button
                onClick={handleMobilePrev}
                disabled={!canScrollLeft}
                className="p-2 border-2 border-black dark:border-white bg-[#FACC15] text-black shadow-retro-xs btn-retro disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                title="Previous"
              >
                <ChevronLeft className="w-4 h-4 font-bold" />
              </button>

              {/* Retro Square Dots */}
              <div className="flex items-center gap-1.5 max-w-[200px] overflow-x-auto py-1 hide-scrollbar">
                {filteredItems.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => scrollToMobileIndex(idx)}
                    className={cn(
                      "border border-black dark:border-white transition-all cursor-pointer",
                      idx === activeMobileIndex
                        ? "w-3 h-3 bg-[#FACC15] shadow-retro-xs scale-110"
                        : "w-2.5 h-2.5 bg-zinc-300 dark:bg-zinc-700"
                    )}
                    title={`Slide ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={handleMobileNext}
                disabled={!canScrollRight}
                className="p-2 border-2 border-black dark:border-white bg-[#FACC15] text-black shadow-retro-xs btn-retro disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                title="Next"
              >
                <ChevronRight className="w-4 h-4 font-bold" />
              </button>
            </div>
          )}

          {/* ── Desktop Carousel Controls (>= md, 3 items per view) ── */}
          {filteredItems.length > 3 && (
            <div className="hidden md:flex items-center justify-between w-full pt-6 px-1">
              {/* Square Pixel Dots for each 3-item page */}
              <div className="flex items-center gap-2">
                {Array.from({ length: totalDesktopPages }).map((_, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => scrollToDesktopPage(pIdx)}
                    className={cn(
                      "border-2 border-black dark:border-white transition-all cursor-pointer",
                      pIdx === activeDesktopPage
                        ? "w-3.5 h-3.5 bg-[#FACC15] shadow-retro-xs scale-110"
                        : "w-3 h-3 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400"
                    )}
                    title={`Slide ${pIdx + 1}`}
                  />
                ))}
              </div>

              {/* 8-Bit Retro Prev / Next Buttons (Icons Only, No Text) */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDesktopPrev}
                  disabled={!canScrollLeft}
                  className="p-2.5 border-2 border-black dark:border-white bg-[#FACC15] text-black shadow-retro-sm btn-retro disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center transition-all"
                  title="Previous"
                >
                  <ChevronLeft className="w-5 h-5 font-bold stroke-[2.5]" />
                </button>

                <button
                  onClick={handleDesktopNext}
                  disabled={!canScrollRight}
                  className="p-2.5 border-2 border-black dark:border-white bg-[#FACC15] text-black shadow-retro-sm btn-retro disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center transition-all"
                  title="Next"
                >
                  <ChevronRight className="w-5 h-5 font-bold stroke-[2.5]" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full max-w-xl mx-auto py-12 px-6 bg-white dark:bg-[#151B22] border-3 border-black dark:border-white shadow-retro-md text-center space-y-3">
          <div className="w-12 h-12 bg-[#FACC15] border-2 border-black flex items-center justify-center mx-auto shadow-retro-xs">
            <ImageIcon className="w-6 h-6 text-black" />
          </div>
          <h3 className="font-sans text-lg font-black uppercase text-black dark:text-white">
            {isEn ? "No Photos in This Category" : "Belum Ada Foto di Kategori Ini"}
          </h3>
          <p className="font-sans text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium">
            {isEn ? "Try selecting another category or check back later." : "Pilih kategori lain untuk melihat dokumentasi kegiatan."}
          </p>
        </div>
      )}

      {/* Next Scene CTA Button */}
      {onNavigateScene && (
        <div className="flex justify-center pt-8 sm:pt-10">
          <button
            onClick={() => onNavigateScene(6)}
            className="px-6 py-3 bg-[#FACC15] hover:bg-yellow-300 text-black font-pixel text-xs sm:text-sm font-black uppercase border-2 border-black dark:border-white shadow-retro btn-retro transition-all flex items-center gap-2.5 cursor-pointer"
          >
            <span>{isEn ? "NEXT: GET IN TOUCH" : "SELANJUTNYA: HUBUNGI SAYA"}</span>
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      )}

      {/* 8-BIT RETRO GALLERY LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-no-scene-scroll="true"
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-xs overflow-y-auto overscroll-contain"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              data-no-scene-scroll="true"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[92dvh] sm:max-h-[88vh] bg-[#FAF6ED] dark:bg-[#0E1217] border-4 border-black dark:border-white shadow-retro-lg flex flex-col justify-between my-auto overflow-hidden text-black dark:text-white"
            >
              {/* 8-Bit Modal Header */}
              <div className="p-3 sm:p-4 bg-[#FACC15] border-b-2 border-black dark:border-white flex items-center justify-between gap-3 shrink-0 text-black">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 bg-white border-2 border-black flex items-center justify-center shrink-0 shadow-retro-xs">
                    <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase block">
                      {isEn && selectedItem.categoryEn ? selectedItem.categoryEn : selectedItem.category}
                    </span>
                    <h3 className="font-sans text-sm sm:text-base font-black text-black leading-tight truncate">
                      {isEn && selectedItem.titleEn ? selectedItem.titleEn : selectedItem.title}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-8 h-8 bg-white border-2 border-black text-black font-pixel font-bold shadow-retro-xs btn-retro flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4 font-bold" />
                </button>
              </div>

              {/* Scrollable Modal Content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar overscroll-contain">
                {/* Image Display Area with Prev/Next Navigation */}
                <div className="relative min-h-[220px] max-h-[46vh] sm:max-h-[52vh] bg-black/60 flex items-center justify-center p-2 sm:p-4 border-b-2 border-black dark:border-white">
                  <button
                    onClick={handlePrevLightbox}
                    className="absolute left-3 z-10 p-2 bg-[#FACC15] border-2 border-black text-black shadow-retro-sm btn-retro cursor-pointer"
                    title="Previous Photo (Left Arrow)"
                  >
                    <ChevronLeft className="w-4 h-4 font-bold" />
                  </button>

                  <img
                    src={selectedItem.imageUrl}
                    alt={selectedItem.title}
                    className="max-h-[42vh] sm:max-h-[48vh] w-auto max-w-full object-contain border-2 border-black dark:border-white shadow-retro-sm bg-white"
                  />

                  <button
                    onClick={handleNextLightbox}
                    className="absolute right-3 z-10 p-2 bg-[#FACC15] border-2 border-black text-black shadow-retro-sm btn-retro cursor-pointer"
                    title="Next Photo (Right Arrow)"
                  >
                    <ChevronRight className="w-4 h-4 font-bold" />
                  </button>
                </div>

                {/* Metadata & Description Info Box */}
                <div className="p-4 sm:p-6 space-y-4 bg-white dark:bg-[#151B22]">
                  {/* Metadata Chips: Date, Location, Tags */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
                    {(selectedItem.date || selectedItem.dateEn) && (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-[#FAF6ED] dark:bg-[#0E1217] border border-black dark:border-white font-mono font-bold">
                        <Calendar className="w-3.5 h-3.5 text-yellow-500" />
                        <span>{isEn && selectedItem.dateEn ? selectedItem.dateEn : selectedItem.date}</span>
                      </div>
                    )}

                    {(selectedItem.location || selectedItem.locationEn) && (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-[#FAF6ED] dark:bg-[#0E1217] border border-black dark:border-white font-sans font-bold">
                        <MapPin className="w-3.5 h-3.5 text-blue-500" />
                        <span>{isEn && selectedItem.locationEn ? selectedItem.locationEn : selectedItem.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Full Story / Description Section */}
                  {(selectedItem.description || selectedItem.descriptionEn) && (
                    <div className="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                      <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-yellow-400 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{isEn ? "ACTIVITY LOG & STORY" : "CATATAN & DESKRIPSI KEGIATAN"}</span>
                      </span>
                      <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 font-medium leading-relaxed whitespace-pre-line">
                        {isEn && selectedItem.descriptionEn ? selectedItem.descriptionEn : selectedItem.description}
                      </p>
                    </div>
                  )}

                  {/* Tags */}
                  {selectedItem.tags && (
                    <div className="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                      <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        <span>TAGS</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedItem.tags.split(",").map((tStr, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 bg-[#FACC15] text-black border border-black text-xs font-sans font-bold"
                          >
                            #{tStr.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 8-Bit Modal Footer */}
              <div className="p-3 sm:p-4 bg-[#FAF6ED] dark:bg-[#0E1217] border-t-2 border-black dark:border-white flex flex-wrap items-center justify-between gap-2.5 text-xs shrink-0">
                <div className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                  {filteredItems.findIndex((it) => it.id === selectedItem.id) + 1} / {filteredItems.length} LOGS
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={selectedItem.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 border-2 border-black dark:border-white bg-[#FACC15] text-black font-sans text-xs font-black tracking-wider uppercase shadow-retro-xs btn-retro flex items-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isEn ? "OPEN FULL IMAGE" : "LIHAT GAMBAR ASLI"}</span>
                  </a>

                  <button
                    onClick={() => setSelectedItem(null)}
                    className="px-3.5 py-1.5 border-2 border-black dark:border-white bg-white dark:bg-[#151B22] text-black dark:text-white font-sans text-xs font-black tracking-wider uppercase shadow-retro-xs btn-retro cursor-pointer"
                  >
                    {isEn ? "CLOSE" : "TUTUP"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
