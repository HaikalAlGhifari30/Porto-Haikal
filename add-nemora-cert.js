const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Updating all certificates and inserting NEMORA Security Awareness certificate in order (newest to oldest)...");

  // 1. NEMORA Security Awareness Program (Oct 15, 2026) -> Order 1 (NEWEST)
  const nemoraData = {
    title: "Security Awareness Training & Competency Evaluation",
    titleEn: "Security Awareness Training & Competency Evaluation",
    issuer: "Nemora Academy Training — Security Awareness Platform",
    issuerEn: "Nemora Academy Training — Security Awareness Platform",
    period: "15 Okt 2026",
    periodEn: "15 Oct 2026",
    description: "Sertifikat pencapaian resmi kelulusan Security Awareness Training & Competency Evaluation program (Certificate ID: NA-2026-F2C18929). Meraih predikat Passed - Excellent dengan Grade A+ dan skor keseluruhan 98%. Menguasai materi identifikasi ancaman digital & cyber hygiene: Malware & Ransomware (100%), Jaringan & Wi-Fi (100%), Password (100%), Multi-Factor Authentication/MFA (100%), Data Privacy (98%), dan Phishing (96%).",
    descriptionEn: "Official Certificate of Achievement for completing the comprehensive Security Awareness Training & Competency Evaluation program (Certificate ID: NA-2026-F2C18929). Achieved Passed - Excellent with Grade A+ and 98% overall score. Mastered digital threat identification & cyber hygiene: Malware & Ransomware (100%), Network & Wi-Fi (100%), Password (100%), Multi-Factor Authentication/MFA (100%), Data Privacy (98%), and Phishing (96%).",
    badge: "Verified Completion · Grade A+ (98%)",
    badgeEn: "Verified Completion · Grade A+ (98%)",
    credentialUrl: "https://portal.nemosecurity.com/verify/ChOQVkHtyyWpqir4ybgndQ",
    imageUrl: "/uploads/certificates/nemora-security-awareness.png",
    secondaryImageUrl: null,
    order: 1,
  };

  const existingNemora = await prisma.certificate.findFirst({
    where: {
      OR: [
        { title: { contains: "Security Awareness" } },
        { issuer: { contains: "Nemora" } },
      ],
    },
  });

  if (existingNemora) {
    await prisma.certificate.update({
      where: { id: existingNemora.id },
      data: nemoraData,
    });
    console.log("Updated existing NEMORA certificate.");
  } else {
    await prisma.certificate.create({
      data: nemoraData,
    });
    console.log("Created NEMORA certificate.");
  }

  // 2. BNSP - Junior Web Developer (Mar 20, 2025) -> Order 2
  const existingBnsp = await prisma.certificate.findFirst({
    where: {
      OR: [
        { title: { contains: "Junior Web" } },
        { issuer: { contains: "BNSP" } },
      ],
    },
  });
  if (existingBnsp) {
    await prisma.certificate.update({
      where: { id: existingBnsp.id },
      data: {
        order: 2,
        period: "20 Mar 2025 — 2028",
        periodEn: "20 Mar 2025 — 2028",
      },
    });
    console.log("Updated BNSP order to 2.");
  }

  // 3. UNIKOM - English Proficiency Test (Nov 9, 2024) -> Order 3
  const existingUnikom = await prisma.certificate.findFirst({
    where: {
      OR: [
        { title: { contains: "English Proficiency" } },
        { issuer: { contains: "Language Center" } },
      ],
    },
  });
  if (existingUnikom) {
    await prisma.certificate.update({
      where: { id: existingUnikom.id },
      data: {
        order: 3,
        period: "9 Nov 2024 — Nov 2026",
        periodEn: "9 Nov 2024 — Nov 2026",
      },
    });
    console.log("Updated UNIKOM order to 3.");
  }

  // 4. MSIB Batch 4 Android Development (Feb - Jun 2023) -> Order 4
  const existingMsib = await prisma.certificate.findFirst({
    where: {
      OR: [
        { title: { contains: "MSIB" } },
        { issuer: { contains: "Infinite Learning" } },
      ],
    },
  });
  if (existingMsib) {
    await prisma.certificate.update({
      where: { id: existingMsib.id },
      data: {
        order: 4,
        period: "16 Feb — 30 Jun 2023",
        periodEn: "16 Feb — 30 Jun 2023",
      },
    });
    console.log("Updated MSIB order to 4.");
  }

  // 5. Cisco CCNAv7 (Feb 15, 2023) -> Order 5
  const existingCisco = await prisma.certificate.findFirst({
    where: {
      OR: [
        { title: { contains: "CCNA" } },
        { issuer: { contains: "Cisco" } },
      ],
    },
  });
  if (existingCisco) {
    await prisma.certificate.update({
      where: { id: existingCisco.id },
      data: {
        order: 5,
        period: "15 Feb 2023",
        periodEn: "15 Feb 2023",
      },
    });
    console.log("Updated Cisco order to 5.");
  }

  const allCerts = await prisma.certificate.findMany({ orderBy: { order: "asc" } });
  console.log("\n--- ALL CERTIFICATES IN ORDER (NEWEST TO OLDEST) ---");
  allCerts.forEach((c) => {
    console.log(`Order ${c.order}: [${c.period}] ${c.title} — ${c.issuer}`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
