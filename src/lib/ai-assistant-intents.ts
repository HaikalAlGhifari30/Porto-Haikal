export interface AIResponse {
  text: string;
  showContactButtons?: boolean;
  intent: string;
}

export const SUGGESTED_QUESTIONS_ID = [
  "Apakah Haikal terbuka untuk peluang kerja baru?",
  "Apa saja peran & pekerjaan Haikal saat ini?",
  "Ceritakan riwayat pendidikan & skripsi Haikal",
  "Apa saja keahlian QA & tools Haikal?",
  "Proyek apa yang pernah dikerjakan?",
  "Bagaimana pengalaman kepemimpinan & organisasi?",
  "Bagaimana cara menghubungi Haikal?",
];

export const SUGGESTED_QUESTIONS_EN = [
  "Is Haikal open to new job opportunities?",
  "What is Haikal's current role & experience?",
  "Tell me about Haikal's education & thesis",
  "What are his QA skills & technical tools?",
  "What projects has he worked on?",
  "What is his leadership & organization experience?",
  "How can I contact Haikal?",
];

// Mapping for suggested questions & primary responses
export const SUGGESTED_INTENT_MAP: Array<{ intent: string; responseEn: string; responseId: string; showContactButtons?: boolean }> = [
  // 0: Job Opportunity / Career Availability
  {
    intent: "opportunity",
    responseId: "Saat ini Haikal sedang aktif bekerja di **COMO 1907 (Global Media Visual)** sebagai **QA Manual Tester EFM**. Kendati demikian, Haikal **sangat terbuka dan berpeluang untuk mendapatkan kesempatan karir yang lebih baik** (*open to better opportunities & career growth*), khususnya untuk posisi:\n\n• **Quality Assurance Specialist / QA Tester**\n• **IT Business Analyst (IT BA)**\n• **System Analyst (SA)**\n\nJika perusahaan atau tim Anda memiliki peluang kerja atau proyek menarik, silakan hubungi Haikal secara langsung melalui tombol kontak di bawah!",
    responseEn: "Haikal is currently actively working at **COMO 1907 (Global Media Visual)** as a **QA Manual Tester EFM**. However, he remains **open to better career opportunities and professional growth**, particularly in roles such as:\n\n• **Quality Assurance Specialist / QA Tester**\n• **IT Business Analyst (IT BA)**\n• **System Analyst (SA)**\n\nIf your organization has an exciting opening or project, feel free to get in touch with Haikal directly using the contact buttons below!",
    showContactButtons: true,
  },
  // 1: Experience
  {
    intent: "experience",
    responseId: "Riwayat pengalaman kerja & magang Haikal Al Ghifari:\n\n1. **COMO 1907 - Global Media Visual** (Apr 2026 - Sekarang) — *QA Manual Tester EFM (Jakarta)*\nMelakukan regression, smoke, dan UAT testing di platform web, mobile, streaming, dan media services. Menguji performa VOD, siaran langsung (live broadcast), validasi alur sistem end-to-end, pelaporan bug bersama developer, serta post-release monitoring.\n\n2. **PT Artristik Studio Bandung** (Feb 2025 - Feb 2026) — *QA Manual Tester*\nPengujian manual web & mobile, regression testing dengan stakeholder, menjadi penghubung (liaison) klien & tim developer, serta memimpin sesi UAT bersama DJK (Kementerian ESDM) untuk sistem LIT NON-TR.\n\n3. **KPU Provinsi Jawa Barat** (Sep 2023 - Okt 2023) — *Staff Intern*\nMembantu rekapitulasi data anggota PPPK di Divisi SDM dan pencatatan keuangan di Divisi Keuangan.\n\n4. **Danacita** (Jun 2022 - Sep 2023) — *Campus Ambassador UNIKOM*\n\n5. **By.U X Menjadi Manusia** (Mar 2025) — *Volunteer*",
    responseEn: "Haikal's professional work and internship history:\n\n1. **COMO 1907 - Global Media Visual** (Apr 2026 - Present) — *QA Manual Tester EFM (Jakarta)*\nExecutes regression, smoke, and UAT testing across web, mobile, streaming, and media services. Evaluates VOD & live broadcast performance, user flows, bug tracking, and post-release monitoring.\n\n2. **PT Artristik Studio Bandung** (Feb 2025 - Feb 2026) — *QA Manual Tester*\nPerformed manual testing for mobile & web apps, liaised with clients on requirement changes, and conducted UAT sessions with DJK for the LIT NON-TR system.\n\n3. **KPU West Java** (Sep 2023 - Oct 2023) — *Staff Intern*\nAssisted HR with PPPK registration recapitulation and managed financial recording.\n\n4. **Danacita** (Jun 2022 - Sep 2023) — *Campus Ambassador UNIKOM*\n\n5. **By.U X Menjadi Manusia** (Mar 2025) — *Event Volunteer*",
  },
  // 2: Education & Thesis
  {
    intent: "education",
    responseId: "Riwayat pendidikan Haikal Al Ghifari:\n\n• **Universitas Komputer Indonesia (UNIKOM)** — Bandung, Indonesia (Sep 2020 - Feb 2025)\n• **Gelar:** Sarjana Teknik Informatika (**S.Kom**) — Lulus dengan **IPK 3.46**\n• **Judul Skripsi / Tugas Akhir:**\n*\"Sistem Penentuan Kuantitas Pembelian Produk pada Arbie Snack Menggunakan Metode Single Exponential Smoothing\"*\n• **Fokus & Minat:** Quality Assurance, IT Business Analyst, System Analyst, dan UI/UX.\n\nMemiliki pemahaman mendalam tentang System Modeling (DFD, ERD, Flowchart, BPMN) serta metodologi pengujian perangkat lunak terstruktur.",
    responseEn: "Haikal's educational background:\n\n• **Universitas Komputer Indonesia (UNIKOM)** — Bandung, Indonesia (Sep 2020 - Feb 2025)\n• **Degree:** Bachelor of Informatics Engineering (**S.Kom**) — Graduated with **GPA 3.46**\n• **Undergraduate Thesis:**\n*\"Product Purchase Quantity Determination System at Arbie Snack Using the Single Exponential Smoothing Method\"*\n• **Core Interests:** Quality Assurance, IT Business Analysis, System Analysis, and UI/UX.\n\nEquipped with a solid foundation in system modeling (DFD, ERD, Flowcharts, BPMN) and structured QA methodologies.",
  },
  // 3: Skills & Tools
  {
    intent: "skills",
    responseId: "Keahlian utama & tools yang dikuasai Haikal:\n\n• **Quality Assurance & Testing:**\nManual Testing (Web & Mobile Apps, Media Streaming & VOD), Regression Testing, Smoke Testing, UAT (User Acceptance Testing), Form Validation, Test Case Creation, EFM, Bug Reporting & Tracking.\n• **Analisis Sistem & Bisnis (IT BA / SA):**\nBusiness Requirement Analysis, DFD (Data Flow Diagram), ERD, BPMN, Flowcharting, UAT Sessions dengan stakeholders.\n• **Tools:**\nJira, Trello, Figma, Draw.io, Google Sheets, Microsoft Office.\n• **Soft Skills:**\nLeadership (Mantan Ketua Himpunan HMIF UNIKOM), Problem Solving, Adaptif, Komunikatif, dan Critical Thinking.",
    responseEn: "Haikal's core technical skills and tools:\n\n• **Quality Assurance & Testing:**\nManual Testing (Web, Mobile, Streaming & VOD), Regression Testing, Smoke Testing, UAT Execution, Form Validation, Test Case Creation, EFM, Bug Tracking.\n• **System & Business Analysis (BA/SA):**\nBusiness Requirement Gathering, System Modeling using DFD, ERD, BPMN, and Flowcharts.\n• **Tools:**\nJira, Trello, Figma, Draw.io, Google Sheets, Microsoft Office.\n• **Soft Skills:**\nAdaptive Leadership (Former HMIF UNIKOM Chairperson), Problem Solving, Critical Thinking, and Cross-functional Communication.",
  },
  // 4: Projects
  {
    intent: "projects",
    responseId: "Beberapa proyek digital dan pengujian penting yang ditangani Haikal:\n\n1. **Baroedak COMO** — Fan Identity & Community Web Portal untuk suporter Como 1907.\n2. **FinTrack** — Personal Finance Management (Dashboard interaktif pelacakan pengeluaran & anggaran).\n3. **Pengujian UAT LIT NON-TR** — Pengujian fungsionalitas dan UAT bersama DJK (Kementerian ESDM) di PT Artristik Studio.\n4. **Sistem Peramalan Arbie Snack** — Implementasi metode Single Exponential Smoothing untuk penentuan kuantitas pembelian produk.\n5. **Portofolio & CMS Management System** — Website portofolio interaktif 8-bit retro lengkap dengan CMS mandiri.",
    responseEn: "Featured projects and testing initiatives handled by Haikal:\n\n1. **Baroedak COMO** — Fan Identity & Community Web Portal for Como 1907 supporters.\n2. **FinTrack** — Personal Finance Management (Interactive financial dashboard).\n3. **LIT NON-TR UAT Testing** — UAT testing sessions with DJK (Ministry of Energy & Mineral Resources) at PT Artristik Studio.\n4. **Arbie Snack Forecasting System** — Single Exponential Smoothing algorithm implementation for product quantity determination.\n5. **Interactive Portfolio & Custom CMS** — Retro 8-bit personal portfolio with complete CMS administration.",
  },
  // 5: Organization & Leadership
  {
    intent: "organization",
    responseId: "Pengalaman organisasi & kepemimpinan Haikal:\n\n1. **Ketua Himpunan (Chairperson) — HMIF UNIKOM** (Nov 2022 - Nov 2023)\nMemimpin dan mengarahkan seluruh fungsionaris Himpunan Mahasiswa Teknik Informatika, merumuskan kebijakan umum organisasi, mengawasi program kerja antar divisi, dan bertanggung jawab atas kinerja divisi sesuai GBHO.\n\n2. **Kepala Divisi Pengembangan Aparatur Organisasi — FKMTIK UNIKOM** (Nov 2021 - Des 2022)\nMemimpin pelatihan regenerasi dan kaderisasi SDM, evaluasi kinerja bulanan, serta penyelesaian masalah strategis internal organisasi.",
    responseEn: "Haikal's leadership and organizational track record:\n\n1. **Chairperson — HMIF UNIKOM (Informatics Student Association)** (Nov 2022 - Nov 2023)\nPlanned and supervised the organizational structure for functional members, oversaw work reports across all divisions, and formulated strategic policies under the Organization's General Guidelines (GBHO).\n\n2. **Head of Organizational Apparatus Development Division — FKMTIK UNIKOM** (Nov 2021 - Dec 2022)\nLed human resource development initiatives, organized monthly evaluation and leadership regeneration training programs, and resolved internal strategic challenges.",
  },
  // 6: Contact
  {
    intent: "contact",
    responseId: "Anda dapat menghubungi Haikal secara langsung melalui WhatsApp atau Email:\n\n• **WhatsApp:** +62 813-8805-8331\n• **Email:** alghifaribahren03@gmail.com\n• **LinkedIn:** linkedin.com/in/haikalalghifari\n• **Lokasi:** Jakarta / Bandung, Indonesia\n\nSilakan klik tombol di bawah untuk langsung terhubung!",
    responseEn: "You can reach Haikal directly via WhatsApp or Email:\n\n• **WhatsApp:** +62 813-8805-8331\n• **Email:** alghifaribahren03@gmail.com\n• **LinkedIn:** linkedin.com/in/haikalalghifari\n• **Location:** Jakarta / Bandung, Indonesia\n\nClick the buttons below to connect directly!",
    showContactButtons: true,
  },
];

