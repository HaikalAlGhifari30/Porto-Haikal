"use client";

import { useState } from "react";
import { MoreHorizontal, Edit, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteProject } from "@/actions/project";
import { toast } from "sonner";
import { Project } from "@prisma/client";
import { ProjectEditDialog } from "./project-edit-dialog";
import { useRouter } from "next/navigation";

export function ProjectActionMenu({ project }: { project: Project }) {
    const router = useRouter();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteProject(project.id);
            setIsDeleteOpen(false);
            toast.success("Proyek berhasil dihapus");
            router.refresh();
        } catch (error) {
            console.error("Delete failed", error);
            toast.error("Gagal menghapus proyek");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-slate-700 dark:text-zinc-300 hover:text-black dark:hover:text-[#FACC15] transition-colors rounded-none hover:bg-yellow-400/20"
            >
                <MoreHorizontal className="w-5 h-5" />
            </button>

            {isMenuOpen && (
                <>
                    <div
                        className="fixed inset-0 z-30"
                        onClick={() => setIsMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-[#151B22] border-2 border-black dark:border-white shadow-retro-sm z-40 overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-2 space-y-1">
                            <button
                                onClick={() => {
                                    setIsEditOpen(true);
                                    setIsMenuOpen(false);
                                }}
                                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-slate-700 dark:text-zinc-300 hover:text-black dark:hover:text-[#FACC15] hover:bg-[#FAF6ED] dark:hover:bg-zinc-800 transition-colors"
                            >
                                <Edit className="w-4 h-4 text-amber-500 dark:text-[#FACC15]" />
                                Edit Proyek
                            </button>
                            <button
                                onClick={() => {
                                    setIsDeleteOpen(true);
                                    setIsMenuOpen(false);
                                }}
                                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                                Hapus Proyek
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* Shared Full Project & Dossier Edit Modal */}
            <ProjectEditDialog
                project={project}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
            />

            {/* Delete Confirmation Modal */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="sm:max-w-sm bg-white dark:bg-[#151B22] border-2 border-black dark:border-white rounded-2xl p-8 flex flex-col items-center text-center shadow-retro-md">
                    <div className="w-16 h-16 rounded-none bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-6 text-red-500 border-2 border-red-500">
                        <AlertTriangle className="w-8 h-8" />
                    </div>
                    <DialogHeader>
                        <DialogTitle className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase">Hapus Proyek?</DialogTitle>
                    </DialogHeader>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 mb-6 leading-relaxed font-medium">
                        Tindakan ini permanen. Proyek <span className="text-slate-900 dark:text-white font-bold">&quot;{project.title}&quot;</span> akan dihapus selamanya.
                    </p>
                    <div className="flex w-full gap-4">
                        <Button
                            variant="outline"
                            className="flex-1 h-12 rounded-none border-2 border-black dark:border-white font-bold btn-retro"
                            onClick={() => setIsDeleteOpen(false)}
                            disabled={isDeleting}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            className="flex-1 h-12 rounded-none bg-red-500 hover:bg-red-600 text-white font-black uppercase tracking-widest border-2 border-black shadow-retro-xs btn-retro transition-all"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? "..." : "Hapus"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
