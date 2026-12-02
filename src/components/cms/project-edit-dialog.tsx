"use client";

import { useState, useRef, useEffect } from "react";
import { Project } from "@prisma/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Edit,
    UploadCloud,
    X,
    Plus,
    Star,
    Globe,
    FileText,
    Image as ImageIcon,
    Eye,
    EyeOff,
} from "lucide-react";
import { updateProject } from "@/actions/project";
import { parseProjectImages, serializeProjectImages } from "@/lib/project-images";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ProjectEditDialogProps {
    project: Project;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSaved?: () => void;
}

type EditTab = "main" | "dossier" | "english";

export function ProjectEditDialog({
    project,
    open,
    onOpenChange,
    onSaved,
}: ProjectEditDialogProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<EditTab>("main");
    const [isUpdating, setIsUpdating] = useState(false);

    const [title, setTitle] = useState(project.title);
    const [titleEn, setTitleEn] = useState(project.titleEn || "");
    const [slug, setSlug] = useState(project.slug);
    const [category, setCategory] = useState(project.category || "");
    const [categoryEn, setCategoryEn] = useState(project.categoryEn || "");
    const [role, setRole] = useState(project.role || "");
    const [roleEn, setRoleEn] = useState(project.roleEn || "");
    const [url, setUrl] = useState(project.url || "");
    const [githubUrl, setGithubUrl] = useState(project.githubUrl || "");
    const [description, setDescription] = useState(project.description || "");
    const [descriptionEn, setDescriptionEn] = useState(project.descriptionEn || "");
    const [problem, setProblem] = useState(project.problem || "");
    const [problemEn, setProblemEn] = useState(project.problemEn || "");
    const [solution, setSolution] = useState(project.solution || "");
    const [solutionEn, setSolutionEn] = useState(project.solutionEn || "");
    const [techStack, setTechStack] = useState(project.techStack || "");
    const [features, setFeatures] = useState(project.features || "");
    const [isVisible, setIsVisible] = useState(project.isVisible);
    const [images, setImages] = useState<string[]>(() => parseProjectImages(project.imageUrl));
    const [manualImageUrl, setManualImageUrl] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open) {
            setTitle(project.title);
            setTitleEn(project.titleEn || "");
            setSlug(project.slug);
            setCategory(project.category || "");
            setCategoryEn(project.categoryEn || "");
            setRole(project.role || "");
            setRoleEn(project.roleEn || "");
            setUrl(project.url || "");
            setGithubUrl(project.githubUrl || "");
            setDescription(project.description || "");
            setDescriptionEn(project.descriptionEn || "");
            setProblem(project.problem || "");
            setProblemEn(project.problemEn || "");
            setSolution(project.solution || "");
            setSolutionEn(project.solutionEn || "");
            setTechStack(project.techStack || "");
            setFeatures(project.features || "");
            setIsVisible(project.isVisible);
            setImages(parseProjectImages(project.imageUrl));
            setManualImageUrl("");
            setActiveTab("main");
        }
    }, [open, project]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        files.forEach((file) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                if (base64) {
                    setImages((prev) => [...prev, base64]);
                }
            };
            reader.readAsDataURL(file);
        });

        e.target.value = "";
    };

    const handleAddManualImage = () => {
        const cleaned = manualImageUrl.trim();
        if (!cleaned) return;
        setImages((prev) => [...prev, cleaned]);
        setManualImageUrl("");
    };

    const handleMakeCover = (index: number) => {
        if (index === 0) return;
        setImages((prev) => {
            const next = [...prev];
            const [picked] = next.splice(index, 1);
            next.unshift(picked);
            return next;
        });
    };

    const handleRemoveImage = (index: number) => {
        setImages((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdating(true);
        try {
            await updateProject(project.id, {
                title,
                titleEn,
                slug,
                category,
                categoryEn,
                role,
                roleEn,
                url,
                githubUrl,
                description,
                descriptionEn,
                problem,
                problemEn,
                solution,
                solutionEn,
                techStack,
                features,
                isVisible,
                imageUrl: serializeProjectImages(images),
            });
            toast.success("Proyek & detail dossier berhasil diperbarui!");
            onOpenChange(false);
            router.refresh();
            onSaved?.();
        } catch (error) {
            console.error("Update failed", error);
            toast.error("Gagal memperbarui proyek.");
        } finally {
            setIsUpdating(false);
        }
    };

    const techPreview = techStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const featurePreview = features
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const fieldClass =
        "bg-[#FAF6ED] dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none text-sm font-medium text-slate-900 dark:text-white";
    const labelClass =
        "text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 dark:text-zinc-300";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] bg-white dark:bg-[#151B22] border-2 border-black dark:border-white rounded-2xl p-0 shadow-retro-md overflow-hidden flex flex-col">
                <DialogHeader className="px-6 py-4 border-b-2 border-black dark:border-white bg-[#FAF6ED] dark:bg-[#0E1217] shrink-0">
                    <DialogTitle className="text-lg font-black text-slate-900 dark:text-white uppercase flex items-center gap-3">
                        <div className="w-8 h-8 rounded-none bg-[#FACC15] border-2 border-black flex items-center justify-center text-black shadow-retro-xs">
                            <Edit className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="truncate">Edit Proyek & Dossier</div>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 normal-case tracking-normal truncate">
                                /{slug || project.slug}
                            </p>
                        </div>
                    </DialogTitle>

                    {/* Section Tabs */}
                    <div className="flex flex-wrap gap-2 pt-3">
                        <button
                            type="button"
                            onClick={() => setActiveTab("main")}
                            className={`px-3 py-1.5 text-[11px] font-black uppercase tracking-wider border-2 border-black dark:border-white flex items-center gap-1.5 transition-all cursor-pointer ${
                                activeTab === "main"
                                    ? "bg-[#FACC15] text-black shadow-retro-xs"
                                    : "bg-white dark:bg-[#151B22] text-slate-700 dark:text-zinc-300 hover:bg-yellow-100 dark:hover:bg-zinc-800"
                            }`}
                        >
                            <ImageIcon className="w-3.5 h-3.5" />
                            Utama & Thumbnail
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("dossier")}
                            className={`px-3 py-1.5 text-[11px] font-black uppercase tracking-wider border-2 border-black dark:border-white flex items-center gap-1.5 transition-all cursor-pointer ${
                                activeTab === "dossier"
                                    ? "bg-[#FACC15] text-black shadow-retro-xs"
                                    : "bg-white dark:bg-[#151B22] text-slate-700 dark:text-zinc-300 hover:bg-yellow-100 dark:hover:bg-zinc-800"
                            }`}
                        >
                            <FileText className="w-3.5 h-3.5" />
                            Detail Dossier (ID)
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("english")}
                            className={`px-3 py-1.5 text-[11px] font-black uppercase tracking-wider border-2 border-black dark:border-white flex items-center gap-1.5 transition-all cursor-pointer ${
                                activeTab === "english"
                                    ? "bg-[#FACC15] text-black shadow-retro-xs"
                                    : "bg-white dark:bg-[#151B22] text-slate-700 dark:text-zinc-300 hover:bg-yellow-100 dark:hover:bg-zinc-800"
                            }`}
                        >
                            <Globe className="w-3.5 h-3.5" />
                            English (EN)
                        </button>
                    </div>
                </DialogHeader>

                <form onSubmit={handleUpdate} className="flex flex-col flex-1 min-h-0">
                    <div className="p-6 overflow-y-auto flex-1 space-y-5">
                        {activeTab === "main" && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>Judul Proyek (ID)</Label>
                                        <Input
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            required
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>Slug URL</Label>
                                        <Input
                                            value={slug}
                                            onChange={(e) => setSlug(e.target.value)}
                                            placeholder="qa-assistant-dashboard"
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>Kategori</Label>
                                        <Input
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            placeholder="QA Engineering & Web App"
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>Peran / Role</Label>
                                        <Input
                                            value={role}
                                            onChange={(e) => setRole(e.target.value)}
                                            placeholder="Full-Stack & QA Engineer"
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>URL Live Demo</Label>
                                        <Input
                                            value={url}
                                            onChange={(e) => setUrl(e.target.value)}
                                            placeholder="https://..."
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>URL GitHub Repository</Label>
                                        <Input
                                            value={githubUrl}
                                            onChange={(e) => setGithubUrl(e.target.value)}
                                            placeholder="https://github.com/..."
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Deskripsi Ringkas (ID)</Label>
                                    <Textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows={3}
                                        placeholder="Jelaskan secara ringkas tujuan dan nilai utama proyek ini..."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>

                                {/* Visibility Toggle */}
                                <div className="flex items-center justify-between p-3.5 bg-[#FAF6ED] dark:bg-[#0E1217] border-2 border-black dark:border-white">
                                    <div className="flex items-center gap-2.5">
                                        {isVisible ? (
                                            <Eye className="w-4 h-4 text-emerald-600" />
                                        ) : (
                                            <EyeOff className="w-4 h-4 text-zinc-500" />
                                        )}
                                        <div>
                                            <p className="text-xs font-black uppercase text-slate-900 dark:text-white">
                                                Status Tampil di Portfolio
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                                                {isVisible
                                                    ? "Proyek aktif tampil di halaman depan & arsip."
                                                    : "Proyek disembunyikan (draft)."}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsVisible((v) => !v)}
                                        className={`px-3.5 py-1.5 text-[11px] font-black uppercase border-2 border-black dark:border-white cursor-pointer transition-colors ${
                                            isVisible
                                                ? "bg-emerald-400 text-black"
                                                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                                        }`}
                                    >
                                        {isVisible ? "TAMPIL" : "DRAFT"}
                                    </button>
                                </div>

                                {/* Thumbnail & Screenshot Gallery */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <Label className={labelClass}>
                                            Thumbnail & Screenshot ({images.length})
                                        </Label>
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="h-8 px-3 rounded-none bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-[11px] uppercase border-2 border-black shadow-retro-xs"
                                        >
                                            <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                                            Upload Gambar
                                        </Button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*"
                                            multiple
                                            onChange={handleImageUpload}
                                        />
                                    </div>

                                    {images.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {images.map((imgSrc, idx) => (
                                                <div
                                                    key={`${idx}-${imgSrc.slice(0, 32)}`}
                                                    className="relative group aspect-video border-2 border-black dark:border-white bg-black overflow-hidden"
                                                >
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={imgSrc}
                                                        alt={`Screenshot ${idx + 1}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    {idx === 0 && (
                                                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#FACC15] text-black border border-black text-[9px] font-black uppercase">
                                                            Cover Utama
                                                        </span>
                                                    )}
                                                    <div className="absolute top-2 right-2 flex gap-1">
                                                        {idx !== 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleMakeCover(idx)}
                                                                title="Jadikan Cover Utama"
                                                                className="h-7 w-7 bg-[#FACC15] text-black border border-black flex items-center justify-center hover:bg-yellow-300 cursor-pointer"
                                                            >
                                                                <Star className="w-3.5 h-3.5" />
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveImage(idx)}
                                                            title="Hapus Gambar"
                                                            className="h-7 w-7 bg-red-500 text-white border border-black flex items-center justify-center hover:bg-red-600 cursor-pointer"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="aspect-[21/7] border-2 border-dashed border-black dark:border-white bg-[#FAF6ED] dark:bg-[#0E1217] flex flex-col items-center justify-center cursor-pointer p-4 text-center"
                                        >
                                            <UploadCloud className="w-8 h-8 text-slate-400 mb-1.5" />
                                            <p className="text-[11px] font-black text-slate-600 dark:text-zinc-400 uppercase tracking-widest">
                                                Klik untuk Upload Screenshot Proyek
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        <Input
                                            value={manualImageUrl}
                                            onChange={(e) => setManualImageUrl(e.target.value)}
                                            placeholder="Atau tempel path / URL gambar (/projects/nama.png atau https://...)"
                                            className={`${fieldClass} h-9 text-xs flex-1`}
                                        />
                                        <Button
                                            type="button"
                                            onClick={handleAddManualImage}
                                            variant="outline"
                                            className="h-9 px-3 rounded-none border-2 border-black dark:border-white font-black text-xs uppercase"
                                        >
                                            <Plus className="w-3.5 h-3.5 mr-1" />
                                            Tambah
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === "dossier" && (
                            <>
                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Tantangan / Problem (ID)</Label>
                                    <Textarea
                                        value={problem}
                                        onChange={(e) => setProblem(e.target.value)}
                                        rows={3}
                                        placeholder="Masalah atau kebutuhan utama yang diselesaikan oleh program ini..."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Solusi / Arsitektur (ID)</Label>
                                    <Textarea
                                        value={solution}
                                        onChange={(e) => setSolution(e.target.value)}
                                        rows={3}
                                        placeholder="Bagaimana aplikasi ini dirancang dan menyelesaikan masalah tersebut..."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Fitur Utama (Pisahkan dengan koma)</Label>
                                    <Textarea
                                        value={features}
                                        onChange={(e) => setFeatures(e.target.value)}
                                        rows={3}
                                        placeholder="Multi-Company Workspace, AI Test Case Builder, API Testing Workbench, Trello JSON Sync"
                                        className={`${fieldClass} resize-y`}
                                    />
                                    {featurePreview.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {featurePreview.map((item, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-0.5 bg-[#FAF6ED] dark:bg-[#0E1217] border border-black dark:border-white text-[11px] font-bold"
                                                >
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Tech Stack (Pisahkan dengan koma)</Label>
                                    <Input
                                        value={techStack}
                                        onChange={(e) => setTechStack(e.target.value)}
                                        placeholder="Next.js 16, React 19, TypeScript, Prisma, PostgreSQL, Tailwind CSS"
                                        className={`${fieldClass} h-10`}
                                    />
                                    {techPreview.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {techPreview.map((item, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-0.5 bg-[#FACC15]/30 border border-black dark:border-white text-[11px] font-bold"
                                                >
                                                    {item}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {activeTab === "english" && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5 md:col-span-2">
                                        <Label className={labelClass}>Project Title (EN)</Label>
                                        <Input
                                            value={titleEn}
                                            onChange={(e) => setTitleEn(e.target.value)}
                                            placeholder="English title (optional, falls back to ID)"
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>Category (EN)</Label>
                                        <Input
                                            value={categoryEn}
                                            onChange={(e) => setCategoryEn(e.target.value)}
                                            placeholder="QA Engineering & Web App"
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className={labelClass}>Role (EN)</Label>
                                        <Input
                                            value={roleEn}
                                            onChange={(e) => setRoleEn(e.target.value)}
                                            placeholder="Full-Stack & QA Engineer"
                                            className={`${fieldClass} h-10`}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Description (EN)</Label>
                                    <Textarea
                                        value={descriptionEn}
                                        onChange={(e) => setDescriptionEn(e.target.value)}
                                        rows={3}
                                        placeholder="Short English summary..."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Problem / Challenge (EN)</Label>
                                    <Textarea
                                        value={problemEn}
                                        onChange={(e) => setProblemEn(e.target.value)}
                                        rows={3}
                                        placeholder="Challenge addressed by this project..."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className={labelClass}>Solution (EN)</Label>
                                    <Textarea
                                        value={solutionEn}
                                        onChange={(e) => setSolutionEn(e.target.value)}
                                        rows={3}
                                        placeholder="How the solution was architected and delivered..."
                                        className={`${fieldClass} resize-y`}
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    {/* Sticky Footer Actions */}
                    <div className="px-6 py-4 border-t-2 border-black dark:border-white bg-[#FAF6ED] dark:bg-[#0E1217] flex gap-3 shrink-0">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1 h-11 rounded-none border-2 border-black dark:border-white font-bold text-black dark:text-white btn-retro text-sm"
                            onClick={() => onOpenChange(false)}
                            disabled={isUpdating}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 h-11 rounded-none bg-[#FACC15] hover:bg-yellow-300 text-black font-black uppercase tracking-widest border-2 border-black dark:border-white shadow-retro-xs btn-retro transition-all text-sm"
                            disabled={isUpdating}
                        >
                            {isUpdating ? "Menyimpan..." : "Update Data"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