// Ordered intent list for keyword search
const INTENT_KEYWORDS = [
  // 1. Job Opportunity / Availability / Hiring (High priority)
  {
    intent: "opportunity",
    keywords: [
      "peluang", "kesempatan", "peluang kerja", "open to work", "cari kerja", "mencari kerja",
      "hire", "rekrut", "recruitment", "lowongan", "available", "availability", "ketersediaan",
      "status kerja", "sedang bekerja", "bisa kerja", "pindah kerja", "job opportunity",
      "open to opportunity", "tawaran", "bisa direkrut"
    ],
    item: SUGGESTED_INTENT_MAP[0],
  },
  // 2. Contact & Hire direct inquiry
  {
    intent: "contact",
    keywords: [
      "contact", "hubungi", "kontak", "email", "whatsapp", "wa", "reach", "telepon",
      "phone", "pesan", "message", "ngobrol", "connect"
    ],
    item: SUGGESTED_INTENT_MAP[6],
  },
  // 3. Education, Campus & Thesis
  {
    intent: "education",
    keywords: [
      "pendidikan", "education", "kuliah", "kampus", "sekolah", "study", "university",
      "universitas", "unikom", "sarjana", "s.kom", "teknik informatika", "jurusan",
      "ipk", "gpa", "skripsi", "thesis", "arbie snack", "exponential smoothing",
      "lulusan", "almamater", "berkuliah"
    ],
    item: SUGGESTED_INTENT_MAP[2],
  },
  // 4. Certificates & Licenses
  {
    intent: "certificate",
    keywords: [
      "certificate", "sertifikat", "sertifikasi", "lisensi", "license", "bnsp",
      "cisco", "ccna", "junior web developer", "jwd", "kompetensi"
    ],
    item: {
      intent: "certificate",
      responseId: "Sertifikasi resmi yang dimiliki Haikal Al Ghifari:\n\n1. **Badan Nasional Sertifikasi Profesi (BNSP)** — *Junior Web Developer* (Maret 2025)\n2. **Cisco Networking Academy** — *CCNAv7: Introduction to Networks* (Februari 2023)\n\nSertifikasi ini memvalidasi keahlian teknis pengembangan aplikasi web berstandar nasional serta fondasi jaringan komputer yang kuat.",
      responseEn: "Official certifications held by Haikal Al Ghifari:\n\n1. **Badan Nasional Sertifikasi Profesi (BNSP)** — *Junior Web Developer* (March 2025)\n2. **Cisco Networking Academy** — *CCNAv7: Introduction to Networks* (February 2023)\n\nThese credentials validate his national-standard web development capabilities and computer networking knowledge.",
    },
  },
  // 5. Leadership & Organization
  {
    intent: "organization",
    keywords: [
      "organisasi", "organization", "himpunan", "hmif", "fkmtik", "ketua", "chairperson",
      "leadership", "kepemimpinan", "volunteer", "komunitas", "danacita", "kpu"
    ],
    item: SUGGESTED_INTENT_MAP[5],
  },
  // 6. Experience & Work History
  {
    intent: "experience",
    keywords: [
      "experience", "pengalaman", "work", "job", "career", "karir", "como", "como 1907",
      "global media visual", "efm", "artristik", "perusahaan", "kantor", "bekerja",
      "riwayat kerja", "djk", "lit non-tr"
    ],
    item: SUGGESTED_INTENT_MAP[1],
  },
  // 7. QA Skills, Testing & Tools
  {
    intent: "skills",
    keywords: [
      "skill", "keahlian", "kemampuan", "tools", "jira", "trello", "figma", "draw.io",
      "bpmn", "dfd", "erd", "flowchart", "testing", "qa", "quality assurance",
      "manual testing", "uat", "regression", "smoke", "bug", "efm", "test case",
      "system analyst", "business analyst"
    ],
    item: SUGGESTED_INTENT_MAP[3],
  },
  // 8. Projects
  {
    intent: "projects",
    keywords: [
      "project", "proyek", "portfolio", "portofolio", "website", "built", "aplikasi",
      "app", "baroedak", "fintrack", "cms", "karya"
    ],
    item: SUGGESTED_INTENT_MAP[4],
  },
  // 9. Greeting
  {
    intent: "greeting",
    keywords: ["hi", "hello", "halo", "hei", "hey", "pagi", "siang", "sore", "malam", "greetings"],
    item: {
      intent: "greeting",
      responseId: "Halo! 👋 Saya Brokal, asisten virtual Haikal Al Ghifari.\n\nSilakan tanyakan apa pun mengenai:\n• Ketersediaan & peluang kerja Haikal\n• Pengalaman kerja (COMO 1907, Artristik, dll.)\n• Riwayat pendidikan & skripsi (UNIKOM, IPK 3.46)\n• Keahlian QA & tools (Jira, Trello, Figma, DFD/ERD)\n• Pengalaman organisasi (Ketua HMIF UNIKOM)\n• Cara menghubungi Haikal langsung",
      responseEn: "Hello! 👋 I'm Brokal, Haikal Al Ghifari's virtual assistant.\n\nFeel free to ask about:\n• Haikal's career availability & job opportunities\n• Work experience (COMO 1907, Artristik, etc.)\n• Education & thesis (UNIKOM, GPA 3.46)\n• QA skills & tools (Jira, Trello, Figma, DFD/ERD)\n• Leadership & organization (Chairperson of HMIF UNIKOM)\n• How to get in touch with Haikal directly",
    },
  },
  // 10. About Haikal (General summary)
  {
    intent: "about",
    keywords: ["who", "about", "role", "profil", "profile", "summary", "ringkasan", "peran", "tugas", "siapa", "biodata"],
    item: {
      intent: "about",
      responseId: "Haikal Al Ghifari adalah lulusan Teknik Informatika dari Universitas Komputer Indonesia (IPK 3.46) yang berfokus pada **Quality Assurance (QA)**, **IT Business Analysis**, dan **System Analysis**.\n\nSaat ini Haikal aktif bekerja sebagai **QA Manual Tester EFM di COMO 1907 (Global Media Visual)**. Berpengalaman dalam pengujian web & mobile, regression testing, UAT, pemodelan sistem (DFD, ERD, BPMN, Flowchart), serta memiliki rekam jejak kepemimpinan sebagai Ketua HMIF UNIKOM.",
      responseEn: "Haikal Al Ghifari is an Informatics Engineering graduate from Universitas Komputer Indonesia (GPA 3.46) specializing in **Quality Assurance (QA)**, **IT Business Analysis**, and **System Analysis**.\n\nCurrently working as a **QA Manual Tester EFM at COMO 1907 (Global Media Visual)**, Haikal has extensive experience in web & mobile manual testing, regression testing, UAT, system modeling (DFD, ERD, BPMN, Flowcharts), and proven leadership as Chairperson of HMIF UNIKOM.",
    },
  },
];

