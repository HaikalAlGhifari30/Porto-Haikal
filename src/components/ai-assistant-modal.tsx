"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, MessageCircle, Sparkles, X, Send, RotateCcw, Mail } from "lucide-react";
import { PixelWhatsAppIcon } from "@/components/ui/pixel-whatsapp-icon";
import { cn } from "@/lib/utils";
import { getAIResponse, SUGGESTED_QUESTIONS_EN, SUGGESTED_QUESTIONS_ID, AIResponse } from "@/lib/ai-assistant-intents";
import { useSafeLang } from "@/store/lang";
import { AnimatePresence, motion } from "framer-motion";
import { BackdropFade, ModalPop } from "@/components/ui/motion-primitives";
import { ArcadeLoader } from "@/components/ui/arcade-loader";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  showContactButtons?: boolean;
}

interface AIAssistantModalProps {
  settings?: any;
  variant?: "retro" | "studio";
}

function parseInlineMarkdown(text: string) {
  // Split by bold (**text**) and italic (*text*)
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-black text-black dark:text-[#FACC15]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="italic text-zinc-700 dark:text-zinc-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5 font-sans text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        const isBullet = trimmed.startsWith("•") || trimmed.startsWith("-");
        const isNumbered = /^[0-9]+\.\s/.test(trimmed);
        const bulletChar = isBullet ? "•" : null;
        const numberPrefix = isNumbered ? trimmed.match(/^[0-9]+\./)?.[0] : null;

        let content = trimmed;
        if (isBullet) {
          content = trimmed.replace(/^[•\-]\s*/, "");
        } else if (isNumbered) {
          content = trimmed.replace(/^[0-9]+\.\s*/, "");
        }

        if (isBullet || isNumbered) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-0.5">
              <span className="text-[#EAB308] dark:text-[#FACC15] font-black shrink-0 mt-0.5 text-xs font-mono">
                {bulletChar || numberPrefix}
              </span>
              <span className="flex-1 text-zinc-900 dark:text-zinc-100">
                {parseInlineMarkdown(content)}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-zinc-900 dark:text-zinc-100">
            {parseInlineMarkdown(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export function AIAssistantModal({ settings, variant = "retro" }: AIAssistantModalProps) {
  const isStudio = variant === "studio";
  const { lang } = useSafeLang();
  const isEn = lang === "en";
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);

  const suggestedQuestions = isEn ? SUGGESTED_QUESTIONS_EN : SUGGESTED_QUESTIONS_ID;

  // Initialize initial opening message
  useEffect(() => {
    setMessages([
      {
        id: "initial-msg",
        sender: "bot",
        text: isEn
          ? "Hi! I'm Brokal, Haikal's virtual assistant 👋\nWhat would you like to know about Haikal?"
          : "Halo! Saya Brokal, asisten virtual Haikal 👋\nApa yang ingin Anda ketahui tentang Haikal?",
      },
    ]);
  }, [isEn]);

  // Auto scroll message area to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || inputValue;
    if (!query.trim() || isTyping) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    // Simulated natural AI typing response delay (600ms)
    setTimeout(() => {
      const response: AIResponse = getAIResponse(query, isEn);
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: response.text,
        showContactButtons: response.showContactButtons,
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 600);
  };

  const handleReset = () => {
    setMessages([
      {
        id: `initial-msg-${Date.now()}`,
        sender: "bot",
        text: isEn
          ? "Hi! I'm Brokal, Haikal's virtual assistant 👋\nWhat would you like to know about Haikal?"
          : "Halo! Saya Brokal, asisten virtual Haikal 👋\nApa yang ingin Anda ketahui tentang Haikal?",
      },
    ]);
  };

  // WhatsApp & Email destination links
  const whatsappPhone = settings?.whatsapp?.replace(/\D/g, "") || "6281388058331";
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    isEn
      ? "Halo Haikal, I'm interested in your portfolio!"
      : "Halo Haikal, saya tertarik dengan portofolio Anda!"
  )}`;
  const emailAddress = settings?.email || "alghifaribahren03@gmail.com";
  const emailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress)}&su=${encodeURIComponent("Portfolio Inquiry")}`;

  return (
    <>
      {/* ── Fullscreen Blurred Backdrop Overlay (Mobile Only) ── */}
      <AnimatePresence>
        {isOpen && (
          <BackdropFade
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 pointer-events-auto sm:hidden"
          />
        )}
      </AnimatePresence>

      <div
        data-no-scene-scroll="true"
        className="fixed bottom-3.5 right-3.5 sm:right-6 sm:bottom-6 z-[60] flex flex-col items-end pointer-events-auto ai-assistant-modal-container"
        ref={modalRef}
        onWheel={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >

        {/* ── Chat Panel Window ── */}
        <AnimatePresence>
        {isOpen && (
          <ModalPop
            className={cn(
              "fixed top-1/2 -translate-y-1/2 left-4 right-4 mx-auto sm:top-auto sm:translate-y-0 sm:left-auto sm:right-6 sm:bottom-20 z-[60] w-[calc(100vw-2rem)] max-w-[390px] h-[520px] max-h-[82dvh] sm:max-h-[70vh] flex flex-col overflow-hidden",
              isStudio
                ? "bg-zinc-950/95 text-zinc-100 border border-white/15 rounded-2xl shadow-2xl backdrop-blur-xl"
                : "bg-[#FAF6ED] dark:bg-[#151B22] border-3 border-black dark:border-white shadow-retro-lg"
            )}
          >

            {/* Top Header */}
            <div
              className={cn(
                "p-3 flex items-center justify-between",
                isStudio
                  ? "bg-zinc-900/90 border-b border-white/10 text-zinc-100"
                  : "bg-[#FACC15] border-b-2 border-black dark:border-white text-black"
              )}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    "w-7 h-7 flex items-center justify-center shrink-0",
                    isStudio
                      ? "rounded-lg bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15]"
                      : "bg-black text-[#FACC15] border-2 border-black"
                  )}
                >
                  {isStudio ? <Bot className="w-4 h-4" /> : <Sparkles className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <h3
                    className={cn(
                      "text-xs font-black tracking-wider uppercase flex items-center gap-1.5",
                      isStudio ? "font-mono text-white" : "font-pixel"
                    )}
                  >
                    BROKAL AI
                    <span
                      className={cn(
                        "text-[9px] px-1.5 py-0.5 font-mono",
                        isStudio
                          ? "rounded bg-[#FACC15] text-black font-bold"
                          : "bg-black text-white"
                      )}
                    >
                      v1.0
                    </span>
                  </h3>
                  <p
                    className={cn(
                      "uppercase",
                      isStudio
                        ? "font-mono text-[9px] text-emerald-400"
                        : "font-pixel text-[8px] text-zinc-800"
                    )}
                  >
                    NPC ASSISTANT // ONLINE
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleReset}
                  className={cn(
                    "p-1.5 transition-colors cursor-pointer",
                    isStudio
                      ? "rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300"
                      : "border-2 border-black bg-white hover:bg-yellow-100 text-black shadow-retro-xs btn-retro"
                  )}
                  title={isEn ? "Reset chat" : "Reset percakapan"}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "p-1.5 transition-colors cursor-pointer",
                    isStudio
                      ? "rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300"
                      : "border-2 border-black bg-white hover:bg-red-200 text-black shadow-retro-xs btn-retro"
                  )}
                  title={isEn ? "Close Brokal AI" : "Tutup Brokal AI"}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Conversation Area */}
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3 scrollbar-none hide-scrollbar text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col gap-1 max-w-[90%]",
                    msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div
                    className={cn(
                      "p-3 leading-relaxed text-xs",
                      isStudio
                        ? msg.sender === "user"
                          ? "rounded-xl bg-[#FACC15] text-black font-sans font-semibold whitespace-pre-line shadow"
                          : "rounded-xl bg-zinc-900/90 border border-white/10 text-zinc-100 font-sans"
                        : cn(
                            "border-2 border-black dark:border-white shadow-retro-xs",
                            msg.sender === "user"
                              ? "bg-[#FACC15] text-black font-sans font-bold whitespace-pre-line"
                              : "bg-white dark:bg-[#0E1217] text-zinc-900 dark:text-zinc-100 font-sans"
                          )
                    )}
                  >
                    {msg.sender === "user" ? msg.text : <FormattedMessage text={msg.text} />}
                  </div>

                  {/* Contact Buttons */}
                  {msg.showContactButtons && (
                    <div className="flex flex-wrap gap-2 mt-1 w-full">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "inline-flex items-center gap-1.5 py-1.5 px-2.5 uppercase font-bold cursor-pointer",
                          isStudio
                            ? "rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-[10px]"
                            : "bg-[#25D366] hover:bg-[#20bd5a] text-white font-pixel text-[10px] border-2 border-black shadow-retro-xs btn-retro"
                        )}
                      >
                        {isStudio ? (
                          <MessageCircle className="w-3.5 h-3.5" />
                        ) : (
                          <PixelWhatsAppIcon className="w-3.5 h-3.5 text-white" />
                        )}
                        <span>WHATSAPP</span>
                      </a>
                      <a
                        href={emailUrl}
                        className={cn(
                          "inline-flex items-center gap-1.5 py-1.5 px-2.5 uppercase font-bold cursor-pointer",
                          isStudio
                            ? "rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-zinc-100 font-mono text-[10px]"
                            : "bg-white dark:bg-[#0E1217] hover:bg-yellow-100 text-black dark:text-white font-pixel text-[10px] border-2 border-black dark:border-white shadow-retro-xs btn-retro"
                        )}
                      >
                        <Mail className="w-3 h-3" />
                        <span>EMAIL</span>
                      </a>
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-center gap-2 max-w-[80%] mr-auto">
                  <div
                    className={cn(
                      "p-2.5 flex items-center gap-2.5 text-xs font-mono font-bold",
                      isStudio
                        ? "rounded-xl bg-zinc-900 border border-white/10 text-[#FACC15]"
                        : "border-2 border-black dark:border-white bg-white dark:bg-[#0E1217] text-black dark:text-white shadow-retro-xs"
                    )}
                  >
                    <ArcadeLoader size="sm" />
                    <span className={cn("text-[10px]", isStudio ? "font-mono" : "font-pixel")}>THINKING...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Chips Area */}
            <div
              className={cn(
                "p-2.5 flex flex-col gap-1.5",
                isStudio
                  ? "border-t border-white/10 bg-zinc-900/70"
                  : "border-t-2 border-black dark:border-white bg-white dark:bg-[#0E1217]"
              )}
            >
              <span
                className={cn(
                  "font-bold uppercase tracking-wider px-0.5",
                  isStudio
                    ? "font-mono text-[10px] text-zinc-400"
                    : "font-pixel text-[9px] text-zinc-600 dark:text-zinc-400"
                )}
              >
                {isEn ? "QUICK PROMPTS" : "PILIHAN PERTANYAAN"}
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto scrollbar-none hide-scrollbar">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    disabled={isTyping}
                    className={cn(
                      "font-mono text-[11px] font-bold py-1 px-2.5 transition-all cursor-pointer disabled:opacity-50 text-left leading-snug",
                      isStudio
                        ? "rounded-lg bg-white/5 hover:bg-[#FACC15] hover:text-black border border-white/10 text-zinc-200"
                        : "bg-[#FAF6ED] dark:bg-[#151B22] hover:bg-[#FACC15] dark:hover:bg-[#FACC15] hover:text-black dark:hover:text-black border-2 border-black dark:border-white text-black dark:text-white shadow-retro-xs btn-retro"
                    )}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Box Area */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className={cn(
                "p-2.5 flex items-center gap-2",
                isStudio
                  ? "border-t border-white/10 bg-zinc-950/90"
                  : "border-t-2 border-black dark:border-white bg-[#FAF6ED] dark:bg-[#151B22]"
              )}
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isEn ? "Ask something..." : "Tanya sesuatu..."}
                className={cn(
                  "flex-1 h-9 px-3 font-mono text-xs font-bold placeholder:text-zinc-500 outline-none",
                  isStudio
                    ? "rounded-xl bg-zinc-900 border border-white/15 text-zinc-100 focus:border-[#FACC15]"
                    : "bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white text-black dark:text-white shadow-retro-xs"
                )}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className={cn(
                  "h-9 px-3 disabled:opacity-40 transition-all cursor-pointer flex items-center justify-center shrink-0 text-xs font-bold",
                  isStudio
                    ? "rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black font-mono"
                    : "bg-[#FACC15] hover:bg-yellow-300 text-black border-2 border-black dark:border-white shadow-retro-xs btn-retro font-pixel"
                )}
                title="Send Message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </ModalPop>
        )}
        </AnimatePresence>

        {/* ── Floating AI Trigger Button ── */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex items-center justify-center relative group cursor-pointer transition-all",
            isStudio
              ? cn(
                  "w-10 h-10 sm:w-11 sm:h-11 rounded-xl border backdrop-blur-md shadow-xl",
                  isOpen
                    ? "bg-[#FACC15] text-black border-[#FACC15]"
                    : "bg-zinc-950/85 hover:bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/45 hover:border-[#FACC15]"
                )
              : cn(
                  "w-10 h-10 sm:w-12 sm:h-12 border-2 sm:border-3 border-black dark:border-white shadow-retro btn-retro",
                  isOpen
                    ? "bg-black text-[#FACC15]"
                    : "bg-[#FACC15] text-black hover:bg-yellow-300"
                )
          )}
          aria-label="Ask Brokal AI"
          title="Ask Brokal AI"
        >
          {isOpen ? (
            <X className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          ) : isStudio ? (
            <Bot className="w-5 h-5 stroke-[2.1]" />
          ) : (
            <div className="flex flex-col items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              <span className="font-pixel text-[6px] sm:text-[7px] font-black uppercase tracking-tighter">AI</span>
            </div>
          )}

          {/* Hover Tooltip Label */}
          {!isOpen && (
            <span
              className={cn(
                "absolute right-full mr-2.5 sm:mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none whitespace-nowrap",
                isStudio
                  ? "px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-white/15 text-[#FACC15] font-mono text-[10px] font-bold backdrop-blur-md shadow-lg"
                  : "px-2 py-1 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white text-black dark:text-white font-pixel text-[9px] uppercase font-bold shadow-retro-xs"
              )}
            >
              BROKAL AI
            </span>
          )}
        </motion.button>

      </div>
    </>
  );
}
