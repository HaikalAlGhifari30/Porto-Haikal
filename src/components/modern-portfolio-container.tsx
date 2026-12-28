"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { login } from "@/actions/auth";
import { useSafeLang } from "@/store/lang";
import { AIAssistantModal } from "@/components/ai-assistant-modal";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SlidingSegment } from "@/components/ui/motion-primitives";
import { RetroStudio25D } from "@/components/ui-b/retro-studio-25d";

interface ModernPortfolioContainerProps {
  settings?: any;
  projects?: any[];
  skills?: any[];
  experiences?: any[];
  educations?: any[];
  certificates?: any[];
  organizations?: any[];
  galleryItems?: any[];
}

export function ModernPortfolioContainer({
  settings,
  projects = [],
  skills = [],
  experiences = [],
  educations = [],
  certificates = [],
  organizations = [],
  galleryItems = [],
}: ModernPortfolioContainerProps) {
  const { lang, setLang } = useSafeLang();
  const isEn = lang === "en";
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [secretClicks, setSecretClicks] = useState(0);

  useEffect(() => {
    try {
      if (localStorage.getItem("isAdmin") === "true") {
        setIsLoggedIn(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Easter egg keyboard shortcut: Alt + Shift + A
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        if (isLoggedIn) {
          router.push("/cms");
        } else {
          setIsLoginOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLoggedIn, router]);

  // Reset secret click counter after 2.5s of inactivity
  useEffect(() => {
    if (secretClicks === 0) return;
    const t = window.setTimeout(() => setSecretClicks(0), 2500);
    return () => window.clearTimeout(t);
  }, [secretClicks]);

  const handleSecretTrigger = () => {
    const next = secretClicks + 1;
    if (next >= 5) {
      setSecretClicks(0);
      setIsLoginOpen(true);
    } else {
      setSecretClicks(next);
    }
  };

  const handleLogin = async (formData: FormData) => {
    setIsPending(true);
    setLoginError("");
    try {
      const res = await login(formData);
      if (!res.success) {
        setLoginError(
          res.error === "MISSING_FIELDS"
            ? isEn
              ? "Email and password are required."
              : "Email dan password wajib diisi."
            : isEn
            ? "Invalid email or password."
            : "Email atau password yang Anda masukkan salah."
        );
        return;
      }
      localStorage.setItem("isAdmin", "true");
      setIsLoggedIn(true);
      setIsLoginOpen(false);
      toast.success(isEn ? "Login Successful" : "Login Berhasil");
      router.push("/cms");
    } catch {
      setLoginError(isEn ? "Login failed. Please try again." : "Gagal masuk. Silakan coba lagi.");
    } finally {
      setIsPending(false);
    }
  };

  const cvUrl =
    settings?.heroCtaLink &&
    settings.heroCtaLink !== "#" &&
    settings.heroCtaLink !== "#projects"
      ? settings.heroCtaLink
      : "/cv-haikal-al-ghifari.pdf";

  return (
    <div
      data-ui-preset="modern"
      className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#0A0E17] text-zinc-100 relative"
    >
      {/* Lightweight 2.5D Retro Studio Flow */}
      <div className="flex-1 min-h-0 relative">
        <RetroStudio25D
          settings={settings}
          projects={projects}
          skills={skills}
          experiences={experiences}
          educations={educations}
          certificates={certificates}
          organizations={organizations}
          galleryItems={galleryItems}
          isEn={isEn}
          bottomLeftSlot={
            <>
              <SlidingSegment
                layoutId="modern-lang-switch"
                value={lang}
                onChange={(val) => setLang(val)}
                options={[
                  { value: "id", label: "ID" },
                  { value: "en", label: "EN" },
                ]}
                className="p-0.5 rounded-full bg-zinc-950/75 border border-white/15 backdrop-blur-md"
                pillClassName="rounded-full bg-zinc-800 shadow-xs"
                itemClassName="px-2 py-1 text-[10px] sm:text-[11px] font-mono font-semibold text-zinc-200"
              />

              {isLoggedIn ? (
                <Link
                  href="/cms"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-white/15 bg-zinc-950/75 backdrop-blur-md text-[10px] sm:text-[11px] font-mono font-semibold hover:border-[#FACC15]/60 transition-colors text-white"
                  title="Dasbor CMS Admin"
                >
                  <LayoutDashboard className="w-3 h-3 text-[#FACC15]" />
                  <span>CMS</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleSecretTrigger}
                  className="w-2.5 h-2.5 rounded-full bg-white/10 hover:bg-[#FACC15]/40 transition-colors cursor-default"
                  aria-label="Studio Version Dot"
                />
              )}
            </>
          }
        />
      </div>

      <AIAssistantModal settings={settings} variant="studio" />

      {/* Admin Login Modal */}
      <Dialog open={isLoginOpen} onOpenChange={setIsLoginOpen}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-[400px] bg-[#11151C] border border-white/15 rounded-2xl p-6 text-zinc-100"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-[#FACC15] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <DialogHeader className="text-left p-0">
                <DialogTitle className="text-base font-bold">
                  {isEn ? "Admin Console" : "Login CMS Admin"}
                </DialogTitle>
              </DialogHeader>
            </div>
            <button
              type="button"
              onClick={() => setIsLoginOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form action={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="modern-email" className="text-xs font-semibold">
                Email
              </Label>
              <Input
                id="modern-email"
                name="email"
                type="email"
                required
                placeholder="email@domain.com"
                className="rounded-xl bg-white/5 border-white/15 text-white"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="modern-password" className="text-xs font-semibold">
                {isEn ? "Password" : "Kata Sandi"}
              </Label>
              <div className="relative">
                <Input
                  id="modern-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  className="rounded-xl pr-10 bg-white/5 border-white/15 text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs text-red-400 font-medium">{loginError}</p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-2.5 rounded-xl bg-[#FACC15] text-black text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isPending ? (isEn ? "Signing in..." : "Memproses...") : isEn ? "Sign In" : "Masuk ke CMS"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
