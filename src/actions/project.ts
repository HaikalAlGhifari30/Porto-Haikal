"use server";

import { prisma } from "@/lib/db";
import ogs from "open-graph-scraper";
import { revalidatePath } from "next/cache";
import { parseProjectImages, serializeProjectImages } from "@/lib/project-images";
import { uploadDataUri } from "@/lib/upload";

export interface ProjectPayload {
    title?: string;
    titleEn?: string | null;
    slug?: string;
    category?: string | null;
    categoryEn?: string | null;
    description?: string | null;
    descriptionEn?: string | null;
    problem?: string | null;
    problemEn?: string | null;
    solution?: string | null;
    solutionEn?: string | null;
    role?: string | null;
    roleEn?: string | null;
    imageUrl?: string | null;
    url?: string | null;
    githubUrl?: string | null;
    techStack?: string | null;
    features?: string | null;
    isVisible?: boolean;
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function nullableString(value: FormDataEntryValue | string | null | undefined): string | null {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}

async function normalizeImageUrl(raw?: string | null): Promise<string | null> {
    const images = parseProjectImages(raw);
    if (images.length === 0) return null;
    const uploaded = await Promise.all(images.map((img) => uploadDataUri(img, "projects")));
    return serializeProjectImages(uploaded);
}

async function generateUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
    const cleanBase = slugify(baseSlug) || `project-${Date.now()}`;
    let candidate = cleanBase;
    let counter = 2;

    while (true) {
        const existing = await prisma.project.findUnique({
            where: { slug: candidate },
            select: { id: true },
        });
        if (!existing || existing.id === excludeId) {
            return candidate;
        }
        candidate = `${cleanBase}-${counter}`;
        counter += 1;
    }
}

export async function fetchOgData(url: string) {
    try {
        const { result } = await ogs({ url });
        return {
            title: result.ogTitle || result.twitterTitle || "",
            description: result.ogDescription || result.twitterDescription || "",
            imageUrl: result.ogImage?.[0]?.url || result.twitterImage?.[0]?.url || "",
        };
    } catch (e) {
        console.error("Failed to fetch OG data", e);
        return { title: "", description: "", imageUrl: "" };
    }
}

export async function getProjects() {
    return await prisma.project.findMany({
        orderBy: { order: "asc" }
    });
}

export async function getProjectBySlug(slug: string) {
    return await prisma.project.findUnique({
        where: { slug }
    });
}

export async function createProject(formData: FormData) {
    const url = (formData.get("url") as string | null)?.trim() || "";
    let title = (formData.get("title") as string | null)?.trim() || "";
    const customSlug = (formData.get("slug") as string | null)?.trim() || "";
    let description = nullableString(formData.get("description"));
    let imageUrl = nullableString(formData.get("imageUrl"));

    if (url && (!title || !description || !imageUrl)) {
        const ogData = await fetchOgData(url);
        if (!title && ogData.title) title = ogData.title;
        if (!description && ogData.description) description = ogData.description;
        if (!imageUrl && ogData.imageUrl) imageUrl = ogData.imageUrl;
    }

    const finalTitle = title || "Untitled Project";
    const slug = await generateUniqueSlug(customSlug || finalTitle);
    const normalizedImageUrl = await normalizeImageUrl(imageUrl);

    const maxOrder = await prisma.project.aggregate({
        _max: { order: true }
    });

    const isVisibleRaw = formData.get("isVisible");
    const isVisible = isVisibleRaw === null ? true : isVisibleRaw === "true" || isVisibleRaw === "on";

    const project = await prisma.project.create({
        data: {
            title: finalTitle,
            titleEn: nullableString(formData.get("titleEn")),
            slug,
            category: nullableString(formData.get("category")),
            categoryEn: nullableString(formData.get("categoryEn")),
            description,
            descriptionEn: nullableString(formData.get("descriptionEn")),
            problem: nullableString(formData.get("problem")),
            problemEn: nullableString(formData.get("problemEn")),
            solution: nullableString(formData.get("solution")),
            solutionEn: nullableString(formData.get("solutionEn")),
            role: nullableString(formData.get("role")),
            roleEn: nullableString(formData.get("roleEn")),
            url: url || null,
            githubUrl: nullableString(formData.get("githubUrl")),
            techStack: nullableString(formData.get("techStack")),
            features: nullableString(formData.get("features")),
            imageUrl: normalizedImageUrl,
            isVisible,
            order: (maxOrder._max.order ?? -1) + 1,
        }
    });

    revalidatePath("/cms");
    revalidatePath("/cms/projects");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${project.slug}`);

    return project;
}

export async function updateProject(id: string, data: ProjectPayload) {
    const existing = await prisma.project.findUnique({
        where: { id },
        select: { slug: true },
    });

    const updateData: Record<string, unknown> = {};

    if (data.title !== undefined) updateData.title = data.title.trim() || "Untitled Project";
    if (data.titleEn !== undefined) updateData.titleEn = nullableString(data.titleEn);
    if (data.slug !== undefined && data.slug.trim()) {
        updateData.slug = await generateUniqueSlug(data.slug, id);
    }
    if (data.category !== undefined) updateData.category = nullableString(data.category);
    if (data.categoryEn !== undefined) updateData.categoryEn = nullableString(data.categoryEn);
    if (data.description !== undefined) updateData.description = nullableString(data.description);
    if (data.descriptionEn !== undefined) updateData.descriptionEn = nullableString(data.descriptionEn);
    if (data.problem !== undefined) updateData.problem = nullableString(data.problem);
    if (data.problemEn !== undefined) updateData.problemEn = nullableString(data.problemEn);
    if (data.solution !== undefined) updateData.solution = nullableString(data.solution);
    if (data.solutionEn !== undefined) updateData.solutionEn = nullableString(data.solutionEn);
    if (data.role !== undefined) updateData.role = nullableString(data.role);
    if (data.roleEn !== undefined) updateData.roleEn = nullableString(data.roleEn);
    if (data.url !== undefined) updateData.url = nullableString(data.url);
    if (data.githubUrl !== undefined) updateData.githubUrl = nullableString(data.githubUrl);
    if (data.techStack !== undefined) updateData.techStack = nullableString(data.techStack);
    if (data.features !== undefined) updateData.features = nullableString(data.features);
    if (data.isVisible !== undefined) updateData.isVisible = Boolean(data.isVisible);
    if (data.imageUrl !== undefined) {
        updateData.imageUrl = await normalizeImageUrl(data.imageUrl);
    }

    const updated = await prisma.project.update({
        where: { id },
        data: updateData,
    });

    revalidatePath("/cms");
    revalidatePath("/cms/projects");
    revalidatePath("/");
    revalidatePath("/projects");
    if (existing?.slug) {
        revalidatePath(`/projects/${existing.slug}`);
    }
    revalidatePath(`/projects/${updated.slug}`);

    return updated;
}

export async function deleteProject(id: string) {
    const deleted = await prisma.project.delete({ where: { id } });
    revalidatePath("/cms");
    revalidatePath("/cms/projects");
    revalidatePath("/");
    revalidatePath("/projects");
    if (deleted.slug) {
        revalidatePath(`/projects/${deleted.slug}`);
    }
}

export async function reorderProjects(ids: string[]) {
    const transactions = ids.map((id, index) =>
        prisma.project.update({
            where: { id },
            data: { order: index }
        })
    );

    await prisma.$transaction(transactions);

    revalidatePath("/cms");
    revalidatePath("/cms/projects");
    revalidatePath("/");
    revalidatePath("/projects");
}
