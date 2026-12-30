import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSettings } from "@/actions/settings";
import { revalidatePath } from "next/cache";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { radioNormalUrl, radioNoirUrl, radioSameTrack } = body;

    const settings = await getSettings();

    const updated = await prisma.settings.update({
      where: { id: settings.id },
      data: {
        radioNormalUrl:
          radioNormalUrl !== undefined
            ? radioNormalUrl?.trim() || null
            : settings.radioNormalUrl,
        radioNoirUrl:
          radioNoirUrl !== undefined
            ? radioNoirUrl?.trim() || null
            : settings.radioNoirUrl,
        radioSameTrack:
          typeof radioSameTrack === "boolean"
            ? radioSameTrack
            : settings.radioSameTrack,
      },
    });

    revalidatePath("/");
    revalidatePath("/cms/settings");

    return NextResponse.json({
      success: true,
      settings: {
        radioNormalUrl: updated.radioNormalUrl,
        radioNoirUrl: updated.radioNoirUrl,
        radioSameTrack: updated.radioSameTrack,
      },
    });
  } catch (error: any) {
    console.error("Failed to save radio settings:", error);
    return NextResponse.json(
      { error: error.message || "Gagal menyimpan pengaturan musik radio" },
      { status: 500 }
    );
  }
}
