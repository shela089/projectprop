import { CitationRef, ProposalProject, ProposalSection, SourceDocument } from "./types";

/**
 * Clean source-grounded generator interface.
 * Currently runs locally with deterministic academic prose grounded in active Source Vault snippets.
 * Ready to be swapped to a real `/api/ai/generate` endpoint (Gemini / OpenAI + RAG vector store).
 */
export function generateGroundedDraft(
  project: ProposalProject,
  section: ProposalSection
): {
  content: string;
  citations: CitationRef[];
  needsVerification: boolean;
  verificationNote?: string;
} {
  const activeSources: SourceDocument[] = project.sources.filter(
    (s) => s.activeForGrounding && s.indexingStatus !== "Memproses"
  );

  const citations: CitationRef[] = activeSources.slice(0, 3).map((s) => ({
    sourceId: s.id,
    sourceTitle: s.title,
    excerpt: s.snippets[0] ?? `Ringkasan dari ${s.fileName}`,
  }));

  const sourceRefsText =
    activeSources.length > 0
      ? activeSources
          .slice(0, 2)
          .map((s) => `merujuk pada *${s.title}* (${s.snippets[0] ?? "bukti lapangan terindeks"})`)
          .join(" serta ")
      : "";

  const hasEnoughSources = activeSources.length > 0;

  let body = "";
  if (hasEnoughSources) {
    body = `Dalam konteks **${project.title}** (skema *${project.scheme}*), bagian **${section.title}** disusun secara terstruktur berdasarkan bukti empiris yang telah diaktifkan pada Source Vault. Secara spesifik, ${sourceRefsText}.

Berdasarkan temuan tersebut, pendekatan yang diusulkan menargetkan kesenjangan utama sesuai panduan *${section.guidance}* dengan tetap selaras terhadap pagu pendanaan dan durasi pelaksanaan ${project.durationMonths} bulan. Integrasi data primer bersama mitra terkait memastikan setiap luaran dapat diukur secara objektif serta memiliki relevansi langsung bagi pemangku kepentingan.`;
  } else {
    body = `Draf awal untuk bagian **${section.title}** pada proyek **${project.title}** telah disiapkan berdasarkan panduan skema *${project.scheme}*: ${section.guidance}

[Perlu Verifikasi] Belum ada dokumen aktif pada Source Vault yang ditautkan ke bagian ini. Silakan aktifkan minimal satu PDF, catatan lapangan, atau tautan referensi agar klaim empiris dan sitasi dapat diikat otomatis.`;
  }

  if (section.title.toLowerCase().includes("luaran")) {
    body += `\n\nTarget luaran terukur meliputi:\n- Publikasi ilmiah bereputasi sesuai kriteria ${project.grantTitle};\n- Dokumen panduan teknis atau prototipe tervalidasi bersama mitra;\n- Dataset terdokumentasi dan laporan akhir akuntabel.`;
  } else if (section.title.toLowerCase().includes("rab") || section.title.toLowerCase().includes("anggaran")) {
    const total = project.budget.reduce((acc, b) => acc + b.volume * b.unitCost, 0);
    body += `\n\nTotal estimasi anggaran saat ini tercatat sebesar Rp${total.toLocaleString("id-ID")} dari pagu maksimal Rp${project.fundingCeiling.toLocaleString("id-ID")}. Seluruh komponen telah dipetakan ke kategori Honorarium, Bahan & Alat, Perjalanan, serta Publikasi & Diseminasi untuk menjaga efisiensi dan kepatuhan biaya.`;
  } else if (section.title.toLowerCase().includes("jadwal") || section.title.toLowerCase().includes("peta jalan")) {
    const phases = project.workplan.map((w) => `- Bulan ${w.startMonth}–${w.endMonth}: ${w.phase} (${w.deliverable})`).join("\n");
    body += `\n\nTahapan pelaksanaan selama ${project.durationMonths} bulan:\n${phases || "- Fase persiapan, pelaksanaan inti, validasi, dan pelaporan."}`;
  } else if (hasEnoughSources && activeSources.length < 2) {
    body += `\n\n[Perlu Verifikasi] Tambahkan minimal satu sumber pembanding tambahan untuk memperkuat triangulasi argumen akademik pada bagian ini.`;
  }

  const needsVerification = !hasEnoughSources || body.includes("[Perlu Verifikasi]");
  return {
    content: body,
    citations,
    needsVerification,
    verificationNote: needsVerification
      ? !hasEnoughSources
        ? "Belum ada sumber aktif pada Source Vault."
        : "Perlu sumber pembanding tambahan untuk memperkuat validitas klaim."
      : undefined,
  };
}

export type RevisionMode = "ringkas" | "perkuat" | "formal" | "rubrik";

export function applyRevisionMode(
  content: string,
  mode: RevisionMode,
  sectionTitle: string
): { revised: string; summary: string } {
  const trimmed = content.trim();
  if (!trimmed) {
    return {
      revised: trimmed,
      summary: "Bagian masih kosong. Generate draf terlebih dahulu sebelum revisi.",
    };
  }

  if (mode === "ringkas") {
    const sentences = trimmed.split(/(?<=[.!?])\s+/).filter(Boolean);
    const keepCount = Math.max(2, Math.ceil(sentences.length * 0.65));
    return {
      revised: sentences.slice(0, keepCount).join(" "),
      summary: `Teks diringkas menjadi ${keepCount} kalimat utama yang padat.`,
    };
  }

  if (mode === "perkuat") {
    return {
      revised: `${trimmed}\n\nSecara metodologis dan strategis, argumen ini memperkuat posisi kebaruan usulan dibandingkan pendekatan konvensional karena bertumpu pada bukti terverifikasi, keterukuran indikator luaran, serta mitigasi risiko pelaksanaan yang jelas.`,
      summary: "Argumen akademik diperkuat dengan penekanan kebaruan & keterukuran.",
    };
  }

  if (mode === "formal") {
    const formalized = trimmed
      .replace(/\bnggak\b|\btidak bisa\b/gi, "belum dapat")
      .replace(/\bbikin\b/gi, "merancang")
      .replace(/\bpakai\b/gi, "menggunakan")
      .replace(/\bcek\b/gi, "memverifikasi")
      .replace(/\bmasalah\b/gi, "permasalahan prioritas");
    return {
      revised: formalized,
      summary: "Gaya bahasa diselaraskan ke ragam akademik formal Indonesia (EYD V).",
    };
  }

  // mode === "rubrik"
  return {
    revised: `${trimmed}\n\n[Catatan Kesesuaian Rubrik — ${sectionTitle}]: Pastikan klaim kuantitatif selaras dengan sumber rujukan, sertakan target luaran spesifik, dan jelaskan keterkaitan langsung terhadap kriteria penilaian reviewer.`,
    summary: "Checklist kesesuaian rubrik ditambahkan di akhir bagian.",
  };
}
