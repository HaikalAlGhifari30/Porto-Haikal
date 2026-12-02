"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2, Edit, Image as ImageIcon, AlertTriangle, GripVertical, ExternalLink } from "lucide-react";
import { deleteProject } from "@/actions/project";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Project } from "@prisma/client";
import { getPrimaryProjectImage } from "@/lib/project-images";
import { ProjectEditDialog } from "./project-edit-dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function ProjectCard({ project }: { project: Project }) {
    const router = useRouter();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: project.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.6 : 1,
    };

    const primaryImage = getPrimaryProjectImage(project.imageUrl);
    const hasDossier = Boolean(project.problem && project.solution && project.techStack && project.features);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteProject(project.id);
            setIsDeleteOpen(false);
            toast.success("Proyek berhasil dihapus.");
            router.refresh();
        } catch (error) {
            console.error("Delete failed", error);
            toast.error("Gagal menghapus proyek.");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
            <div ref={setNodeRef} style={style} className="group h-full">
                <Card className="h-full bg-white dark:bg-[#151B22] border-2 border-black dark:border-white flex flex-col shadow-retro-xs hover:shadow-retro-sm transition-all overflow-hidden relative rounded-2xl">
                    <div className="h-40 w-full bg-[#FAF6ED] dark:bg-[#0E1217] relative overflow-hidden border-b-2 border-black dark:border-white">
                        {primaryImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={primaryImage}
                                alt={project.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center w-full h-full text-slate-400 dark:text-zinc-600 bg-zinc-900">
                                <ImageIcon className="w-8 h-8 mb-1 opacity-50" />
                                <span className="text-[9px] font-bold uppercase tracking-widest">No Thumbnail</span>
                            </div>
                        )}

                        {/* Dark Gradient Overlay for Readability */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/50 opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

                        {/* Floating Action Bar */}
                        <div className="absolute top-2.5 right-2.5 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white p-1 flex gap-1 z-20 shadow-retro-xs opacity-100 md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-300">
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-none bg-[#FACC15] text-black hover:bg-yellow-300 border border-black btn-retro transition-all"
                                onClick={() => setIsEditOpen(true)}
                                title="Edit Proyek & Detail"
                            >
                                <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-none bg-red-500 text-white hover:bg-red-600 border border-black btn-retro transition-all"
                                onClick={() => setIsDeleteOpen(true)}
                                title="Hapus Proyek"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>

                        {/* Drag Handle */}
                        <div
                            {...attributes}
                            {...listeners}
                            className="absolute top-2.5 left-2.5 w-8 h-8 rounded-none bg-[#FACC15] text-black flex items-center justify-center cursor-grab active:cursor-grabbing border-2 border-black shadow-retro-xs z-10"
                        >
                            <GripVertical className="h-4 w-4" />
                        </div>
                    </div>

                    <CardHeader className="p-4 flex-1">
                        <div className="flex flex-col gap-1">
                            <span className="text-[9px] font-black text-amber-600 dark:text-[#FACC15] uppercase tracking-[0.2em] mb-0.5">
                                {project.category || "Portfolio Proyek"}
                            </span>
                            <div className="flex items-start justify-between gap-3">
                                <CardTitle className="text-slate-900 dark:text-white text-lg font-bold tracking-tight leading-snug group-hover:text-amber-500 dark:group-hover:text-[#FACC15] transition-colors">
                                    {project.title}
                                </CardTitle>
                                {project.url && (
                                    <a
                                        href={project.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-slate-400 hover:text-amber-500 dark:hover:text-[#FACC15] transition-colors shrink-0"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                )}
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium leading-relaxed mt-2 line-clamp-2">
                            {project.url ? project.url.replace(/^https?:\/\//, "") : "No URL"}
                        </p>
                    </CardHeader>

                    <CardContent className="px-4 py-3 border-t-2 border-black/10 dark:border-white/10 flex justify-between items-center gap-2">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <div className={`w-2 h-2 border border-black ${project.isVisible ? "bg-emerald-500" : "bg-zinc-400"}`} />
                                <span className="text-[9px] uppercase font-black tracking-widest text-slate-700 dark:text-zinc-400">
                                    {project.isVisible ? "Tampil" : "Tersembunyi"}
                                </span>
                            </div>
                            <span
                                className={`text-[9px] uppercase font-black tracking-wider px-1.5 py-0.5 border ${
                                    hasDossier
                                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/40"
                                        : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/40"
                                }`}
                            >
                                {hasDossier ? "Dossier Lengkap" : "Perlu Detail"}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsEditOpen(true)}
                            className="text-[9px] font-black uppercase tracking-widest text-amber-600 dark:text-[#FACC15] hover:underline cursor-pointer"
                        >
                            Edit
                        </button>
                    </CardContent>
                </Card>
            </div>

            {/* Full Project & Dossier Edit Modal */}
            <ProjectEditDialog
                project={project}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
            />

            {/* Delete Confirmation Modal */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="sm:max-w-sm bg-white dark:bg-[#151B22] border-2 border-black dark:border-white rounded-2xl p-6 flex flex-col items-center text-center shadow-retro-md">
                    <div className="w-16 h-16 rounded-none bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-6 text-red-500 border-2 border-red-500">
                        <AlertTriangle className="w-8 h-8" />
                    </div>
                    <DialogHeader>
                        <DialogTitle className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase">Hapus Proyek?</DialogTitle>
                    </DialogHeader>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 mb-6 leading-relaxed font-medium">
                        Tindakan ini permanen. Proyek <span className="text-slate-900 dark:text-white font-bold">&quot;{project.title}&quot;</span> akan dihapus.
                    </p>
                    <div className="flex w-full gap-3">
                        <Button
                            variant="outline"
                            className="flex-1 h-11 rounded-none border-2 border-black dark:border-white font-bold text-sm btn-retro"
                            onClick={() => setIsDeleteOpen(false)}
                            disabled={isDeleting}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            className="flex-1 h-11 rounded-none bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest border-2 border-black shadow-retro-xs btn-retro transition-all text-sm"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "..." : "Hapus"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
