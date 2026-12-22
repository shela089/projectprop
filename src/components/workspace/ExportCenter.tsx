"use client";

import { Download, FileCode2, FileText, Printer } from "lucide-react";
import { ProposalProject } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { downloadTextFile, formatRupiah, formatTanggalID } from "@/lib/utils";

export function ExportCenter({ project }: { project: ProposalProject }) {
  const { pushToast } = useAppStore();
  const totalBudget = project.budget.reduce((acc, b) => acc + b.volume * b.unitCost, 0);

  const buildMarkdown = () => {
    const lines: string[] = [
      `# ${project.title}`,
      "",
      `- **Program Hibah:** ${project.grantTitle}`,
      `- **Skema:** ${project.scheme}`,
      `- **Ketua Pengusul:** ${project.leadName} (${project.institution})`,
      `- **Tenggat Submit:** ${formatTanggalID(project.deadline)}`,
      `- **Durasi:** ${project.durationMonths} bulan`,
      `- **Total RAB Usulan:** ${formatRupiah(totalBudget)} (Pagu: ${formatRupiah(project.fundingCeiling)})`,
      "",
      "---",
      "",
    ];

    project.sections.forEach((s, idx) => {
      lines.push(`## ${idx + 1}. ${s.title}`);
      lines.push("");
      lines.push(s.content.trim() || "_[Bagian belum diisi]_");
      if (s.citations.length > 0) {
        lines.push("");
        lines.push("**Sumber Rujukan Terikat:**");
        s.citations.forEach((c, ci) => {
          lines.push(`- [${ci + 1}] ${c.sourceTitle}: "${c.excerpt}"`);
        });
      }
      lines.push("");
    });

    lines.push("## Ringkasan RAB");
    lines.push("");
    project.budget.forEach((b) => {
      lines.push(
        `- [${b.category}] ${b.item} (${b.volume} ${b.unit} x ${formatRupiah(b.unitCost)}) = ${formatRupiah(b.volume * b.unitCost)}`
      );
    });
    lines.push("");
    lines.push("## Ringkasan Lampiran & Compliance");
    lines.push("");
    project.compliance.forEach((c) => {
      lines.push(`- [${c.completed ? "x" : " "}] ${c.label} (${c.category})`);
    });

    return lines.join("\n");
  };

  const handleDownloadMd = () => {
    const slug = project.id.replace(/[^a-z0-9-_]/gi, "_");
    downloadTextFile(`${slug}.md`, buildMarkdown(), "text/markdown;charset=utf-8");
    pushToast({
      title: "Markdown diekspor",
      description: `Berkas ${slug}.md berhasil diunduh.`,
      variant: "success",
    });
  };

  const handleDownloadDoc = () => {
    const slug = project.id.replace(/[^a-z0-9-_]/gi, "_");
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${project.title}</title></head><body style="font-family:Georgia,serif;line-height:1.6;max-width:740px;margin:40px auto;color:#222"><h1>${project.title}</h1><p><strong>Program:</strong> ${project.grantTitle}<br><strong>Ketua:</strong> ${project.leadName} — ${project.institution}<br><strong>Tenggat:</strong> ${formatTanggalID(project.deadline)}<br><strong>Total RAB:</strong> ${formatRupiah(totalBudget)}</p><hr>${project.sections
      .map(
        (s, i) =>
          `<h2>${i + 1}. ${s.title}</h2><p>${(s.content || "<em>Belum diisi</em>").replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>`
      )
      .join("")}</body></html>`;
    downloadTextFile(`${slug}.doc`, html, "application/msword;charset=utf-8");
    pushToast({
      title: "Dokumen Word-ready diekspor",
      description: `Berkas ${slug}.doc siap dibuka di Microsoft Word / Google Docs.`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5">
      <section className="editorial-card no-print p-5 sm:p-6">
        <h2 className="font-serif text-[22px] font-semibold text-[#302720]">
          Export Center
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#66594c]">
          Unduh draf proposal siap kirim lengkap dengan ringkasan RAB, sitasi sumber, dan daftar
          lampiran.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={handleDownloadMd}
            className="flex flex-col items-start rounded-2xl border border-[#dcd5c8] bg-[#f7f5f0] p-4 text-left transition hover:border-[#3d3127] hover:bg-[#fcfbf8]"
          >
            <FileCode2 className="h-6 w-6 text-[#7a6a58]" />
            <p className="mt-3 text-[14px] font-bold text-[#302720]">Ekspor Markdown (.md)</p>
            <p className="mt-1 text-[11.5px] text-[#66594c]">
              Ideal untuk Git, LaTeX pipeline, atau catatan akademik.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#3d3127]">
              <Download className="h-3.5 w-3.5" /> Unduh .md
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadDoc}
            className="flex flex-col items-start rounded-2xl border border-[#dcd5c8] bg-[#f7f5f0] p-4 text-left transition hover:border-[#3d3127] hover:bg-[#fcfbf8]"
          >
            <FileText className="h-6 w-6 text-[#7a6a58]" />
            <p className="mt-3 text-[14px] font-bold text-[#302720]">Ekspor DOCX-ready (.doc)</p>
            <p className="mt-1 text-[11.5px] text-[#66594c]">
              Tata letak serif akademik siap disunting di Word / Google Docs.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#3d3127]">
              <Download className="h-3.5 w-3.5" /> Unduh .doc
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-col items-start rounded-2xl border border-[#dcd5c8] bg-[#f7f5f0] p-4 text-left transition hover:border-[#3d3127] hover:bg-[#fcfbf8]"
          >
            <Printer className="h-6 w-6 text-[#7a6a58]" />
            <p className="mt-3 text-[14px] font-bold text-[#302720]">Cetak / Simpan PDF</p>
            <p className="mt-1 text-[11.5px] text-[#66594c]">
              Layout bersih bebas navigasi untuk ekspor PDF langsung dari browser.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#3d3127]">
              <Printer className="h-3.5 w-3.5" /> Pratinjau Cetak
            </span>
          </button>
        </div>
      </section>

      {/* Print-ready preview sheet */}
      <section className="editorial-card print-area p-6 sm:p-8">
        <div className="border-b border-[#dfd8cb] pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7f7264]">
            Pratinjau Dokumen Proposal · {project.scheme}
          </p>
          <h3 className="mt-1 font-serif text-[24px] font-semibold leading-snug text-[#302720]">
            {project.title}
          </h3>
          <p className="mt-1.5 text-[12.5px] text-[#5c5045]">
            {project.leadName} ({project.institution}) · Tenggat {formatTanggalID(project.deadline)} ·
            Total RAB {formatRupiah(totalBudget)}
          </p>
        </div>

        <div className="mt-6 space-y-6">
          {project.sections.map((sec, idx) => (
            <div key={sec.id}>
              <h4 className="font-serif text-[17px] font-semibold text-[#302720]">
                {idx + 1}. {sec.title}
              </h4>
              <p className="mt-1.5 whitespace-pre-line text-[13px] leading-[1.7] text-[#3f352c]">
                {sec.content.trim() || "— [Bagian belum diisi]"}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-[#dfd8cb] pt-5">
          <h4 className="font-serif text-[16px] font-semibold text-[#302720]">
            Ringkasan Lampiran Wajib
          </h4>
          <ul className="mt-2 grid grid-cols-1 gap-1.5 text-[12.5px] text-[#5c5045] sm:grid-cols-2">
            {project.compliance.map((c) => (
              <li key={c.id}>
                {c.completed ? "✓" : "○"} {c.label}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
