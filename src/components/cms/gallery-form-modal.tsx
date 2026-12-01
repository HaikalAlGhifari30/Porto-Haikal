"use client";

import { useEffect, useState, useRef } from "react";
import { addGalleryItem, updateGalleryItem } from "@/actions/gallery";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Loader2, Sparkles, MapPin, Calendar, Tag, BookOpen, Globe } from "lucide-react";
import { toast } from "sonner";

interface GalleryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    item?: any;
}

const COMMON_CATEGORIES = [
    { id: "Kerja & QA", en: "Work & QA" },
    { id: "Pengujian & Evaluasi", en: "QA & Evaluation" },
    { id: "Organisasi & Kolaborasi", en: "Teamwork & Strategy" },
    { id: "Event & Kegiatan", en: "Events & Seminars" },
    { id: "Akademik & Kampus", en: "Academic & Campus" },
];

export function GalleryFormModal({ isOpen, onClose, item }: GalleryFormModalProps) {
    const isEdit = !!item;
    const [isLoading, setIsLoading] = useState(false);
    
    // Form States
    const [title, setTitle] = useState(item?.title || "");
    const [titleEn, setTitleEn] = useState(item?.titleEn || "");
    const [category, setCategory] = useState(item?.category || "Kerja & QA");
    const [categoryEn, setCategoryEn] = useState(item?.categoryEn || "Work & QA");
    const [date, setDate] = useState(item?.date || "");
    const [dateEn, setDateEn] = useState(item?.dateEn || "");
    const [location, setLocation] = useState(item?.location || "");
    const [locationEn, setLocationEn] = useState(item?.locationEn || "");
    const [tags, setTags] = useState(item?.tags || "");
    const [description, setDescription] = useState(item?.description || "");
    const [descriptionEn, setDescriptionEn] = useState(item?.descriptionEn || "");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState(item?.imageUrl || "");
    const [imagePreview, setImagePreview] = useState<string | null>(item?.imageUrl || null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setTitle(item?.title || "");
            setTitleEn(item?.titleEn || "");
            setCategory(item?.category || "Kerja & QA");
            setCategoryEn(item?.categoryEn || "Work & QA");
            setDate(item?.date || "");
            setDateEn(item?.dateEn || "");
            setLocation(item?.location || "");
            setLocationEn(item?.locationEn || "");
            setTags(item?.tags || "");
            setDescription(item?.description || "");
            setDescriptionEn(item?.descriptionEn || "");
            setImageFile(null);
            setImageUrl(item?.imageUrl || "");
            setImagePreview(item?.imageUrl || null);
        }
    }, [isOpen, item]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const url = URL.createObjectURL(file);
            setImagePreview(url);
        }
    };

    const handleSelectCategory = (cat: { id: string; en: string }) => {
        setCategory(cat.id);
        setCategoryEn(cat.en);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!title.trim()) {
            return toast.error("Judul foto/kegiatan wajib diisi");
        }
        if (!category.trim()) {
            return toast.error("Kategori wajib diisi");
        }
        if (!isEdit && !imageFile && !imageUrl.trim()) {
            return toast.error("File gambar atau URL foto wajib diisi");
        }

        setIsLoading(true);

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("titleEn", titleEn);
            formData.append("category", category);
            formData.append("categoryEn", categoryEn);
            formData.append("date", date);
            formData.append("dateEn", dateEn);
            formData.append("location", location);
            formData.append("locationEn", locationEn);
            formData.append("tags", tags);
            formData.append("description", description);
            formData.append("descriptionEn", descriptionEn);
            
            if (imageFile) {
                formData.append("image", imageFile);
            } else if (imageUrl) {
                formData.append("imageUrl", imageUrl);
            }

            if (isEdit) {
                await updateGalleryItem(item.id, formData);
                toast.success("Foto & data kegiatan berhasil diperbarui!");
            } else {
                await addGalleryItem(formData);
                toast.success("Foto & data kegiatan baru berhasil ditambahkan!");
            }

            onClose();
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Terjadi kesalahan saat menyimpan data");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[650px] max-h-[90vh] p-0 flex flex-col overflow-hidden bg-[#FAF6ED] dark:bg-[#151B22] border-2 border-black dark:border-white rounded-none shadow-retro-md">
                <DialogHeader className="p-4 sm:p-5 border-b-2 border-black dark:border-white bg-[#FACC15] text-black shrink-0">
                    <DialogTitle className="text-lg sm:text-xl font-black uppercase text-black flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        <span>{isEdit ? "Edit Dokumentasi & Cerita Galeri" : "Tambah Dokumentasi Galeri Baru"}</span>
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">
                    {/* Image Upload Area */}
                    <div className="space-y-2">
                        <Label className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs">
                            Foto Kegiatan / Screenshot <span className="text-red-500">*</span>
                        </Label>
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className={`relative aspect-[16/9] w-full rounded-none border-2 border-dashed overflow-hidden cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-3 ${
                                imagePreview 
                                ? 'border-black dark:border-white' 
                                : 'border-black dark:border-white bg-white dark:bg-[#0E1217] hover:bg-[#FACC15]/10'
                            }`}
                        >
                            {imagePreview ? (
                                <>
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <p className="text-black font-black flex items-center gap-2 bg-[#FACC15] border-2 border-black px-4 py-2 rounded-none text-xs uppercase shadow-retro-xs">
                                            <ImagePlus className="w-4 h-4" /> Ganti Gambar
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-none bg-[#FACC15] border-2 border-black flex items-center justify-center text-black shadow-retro-xs">
                                        <ImagePlus className="w-6 h-6" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-black uppercase text-slate-800 dark:text-slate-200">Klik untuk upload foto</p>
                                        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 font-bold">PNG, JPG, JPEG atau WEBP (Maks 5MB)</p>
                                    </div>
                                </>
                            )}
                            <input 
                                ref={fileInputRef}
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={handleImageChange}
                            />
                        </div>

                        {/* Optional URL input fallback */}
                        <div className="pt-1">
                            <Input
                                value={imageUrl}
                                onChange={(e) => {
                                    setImageUrl(e.target.value);
                                    if (!imageFile && e.target.value) setImagePreview(e.target.value);
                                }}
                                placeholder="Atau tempel URL gambar langsung (misal: /uploads/gallery/... atau https://...)"
                                className="h-9 text-xs bg-white dark:bg-[#0E1217] border border-black dark:border-white rounded-none"
                            />
                        </div>
                    </div>

                    {/* Titles (ID & EN) */}
                    <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
                        <div className="space-y-1.5">
                            <Label htmlFor="title" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1.5">
                                <span>Judul Kegiatan / Foto (ID)</span>
                                <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Contoh: Sesi Pengujian UAT DJK Bersama Klien LIT NON-TR"
                                className="h-10 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-sm focus-visible:ring-0 focus-visible:border-[#FACC15]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="titleEn" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1.5">
                                <Globe className="w-3.5 h-3.5 text-blue-500" />
                                <span>Judul Bahasa Inggris (EN)</span>
                            </Label>
                            <Input
                                id="titleEn"
                                value={titleEn}
                                onChange={(e) => setTitleEn(e.target.value)}
                                placeholder="Contoh: DJK UAT Testing Session for LIT NON-TR System"
                                className="h-10 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-sm focus-visible:ring-0 focus-visible:border-[#FACC15]"
                            />
                        </div>
                    </div>

                    {/* Category Selection */}
                    <div className="space-y-2 pt-2 border-t border-black/10 dark:border-white/10">
                        <Label className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs">
                            Pilih Kategori Cepat:
                        </Label>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {COMMON_CATEGORIES.map((c) => (
                                <button
                                    type="button"
                                    key={c.id}
                                    onClick={() => handleSelectCategory(c)}
                                    className={`px-2.5 py-1 text-[11px] font-sans font-black uppercase tracking-wider border border-black dark:border-white cursor-pointer transition-all ${
                                        category === c.id 
                                            ? "bg-[#FACC15] text-black shadow-retro-xs" 
                                            : "bg-white dark:bg-[#0E1217] text-zinc-700 dark:text-zinc-300 hover:bg-yellow-50"
                                    }`}
                                >
                                    {c.id}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="category" className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase">Kategori (ID)</Label>
                                <Input
                                    id="category"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    placeholder="Contoh: Kerja & QA"
                                    className="h-9 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-xs"
                                />
                            </div>
                            <div>
                                <Label htmlFor="categoryEn" className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase">Category (EN)</Label>
                                <Input
                                    id="categoryEn"
                                    value={categoryEn}
                                    onChange={(e) => setCategoryEn(e.target.value)}
                                    placeholder="Contoh: Work & QA"
                                    className="h-9 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Date & Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-black/10 dark:border-white/10">
                        <div className="space-y-1">
                            <Label htmlFor="date" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-yellow-500" />
                                <span>Tanggal / Waktu</span>
                            </Label>
                            <Input
                                id="date"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    if (!dateEn) setDateEn(e.target.value);
                                }}
                                placeholder="Contoh: Sep 2024 atau 15 Okt 2026"
                                className="h-10 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="location" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                                <span>Lokasi / Tempat</span>
                            </Label>
                            <Input
                                id="location"
                                value={location}
                                onChange={(e) => {
                                    setLocation(e.target.value);
                                    if (!locationEn) setLocationEn(e.target.value);
                                }}
                                placeholder="Contoh: Telkom Witel Tasikmalaya / Bandung"
                                className="h-10 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-xs"
                            />
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                        <Label htmlFor="tags" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5 text-yellow-600" />
                            <span>Tagar / Topik (Pisahkan dengan koma)</span>
                        </Label>
                        <Input
                            id="tags"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder="Contoh: UAT, Manual Testing, Client Meeting, Telkom"
                            className="h-10 bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-bold text-xs"
                        />
                    </div>

                    {/* Rich Descriptions (ID & EN) — Bukan Hanya Fotonya Doang! */}
                    <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
                        <div className="space-y-1.5">
                            <Label htmlFor="description" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1.5">
                                <BookOpen className="w-3.5 h-3.5 text-yellow-500" />
                                <span>Catatan / Cerita Lengkap Kegiatan (ID)</span>
                            </Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                placeholder="Tuliskan cerita lengkap mengenai kegiatan ini: apa yang dilakukan, tujuan, pencapaian, dan konteks kegiatan..."
                                className="bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-medium text-xs leading-relaxed"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="descriptionEn" className="text-slate-900 dark:text-slate-100 font-black uppercase text-xs flex items-center gap-1.5">
                                <Globe className="w-3.5 h-3.5 text-blue-500" />
                                <span>Detailed Activity Story (EN)</span>
                            </Label>
                            <Textarea
                                id="descriptionEn"
                                value={descriptionEn}
                                onChange={(e) => setDescriptionEn(e.target.value)}
                                rows={3}
                                placeholder="Describe the full story and context of this event or QA testing activity in English..."
                                className="bg-white dark:bg-[#0E1217] border-2 border-black dark:border-white rounded-none font-medium text-xs leading-relaxed"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t-2 border-black dark:border-white sticky bottom-0 bg-[#FAF6ED] dark:bg-[#151B22] py-2 z-10">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 h-11 border-2 border-black dark:border-white rounded-none font-black uppercase hover:bg-slate-200 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 h-11 bg-[#FACC15] hover:bg-yellow-300 text-black border-2 border-black dark:border-white rounded-none font-black uppercase shadow-retro-xs btn-retro cursor-pointer"
                        >
                            {isLoading ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Menyimpan Data...</>
                            ) : (
                                "Simpan Dokumentasi"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
