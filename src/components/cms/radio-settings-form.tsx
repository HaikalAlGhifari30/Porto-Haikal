"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Music, Upload, Link2, Trash2, Check, Loader2, PlayCircle, Disc3, Play, Square } from "lucide-react";
import { useRouter } from "next/navigation";
import { vintageRadio } from "@/components/ui-b/radio-audio";

interface RadioSettingsFormProps {
  settings: any;
}

function detectSourceType(url: string): "youtube" | "audio" | "default" {
  const trimmed = url.trim();
  if (!trimmed) return "default";
  if (/(youtube\.com|youtu\.be)/i.test(trimmed)) return "youtube";
  return "audio";
}

export function RadioSettingsForm({ settings }: RadioSettingsFormProps) {
  const router = useRouter();
  const [normalUrl, setNormalUrl] = useState<string>(settings?.radioNormalUrl || "");
  const [noirUrl, setNoirUrl] = useState<string>(settings?.radioNoirUrl || "");
  const [sameTrack, setSameTrack] = useState<boolean>(Boolean(settings?.radioSameTrack));
  const [uploadingTarget, setUploadingTarget] = useState<"normal" | "noir" | null>(null);
  const [previewTarget, setPreviewTarget] = useState<"normal" | "noir" | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const normalFileRef = useRef<HTMLInputElement | null>(null);
  const noirFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = vintageRadio.subscribeStatus((status) => {
      if (status === "fallback") {
        toast.warning("Link YouTube ini memblokir embed. Coba video YouTube lain atau upload file MP3.");
        setPreviewTarget(null);
      } else if (status === "idle") {
        setPreviewTarget(null);
      }
    });
    return () => {
      unsub();
      vintageRadio.stop();
    };
  }, []);

  const handleTogglePreview = async (target: "normal" | "noir", url: string) => {
    if (previewTarget === target) {
      vintageRadio.stop();
      setPreviewTarget(null);
      return;
    }
    setPreviewTarget(target);
    await vintageRadio.previewUrl(url, target);
  };

  const handleUploadAudio = async (file: File, target: "normal" | "noir") => {
    setUploadingTarget(target);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "audio");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error(data.error || "Gagal mengunggah audio");
      }

      if (target === "normal") {
        setNormalUrl(data.url);
      } else {
        setNoirUrl(data.url);
      }
      toast.success("Audio berhasil diunggah! Jangan lupa klik Simpan.");
    } catch (err: any) {
      toast.error(err.message || "Gagal mengunggah file audio");
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings/radio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          radioNormalUrl: normalUrl.trim() || null,
          radioNoirUrl: noirUrl.trim() || null,
          radioSameTrack: sameTrack,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan pengaturan musik");
      }
      toast.success("Pengaturan musik radio berhasil disimpan!");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Terjadi kesalahan saat menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  const renderTrackField = (
    label: string,
    hint: string,
    value: string,
    onChange: (v: string) => void,
    target: "normal" | "noir",
    inputRef: React.RefObject<HTMLInputElement | null>
  ) => {
    const sourceType = detectSourceType(value);
    const isUploading = uploadingTarget === target;

    return (
      <div className="p-4 rounded-xl border-2 border-black/15 dark:border-white/15 bg-[#FAF6ED]/60 dark:bg-[#0E1217] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Music className="w-4 h-4 text-amber-500 dark:text-[#FACC15]" />
              {label}
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{hint}</p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${
              sourceType === "youtube"
                ? "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30"
                : sourceType === "audio"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20"
            }`}
          >
            {sourceType === "youtube" && <PlayCircle className="w-3.5 h-3.5" />}
            {sourceType === "audio" && <Disc3 className="w-3.5 h-3.5" />}
            {sourceType === "youtube"
              ? "Link YouTube"
              : sourceType === "audio"
                ? "File / URL Audio"
                : "Default Bawaan"}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Tempel link YouTube (youtu.be / youtube.com) atau URL .mp3..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border-2 border-black/15 dark:border-white/15 bg-white dark:bg-[#151B22] text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 dark:focus:border-[#FACC15]"
            />
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.ogg,.m4a"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUploadAudio(file, target);
              e.target.value = "";
            }}
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleTogglePreview(target, value)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 text-xs font-bold cursor-pointer transition-colors ${
                previewTarget === target
                  ? "border-amber-500 bg-[#FACC15] text-black"
                  : "border-black dark:border-white bg-white dark:bg-[#151B22] hover:bg-emerald-50 dark:hover:bg-zinc-800 text-slate-900 dark:text-white"
              }`}
              title="Tes putar audio sebelum disimpan"
            >
              {previewTarget === target ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5" />}
              <span>{previewTarget === target ? "Stop" : "Tes"}</span>
            </button>

            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 border-black dark:border-white bg-white dark:bg-[#151B22] hover:bg-amber-100 dark:hover:bg-zinc-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{isUploading ? "Mengunggah..." : "Upload MP3"}</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="p-2 rounded-lg border-2 border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 cursor-pointer"
                title="Reset ke bawaan"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <label className="flex items-start gap-3 p-3.5 rounded-xl border-2 border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1217] cursor-pointer select-none">
        <input
          type="checkbox"
          checked={sameTrack}
          onChange={(e) => setSameTrack(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-amber-500 cursor-pointer"
        />
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Gunakan 1 musik yang sama untuk Mode Normal & Noir
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Jika dicentang, lagu di bawah akan terus diputar baik saat NOIR ON maupun NOIR OFF (tanpa terpotong saat ganti tema).
          </p>
        </div>
      </label>

      {renderTrackField(
        sameTrack ? "Musik Radio Utama (Normal & Noir)" : "Musik Mode Normal (NOIR OFF)",
        "Kosongkan jika ingin memakai Lo-Fi / MP3 bawaan. Mendukung link YouTube atau upload file MP3.",
        normalUrl,
        setNormalUrl,
        "normal",
        normalFileRef
      )}

      {!sameTrack &&
        renderTrackField(
          "Musik Mode Noir (NOIR ON)",
          "Kosongkan jika ingin memakai ambient Noir bawaan. Mendukung link YouTube atau upload file MP3.",
          noirUrl,
          setNoirUrl,
          "noir",
          noirFileRef
        )}

      <div className="flex items-center justify-end pt-1">
        <button
          type="submit"
          disabled={isSaving || uploadingTarget !== null}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-xs sm:text-sm uppercase tracking-wider border-2 border-black shadow-retro-sm cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 stroke-[2.5]" />}
          <span>{isSaving ? "Menyimpan..." : "Simpan Pengaturan Musik"}</span>
        </button>
      </div>
    </form>
  );
}