export function getAIResponse(userQuestion: string, isEn: boolean = false): AIResponse {
  const query = userQuestion.toLowerCase().trim();

  if (!query) {
    return {
      text: isEn
        ? "Please feel free to ask any question about Haikal!"
        : "Silakan tanyakan hal apa saja mengenai Haikal!",
      intent: "greeting",
    };
  }

  // 1. Direct match for suggested questions in both EN and ID
  const idxId = SUGGESTED_QUESTIONS_ID.findIndex((q) => q.toLowerCase() === query);
  if (idxId !== -1 && SUGGESTED_INTENT_MAP[idxId]) {
    const matchedItem = SUGGESTED_INTENT_MAP[idxId];
    return {
      text: isEn ? matchedItem.responseEn : matchedItem.responseId,
      showContactButtons: matchedItem.showContactButtons,
      intent: matchedItem.intent,
    };
  }

  const idxEn = SUGGESTED_QUESTIONS_EN.findIndex((q) => q.toLowerCase() === query);
  if (idxEn !== -1 && SUGGESTED_INTENT_MAP[idxEn]) {
    const matchedItem = SUGGESTED_INTENT_MAP[idxEn];
    return {
      text: isEn ? matchedItem.responseEn : matchedItem.responseId,
      showContactButtons: matchedItem.showContactButtons,
      intent: matchedItem.intent,
    };
  }

  // 2. Ordered keyword search for custom user queries
  for (const group of INTENT_KEYWORDS) {
    const matched = group.keywords.some((kw) => {
      if (kw.length <= 3) {
        const regex = new RegExp(`\\b${kw}\\b`, "i");
        return regex.test(query);
      }
      return query.includes(kw);
    });

    if (matched) {
      return {
        text: isEn ? group.item.responseEn : group.item.responseId,
        showContactButtons: (group.item as any).showContactButtons,
        intent: group.intent,
      };
    }
  }

  // 3. Fallback response if no intent matched
  return {
    text: isEn
      ? "I’m not sure I have the exact answer for that query.\n\nYou can ask Brokal about:\n• Career Availability & Opportunities\n• Work Experience (COMO 1907, Artristik)\n• Education & Thesis (UNIKOM, GPA 3.46)\n• QA Skills & Tools (Jira, Trello, Figma)\n• Leadership (HMIF UNIKOM Chairperson)\n• Official Certifications (BNSP, Cisco CCNA)\n\nOr connect with Haikal directly below!"
      : "Saya belum memiliki jawaban spesifik untuk pertanyaan tersebut.\n\nAnda dapat menanyakan kepada Brokal tentang:\n• Peluang Kerja & Ketersediaan Haikal\n• Pengalaman Kerja (COMO 1907, Artristik)\n• Pendidikan & Skripsi (UNIKOM, IPK 3.46)\n• Keahlian QA & Tools (Jira, Trello, Figma)\n• Kepemimpinan & Organisasi (Ketua HMIF UNIKOM)\n• Sertifikasi Resmi (BNSP, Cisco CCNA)\n\nAtau Anda dapat langsung menghubungi Haikal di bawah ini!",
    showContactButtons: true,
    intent: "fallback",
  };
}
