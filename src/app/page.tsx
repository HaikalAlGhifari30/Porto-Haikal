import { getSettings } from "@/actions/settings";
import { getProjects } from "@/actions/project";
import { getCertificates } from "@/actions/certificate";
import { getGalleryItems } from "@/actions/gallery";
import { prisma } from "@/lib/db";
import { PortfolioSceneContainer } from "@/components/portfolio-scene-container";
import { ModernPortfolioContainer } from "@/components/modern-portfolio-container";

export const dynamic = "force-dynamic";
// Revalidate certificates order (newest to oldest): 1. Nemora Security Awareness (2026), 2. BNSP JWD (2025), 3. UNIKOM English Test (2024), 4. MSIB Batch 4 (2023), 5. Cisco CCNAv7 (2023)
export const revalidate = 0;

interface HomeProps {
    searchParams?: Promise<{ ui?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
    const resolvedSearchParams = searchParams ? await searchParams : {};
    const [settings, projects, skills, experiences, educations, organizations, certificates, galleryItems] = await Promise.all([
        getSettings(),
        getProjects(),
        prisma.skill.findMany({ orderBy: { order: "asc" } }),
        prisma.experience.findMany({ orderBy: { order: "asc" } }),
        prisma.education.findMany({ orderBy: { order: "asc" } }),
        prisma.organization.findMany({ orderBy: { order: "asc" } }),
        getCertificates(),
        getGalleryItems(),
    ]);

    const visibleProjects = projects.filter(p => p.isVisible);
    const visibleGallery = galleryItems.filter(g => g.isVisible);

    const queryUi = resolvedSearchParams?.ui;
    const activeUi =
        queryUi === "retro" || queryUi === "modern"
            ? queryUi
            : (settings as any)?.uiPreset === "modern"
            ? "modern"
            : "retro";

    if (activeUi === "modern") {
        return (
            <ModernPortfolioContainer
                settings={settings}
                projects={visibleProjects as any}
                skills={skills as any}
                experiences={experiences as any}
                educations={educations as any}
                organizations={organizations as any}
                certificates={certificates as any}
                galleryItems={visibleGallery as any}
            />
        );
    }

    return (
        <PortfolioSceneContainer
            settings={settings}
            projects={visibleProjects as any}
            skills={skills as any}
            experiences={experiences as any}
            educations={educations as any}
            organizations={organizations as any}
            certificates={certificates as any}
            galleryItems={visibleGallery as any}
        />
    );
}