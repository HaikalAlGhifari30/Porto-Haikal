"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { PixelWhatsAppIcon } from "@/components/ui/pixel-whatsapp-icon";
import { cn } from "@/lib/utils";
import { useSafeLang } from "@/store/lang";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BackdropFade, PopoverPop } from "@/components/ui/motion-primitives";

interface WhatsAppAdmin {
  id: string;
  name: string;
  phone: string;
  message: string;
  isActive: boolean;
}

export function FloatingButtons({ admins = [] }: { admins?: WhatsAppAdmin[] }) {
  const { lang } = useSafeLang();
  const isEn = lang === "en";
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isStudio, setIsStudio] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const checkStudio = () => {
      setIsStudio(document.querySelector('[data-ui-preset="modern"]') !== null);
    };
    checkStudio();
    const observer = new MutationObserver(checkStudio);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  const phone = "6281388058331";
  const activeAdmin = admins && admins.length > 0 && admins[0]?.isActive ? admins[0] : null;
  const adminName = activeAdmin?.name ? activeAdmin.name.split(" ")[0] : "Haikal";
  const defaultMsg = isEn
    ? "Halo Haikal, I'm interested in your portfolio!"
    : "Halo Haikal, saya tertarik dengan portofolio Anda!";
  const targetMsg = activeAdmin?.message || defaultMsg;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowTopBtn(true);
      } else {
        setShowTopBtn(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close chat popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (chatRef.current && !chatRef.current.contains(event.target as Node)) {
        setIsChatOpen(false);
      }
    };

    if (isChatOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isChatOpen]);

  // Prevent background scrolling on mobile when WhatsApp chat popup is open
  useEffect(() => {
    if (isChatOpen && window.innerWidth < 640) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isChatOpen]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleStartChat = () => {
    let targetPhone = phone;
    if (activeAdmin) {
      targetPhone = activeAdmin.phone.replace(/\D/g, "");
      if (targetPhone.startsWith("0")) {
        targetPhone = "62" + targetPhone.slice(1);
      }
    }

    const text = encodeURIComponent(targetMsg);
    window.open(`https://wa.me/${targetPhone}?text=${text}`, "_blank");
    setIsChatOpen(false);
  };

  if (pathname?.startsWith("/cms")) {
    return null;
  }

  return (
    <>
      {/* Fullscreen Backdrop Overlay for WhatsApp Chat Popup (Mobile Only) */}
      <AnimatePresence>
        {isChatOpen && (
          <BackdropFade
            onClick={() => setIsChatOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs z-30 pointer-events-auto sm:hidden"
          />
        )}
      </AnimatePresence>

      {/* 1. Floating WhatsApp Trigger Button Container */}
      <div className="fixed bottom-[4.25rem] right-3.5 sm:right-6 sm:bottom-[5.5rem] z-40 flex flex-col items-end pointer-events-auto" ref={chatRef}>

        {/* WhatsApp Chat Popup Box */}
        <AnimatePresence>
        {isChatOpen && (
          <PopoverPop
            className={cn(
              "w-[calc(100vw-2.5rem)] max-w-[290px] sm:w-76 p-4 relative flex flex-col items-center justify-between mb-2",
              isStudio
                ? "bg-zinc-950/95 text-zinc-100 border border-white/15 rounded-2xl shadow-2xl backdrop-blur-xl"
                : "bg-[#FAF6ED] dark:bg-[#151B22] text-black dark:text-white border-3 border-black dark:border-white shadow-retro-lg"
            )}
          >

            {/* Top Bar with Close Button */}
            <div
              className={cn(
                "w-full flex items-center justify-between pb-2 mb-2",
                isStudio ? "border-b border-white/10" : "border-b-2 border-black dark:border-white"
              )}
            >
              <span
                className={cn(
                  "uppercase tracking-wider flex items-center gap-1.5",
                  isStudio
                    ? "font-mono text-[10px] font-bold text-emerald-400"
                    : "font-pixel text-[9px] font-bold text-black dark:text-white"
                )}
              >
                <span
                  className={cn(
                    "w-2 h-2 inline-block",
                    isStudio ? "rounded-full bg-emerald-400 animate-pulse" : "bg-[#25D366] border border-black"
                  )}
                />
                COMM LINK // WA
              </span>
              <button
                onClick={() => setIsChatOpen(false)}
                className={cn(
                  "p-1 transition-colors cursor-pointer",
                  isStudio
                    ? "rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300"
                    : "border-2 border-black dark:border-white bg-white dark:bg-[#0E1217] hover:bg-red-200 text-black dark:text-white shadow-retro-xs btn-retro"
                )}
                aria-label="Close Chat Popup"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Header Title */}
            <div className="text-center w-full space-y-1 mb-2">
              <span
                className={cn(
                  "uppercase tracking-widest block",
                  isStudio
                    ? "font-mono text-[10px] text-zinc-400"
                    : "font-pixel text-[8px] text-zinc-600 dark:text-zinc-400"
                )}
              >
                {isEn ? "CO-OP DIRECT CONTACT" : "HUBUNGI LANGSUNG"}
              </span>
              <h3
                className={cn(
                  "tracking-tight text-center uppercase",
                  isStudio
                    ? "font-pixel text-base font-black text-white"
                    : "font-pixel text-sm sm:text-base font-black text-black dark:text-white"
                )}
              >
                {adminName}
              </h3>
            </div>

            {/* Center Portrait Container */}
            <div
              className={cn(
                "relative w-44 h-48 my-2 overflow-hidden flex items-center justify-center",
                isStudio
                  ? "rounded-xl border border-white/15 bg-zinc-900 shadow-lg"
                  : "border-2 border-black dark:border-white bg-[#FAF6ED] dark:bg-[#0E1217] shadow-retro-xs"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/chat-avatar-illustration.jpg"
                alt={adminName}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {/* Bottom Button ("Mulai Chat!") */}
            <button
              onClick={handleStartChat}
              className={cn(
                "w-full py-2.5 px-4 uppercase transition-all flex items-center justify-center gap-2 cursor-pointer mt-1",
                isStudio
                  ? "rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-black shadow-lg"
                  : "bg-[#25D366] hover:bg-[#20bd5a] text-white font-pixel text-xs font-black border-2 border-black dark:border-white shadow-retro-sm btn-retro"
              )}
            >
              {isStudio ? (
                <MessageCircle className="w-4 h-4" />
              ) : (
                <PixelWhatsAppIcon className="w-4 h-4 text-white" />
              )}
              <span>{isEn ? "LET'S CHAT!" : "MULAI CHAT!"}</span>
            </button>

          </PopoverPop>
        )}
        </AnimatePresence>

        {/* Floating WhatsApp Trigger Button */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={cn(
            "flex items-center justify-center relative group cursor-pointer transition-all",
            isStudio
              ? cn(
                  "w-10 h-10 sm:w-11 sm:h-11 rounded-xl border backdrop-blur-md shadow-xl",
                  isChatOpen
                    ? "bg-emerald-500 text-black border-emerald-400"
                    : "bg-zinc-950/85 hover:bg-emerald-500/15 text-emerald-400 border-emerald-500/45 hover:border-emerald-400"
                )
              : cn(
                  "w-10 h-10 sm:w-12 sm:h-12 border-2 sm:border-3 border-black dark:border-white shadow-retro btn-retro",
                  isChatOpen
                    ? "bg-black text-white"
                    : "bg-[#25D366] text-white hover:bg-[#20bd5a]"
                )
          )}
          aria-label="Chat via WhatsApp"
          title={isEn ? "Chat via WhatsApp" : "Hubungi via WhatsApp"}
        >
          {isChatOpen ? (
            <X className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          ) : isStudio ? (
            <MessageCircle className="w-5 h-5 stroke-[2.1]" />
          ) : (
            <PixelWhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          )}

          {/* Hover Tooltip Label */}
          {!isChatOpen && (
            <span
              className={cn(
                "absolute right-full mr-2.5 sm:mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none whitespace-nowrap",
                isStudio
                  ? "px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-white/15 text-emerald-400 font-mono text-[10px] font-bold backdrop-blur-md shadow-lg"
                  : "px-2 py-1 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white text-black dark:text-white font-pixel text-[9px] uppercase font-bold shadow-retro-xs"
              )}
            >
              WHATSAPP
            </span>
          )}
        </motion.button>

      </div>

      {/* 2. Floating Back-to-Top Button (8-Bit Retro) */}
      <div className="fixed bottom-[7.5rem] right-3.5 sm:right-6 sm:bottom-[9.75rem] z-40 flex flex-col items-end pointer-events-auto">
        <button
          onClick={scrollToTop}
          className={cn(
            "w-8 h-8 sm:w-10 sm:h-10 border-2 border-black dark:border-white bg-[#FACC15] hover:bg-yellow-300 text-black shadow-retro-xs btn-retro transition-all flex items-center justify-center cursor-pointer",
            showTopBtn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
          )}
          aria-label="Back to Top"
          title={isEn ? "Back to Top" : "Kembali ke Atas"}
        >
          <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
        </button>
      </div>
    </>
  );
}


