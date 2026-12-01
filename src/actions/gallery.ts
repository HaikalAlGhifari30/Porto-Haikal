"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { uploadFile } from "@/lib/upload";

export interface GalleryItemData {
  id: string;
  title: string;
  titleEn: string | null;
  category: string;
  categoryEn: string | null;
  description: string | null;
  descriptionEn: string | null;
  date: string | null;
  dateEn: string | null;
  location: string | null;
  locationEn: string | null;
  tags: string | null;
  imageUrl: string;
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export async function getGalleryItems(): Promise<GalleryItemData[]> {
  try {
    const items = await prisma.$queryRawUnsafe<GalleryItemData[]>(`
      SELECT 
        "id", "title", "titleEn", "category", "categoryEn",
        "description", "descriptionEn", "date", "dateEn",
        "location", "locationEn", "tags", "imageUrl",
        "order", "isVisible", "createdAt", "updatedAt"
      FROM "Gallery"
      ORDER BY "order" ASC, "createdAt" DESC
    `);
    return items;
  } catch (err) {
    console.error("Error fetching gallery items:", err);
    try {
      const fallback = await prisma.gallery.findMany({
        orderBy: { order: "asc" }
      });
      return fallback as any;
    } catch {
      return [];
    }
  }
}

export async function addGalleryItem(formData: FormData) {
  const title = (formData.get("title") as string)?.trim() || "";
  const titleEn = (formData.get("titleEn") as string)?.trim() || "";
  const category = (formData.get("category") as string)?.trim() || "General";
  const categoryEn = (formData.get("categoryEn") as string)?.trim() || "";
  const description = (formData.get("description") as string)?.trim() || "";
  const descriptionEn = (formData.get("descriptionEn") as string)?.trim() || "";
  const date = (formData.get("date") as string)?.trim() || "";
  const dateEn = (formData.get("dateEn") as string)?.trim() || "";
  const location = (formData.get("location") as string)?.trim() || "";
  const locationEn = (formData.get("locationEn") as string)?.trim() || "";
  const tags = (formData.get("tags") as string)?.trim() || "";
  const imageFile = formData.get("image") as File;
  const externalImageUrl = (formData.get("imageUrl") as string)?.trim() || "";

  let imageUrl = externalImageUrl;
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadFile(imageFile, "gallery");
  }

  if (!title || !imageUrl) {
    throw new Error("Judul dan gambar wajib diisi");
  }

  const countRes = await prisma.$queryRawUnsafe<any[]>(`SELECT COUNT(*)::int as count FROM "Gallery"`);
  const count = countRes[0]?.count || 0;
  const id = `cm${Date.now().toString(36)}${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date();

  await prisma.$executeRawUnsafe(`
    INSERT INTO "Gallery" (
      "id", "title", "titleEn", "category", "categoryEn",
      "description", "descriptionEn", "date", "dateEn",
      "location", "locationEn", "tags", "imageUrl",
      "order", "isVisible", "createdAt", "updatedAt"
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
    )
  `, id, title, titleEn || null, category, categoryEn || null,
     description || null, descriptionEn || null, date || null, dateEn || null,
     location || null, locationEn || null, tags || null, imageUrl,
     count, true, now, now
  );

  revalidatePath("/");
  revalidatePath("/cms/gallery");
  return { id, title, imageUrl };
}

export async function updateGalleryItem(id: string, formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const titleEn = (formData.get("titleEn") as string)?.trim();
  const category = (formData.get("category") as string)?.trim();
  const categoryEn = (formData.get("categoryEn") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const descriptionEn = (formData.get("descriptionEn") as string)?.trim();
  const date = (formData.get("date") as string)?.trim();
  const dateEn = (formData.get("dateEn") as string)?.trim();
  const location = (formData.get("location") as string)?.trim();
  const locationEn = (formData.get("locationEn") as string)?.trim();
  const tags = (formData.get("tags") as string)?.trim();
  const imageFile = formData.get("image") as File;
  const externalImageUrl = (formData.get("imageUrl") as string)?.trim();
  const isVisibleStr = formData.get("isVisible");

  const existing = await prisma.$queryRawUnsafe<any[]>(`SELECT * FROM "Gallery" WHERE "id" = $1 LIMIT 1`, id);
  if (!existing || existing.length === 0) throw new Error("Item tidak ditemukan");

  let imageUrl = existing[0].imageUrl;
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadFile(imageFile, "gallery");
  } else if (externalImageUrl) {
    imageUrl = externalImageUrl;
  }

  const now = new Date();
  const isVisible = isVisibleStr !== null && isVisibleStr !== undefined
    ? isVisibleStr === "true"
    : existing[0].isVisible;

  await prisma.$executeRawUnsafe(`
    UPDATE "Gallery" SET
      "title" = COALESCE($2, "title"),
      "titleEn" = $3,
      "category" = COALESCE($4, "category"),
      "categoryEn" = $5,
      "description" = $6,
      "descriptionEn" = $7,
      "date" = $8,
      "dateEn" = $9,
      "location" = $10,
      "locationEn" = $11,
      "tags" = $12,
      "imageUrl" = $13,
      "isVisible" = $14,
      "updatedAt" = $15
    WHERE "id" = $1
  `, id, title || existing[0].title, titleEn || null, category || existing[0].category, categoryEn || null,
     description !== undefined ? description : existing[0].description,
     descriptionEn !== undefined ? descriptionEn : existing[0].descriptionEn,
     date !== undefined ? date : existing[0].date,
     dateEn !== undefined ? dateEn : existing[0].dateEn,
     location !== undefined ? location : existing[0].location,
     locationEn !== undefined ? locationEn : existing[0].locationEn,
     tags !== undefined ? tags : existing[0].tags,
     imageUrl, isVisible, now
  );

  revalidatePath("/");
  revalidatePath("/cms/gallery");
  return { id, title: title || existing[0].title };
}

export async function deleteGalleryItem(id: string) {
  await prisma.$executeRawUnsafe(`DELETE FROM "Gallery" WHERE "id" = $1`, id);

  const remaining = await prisma.$queryRawUnsafe<any[]>(`SELECT "id" FROM "Gallery" ORDER BY "order" ASC`);
  for (let i = 0; i < remaining.length; i++) {
    await prisma.$executeRawUnsafe(`UPDATE "Gallery" SET "order" = $2 WHERE "id" = $1`, remaining[i].id, i);
  }

  revalidatePath("/");
  revalidatePath("/cms/gallery");
}

export async function reorderGalleryItems(ids: string[]) {
  for (let i = 0; i < ids.length; i++) {
    await prisma.$executeRawUnsafe(`UPDATE "Gallery" SET "order" = $2 WHERE "id" = $1`, ids[i], i);
  }

  revalidatePath("/");
  revalidatePath("/cms/gallery");
}
