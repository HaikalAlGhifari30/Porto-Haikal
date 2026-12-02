"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, UploadCloud, X } from "lucide-react";
import { createProject } from "@/actions/project";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export function ProjectFormToggle() {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (formData: FormData) => {
        if (isPending) return;
        setIsPending(true);
        try {
            if (previewImage) {
                formData.set("imageUrl", previewImage);
            }
            await createProject(formData);
            toast.success("Proyek berhasil ditambahkan!");
            setPreviewImage(null);
            setIsOpen(false);
            router.refresh();
        } catch (error) {
            console.error(error);
            toast.error("Gagal menambahkan proyek.");
        } finally {
            setIsPending(false);
        }
    };

    const fieldClass =
        "bg-[#FAF6ED] dark:bg-[#0E1217] border-2 border-black dark:border-white text-slate-900 dark:text-white rounded-none font-medium text-sm";
    const labelClass =
        "text-[10px] font-black text-slate-700 dark:text-zinc-300 uppercase tracking-widest pl-0.5";

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger
                render={
                    <Button className="h-12 px-6 rounded-none bg-[#FACC15] hover:bg-yellow-300 text-black font-black border-2 border-black dark:border-white shadow-retro-xs btn-retro transition-all group">
                        <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                        Tambah Proyek Baru
                    </Button>
                }
            />
            <DialogContent className="sm:max-w-[740px] max-h-[90vh] rounded-2xl p-0 overflow-hidden border-2 border-black dark:border-white shadow-retro-md bg-white dark:bg-[#151B22] flex flex-col">
                <div className="px-6 py-5 border-b-2 border-black dark:border-white flex items-center justify-between bg-[#FAF6ED] dark:bg-[#0E1217] shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-none bg-[#FACC15] border-2 border-black flex items-center justify-center text-black shadow-retro-xs">
                            <Plus className="w-5 h-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-black text-slate-900 dark:text-white uppercase leading-none">
                                Informasi Proyek Baru
                            </DialogTitle>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                                Metadata kosong akan otomatis ditarik dari URL, atau isi detail lengkap di bawah.
                            </p>
                        </div>
                    </div>
                </div>

                <form action={handleSubmit} className="flex flex-col flex-1 min-h-0">
                    <div className="p-6 overflow-y-auto flex-1 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className={labelClass}>URL Proyek (Wajib)</label>
                                <Input
                                    name="url"
                                    placeholder="https://qa-assistant-dashboard.vercel.app"
                                    required
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelClass}>Judul Proyek</label>
                                <Input
                                    name="title"
                                    placeholder="Nama Proyek Anda"
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelClass}>Kategori</label>
                                <Input
                                    name="category"
                                    placeholder="QA Engineering & Web App"
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelClass}>Peran / Role</label>
                                <Input
                                    name="role"
                                    placeholder="Full-Stack & QA Engineer"
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <label className={labelClass}>URL GitHub Repository (Opsional)</label>
                                <Input
                                    name="githubUrl"
                                    placeholder="https://github.com/HaikalAlGhifari30/..."
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className={labelClass}>Deskripsi Ringkas (Opsional)</label>
                            <Textarea
                                name="description"
                                rows={2}
                                placeholder="Ringkasan program yang ditampilkan di kartu & halaman detail..."
                                className={fieldClass}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className={labelClass}>Tantangan / Problem (Opsional)</label>
                                <Textarea
                                    name="problem"
                                    rows={2}
                                    placeholder="Masalah yang diselesaikan..."
                                    className={fieldClass}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelClass}>Solusi (Opsional)</label>
                                <Textarea
                                    name="solution"
                                    rows={2}
                                    placeholder="Pendekatan & solusi sistem..."
                                    className={fieldClass}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className={labelClass}>Fitur Utama (Pisahkan koma)</label>
                                <Input
                                    name="features"
                                    placeholder="Fitur A, Fitur B, Fitur C"
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelClass}>Tech Stack (Pisahkan koma)</label>
                                <Input
                                    name="techStack"
                                    placeholder="Next.js, React, TypeScript, Prisma"
                                    className={`${fieldClass} h-10`}
                                />
                            </div>
                        </div>

                        {/* Optional Thumbnail Upload */}
                        <div className="space-y-1.5">
                            <label className={labelClass}>Thumbnail Preview (Opsional)</label>
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="relative group aspect-[21/7] border-2 border-dashed border-black dark:border-white bg-[#FAF6ED] dark:bg-[#0E1217] flex flex-col items-center justify-center cursor-pointer overflow-hidden"
                            >
                                {previewImage ? (
                                    <>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={previewImage}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setPreviewImage(null);
                                            }}
                                            className="absolute top-2 right-2 h-7 w-7 bg-red-500 text-white border border-black flex items-center justify-center cursor-pointer"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center text-center p-3">
                                        <UploadCloud className="w-7 h-7 text-slate-400 mb-1" />
                                        <p className="text-[10px] font-black text-slate-600 dark:text-zinc-400 uppercase tracking-widest">
                                            Klik untuk Upload Thumbnail (atau biarkan kosong untuk auto-OG)
                                        </p>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="px-6 py-4 border-t-2 border-black dark:border-white bg-[#FAF6ED] dark:bg-[#0E1217] flex items-center justify-between gap-4 shrink-0">
                        <label className="flex items-center gap-2.5 text-xs font-black text-slate-700 dark:text-zinc-300 cursor-pointer uppercase">
                            <input
                                type="checkbox"
                                name="isVisible"
                                value="true"
                                defaultChecked
                                className="w-4 h-4 border-2 border-black accent-[#FACC15] cursor-pointer"
                            />
                            Langsung Tampilkan
                        </label>
                        <Button
                            type="submit"
                            disabled={isPending}
                            className="h-11 px-8 rounded-none bg-[#FACC15] hover:bg-yellow-300 text-black font-black border-2 border-black dark:border-white shadow-retro-xs btn-retro"
                        >
                            {isPending ? "Sedang Menyimpan..." : "Simpan Proyek"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
