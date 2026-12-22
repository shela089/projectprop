"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Copy,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  Sparkles,
  CheckCircle2,
  Sliders,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { TemplateSection } from "@/lib/types";
import { cn, formatTanggalID, uid } from "@/lib/utils";

export default function TemplatesHubPage() {
  const router = useRouter();
  const {
    templates,
    grants,
    duplicateTemplate,
    updateTemplate,
    createProjectFromGrant,
    pushToast,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newSectionWords, setNewSectionWords] = useState(400);

  const selected = templates.find((t) => t.id === selectedId) ?? templates[0];

  if (!selected) {
    return (
      <div className="editorial-card p-12 text-center">
        <p className="text-sm text-[#7f7264]">Belum ada template tersedia.</p>
      </div>
    );
  }

  const totalMaxWords = selected.sections.reduce((acc, s) => acc + s.maxWords, 0);

  const handleDuplicate = (id: string) => {
    const copy = duplicateTemplate(id);
    if (copy) setSelectedId(copy.id);
  };

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= selected.sections.length) return;
    updateTemplate(selected.id, (prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, sections: next };
    });
  };

  const handleDeleteSection = (secId: string) => {
    if (selected.sections.length <= 1) {
      pushToast({
        title: "Minimal harus ada satu bagian",
        variant: "warning",
      });
      return;
    }
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== secId),
    }));
    pushToast({ title: "Bagian template dihapus" });
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    const added: TemplateSection = {
      id: uid("sec"),
      title: newSectionTitle.trim(),
      guidance: "Jelaskan poin utama bagian ini secara ringkas dan berbasis bukti dokumen.",
      maxWords: Math.max(100, Number(newSectionWords) || 400),
      required: true,
    };
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      sections: [...prev.sections, added],
    }));
    setNewSectionTitle("");
    setNewSectionWords(400);
    pushToast({
      title: "Bagian baru ditambahkan",
      description: `"${added.title}" masuk ke struktur template.`,
      variant: "success",
    });
  };

  const handleUseTemplate = () => {
    const matchedGrant =
      grants.find((g) => g.scheme === selected.scheme && g.status !== "Ditutup") ??
      grants.find((g) => g.status !== "Ditutup") ??
      grants[0];
    if (!matchedGrant) return;
    const proj = createProjectFromGrant(matchedGrant, selected.id);
    router.push(`/projects/${proj.id}`);
  };

  return (
    <div className="animate-soft-in space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[#7f7264]">Template Hub Hibah</p>
          <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-tight text-[#302720] sm:text-[31px]">
            Koleksi Template Proposal
          </h1>
          <p className="mt-1 max-w-2xl text-[13px] text-[#5c5045]">
            Pilih format sesuai skema hibah, duplikasi untuk tim Anda, serta sesuaikan urutan
            bagian dan batas kata sebelum memulai penulisan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left template cards list */}
        <div className="space-y-3 lg:col-span-4">
          {templates.map((tpl) => {
            const active = tpl.id === selected.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={cn(
                  "w-full rounded-[20px] border p-4 text-left transition",
                  active
                    ? "border-[1.8px] border-[#3d3127] bg-[#fcfbf8] shadow-md"
                    : "border-[#dcd5c8] bg-[#f5f2eb] hover:border-[#a79986] hover:bg-[#fcfbf8]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                      tpl.isCustom
                        ? "bg-[#f6eedf] text-[#8f5e16]"
                        : "bg-[#e7e1d6] text-[#5c5045]"
                    )}
                  >
                    {tpl.badge}
                  </span>
                  <span className="text-[11px] font-medium text-[#7f7264]">
                    {tpl.sections.length} bagian · {tpl.maxPages} hal.
                  </span>
                </div>
                <h2 className="mt-2 text-[15px] font-bold text-[#302720]">
                  {tpl.name}
                </h2>
                <p className="mt-1 line-clamp-2 text-[12px] text-[#66594c]">
                  {tpl.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right preview & customizer */}
        <div className="space-y-5 lg:col-span-8">
          <section className="editorial-card p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#e5dfd3] pb-5 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#efeae1] px-2.5 py-0.5 text-[11px] font-semibold text-[#5c5045]">
                    {selected.scheme}
                  </span>
                  <span className="text-[11px] text-[#7f7264]">
                    Diperbarui {formatTanggalID(selected.updatedAt, true)}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-[23px] font-semibold text-[#302720]">
                  {selected.name}
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5c5045]">
                  {selected.description}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleDuplicate(selected.id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#c7bcae] bg-[#f4f1ea] px-3.5 text-[12px] font-semibold text-[#3d3127] hover:bg-[#e9e3d8]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplikasi
                </button>
                <button
                  type="button"
                  onClick={handleUseTemplate}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3d3127] px-3.5 text-[12px] font-semibold text-white hover:bg-[#2c221b]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Pakai Template
                </button>
              </div>
            </div>

            {/* Stats strip */}
            <div className="mt-4 flex flex-wrap gap-4 text-[12px] text-[#5c5045]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3efe7] px-3 py-1 font-medium">
                <FileText className="h-3.5 w-3.5 text-[#7a6a58]" />
                {selected.sections.length} bagian struktur
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3efe7] px-3 py-1 font-medium">
                <Sliders className="h-3.5 w-3.5 text-[#7a6a58]" />
                Maks. {selected.maxPages} halaman (~{totalMaxWords.toLocaleString("id-ID")} kata)
              </span>
            </div>

            {/* Editable Sections list */}
            <div className="mt-5 space-y-2.5">
              <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-[#5c5045]">
                Struktur &amp; Kustomisasi Bagian
              </h3>
              {selected.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-3.5 sm:flex-row sm:items-start"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3d3127] text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13.5px] font-bold text-[#302720]">
                          {sec.title}
                        </p>
                        {sec.required && (
                          <span className="rounded bg-[#e6f0e8] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#276135]">
                            Wajib
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#66594c]">{sec.guidance}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-semibold text-[#7f7264]">
                      ≤ {sec.maxWords} kata
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveSection(idx, -1)}
                      className="rounded-lg border border-[#d6cec0] bg-[#fcfbf8] p-1.5 text-[#5c5045] hover:bg-[#ebe5da] disabled:opacity-35"
                      title="Naikkan urutan"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === selected.sections.length - 1}
                      onClick={() => handleMoveSection(idx, 1)}
                      className="rounded-lg border border-[#d6cec0] bg-[#fcfbf8] p-1.5 text-[#5c5045] hover:bg-[#ebe5da] disabled:opacity-35"
                      title="Turunkan urutan"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSection(sec.id)}
                      className="rounded-lg border border-[#e6cbc7] bg-[#fcf6f5] p-1.5 text-[#a93223] hover:bg-[#f6e3e0]"
                      title="Hapus bagian"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add new custom section form */}
            <form
              onSubmit={handleAddSection}
              className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-dashed border-[#c7bcae] bg-[#f4f1ea]/70 p-3.5 sm:flex-row"
            >
              <input
                type="text"
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                placeholder="Tambah bagian baru (mis. Mitigasi Risiko & Etika)..."
                className="h-9 flex-1 rounded-xl border border-[#d2c9b9] bg-[#fcfbf8] px-3 text-[12.5px] text-[#302720] placeholder:text-[#96897b] focus:border-[#7a6a58] focus:outline-none"
              />
              <input
                type="number"
                min={100}
                max={3000}
                step={50}
                value={newSectionWords}
                onChange={(e) => setNewSectionWords(Number(e.target.value))}
                className="h-9 w-28 rounded-xl border border-[#d2c9b9] bg-[#fcfbf8] px-3 text-[12.5px] text-[#302720] focus:border-[#7a6a58] focus:outline-none"
                title="Batas kata"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#7b6c5b] px-4 text-[12px] font-semibold text-white hover:bg-[#665849]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </form>
          </section>

          {/* Rubric Preview */}
          <section className="editorial-card p-5 sm:p-6">
            <h3 className="text-[15px] font-bold text-[#302720]">
              Rubrik Penilaian Bawaan
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {selected.rubric.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#302720]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2d703e]" />
                      {r.criterion}
                    </span>
                    <span className="rounded-full bg-[#3d3127] px-2 py-0.5 text-[10.5px] font-bold text-white">
                      {r.weight}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#66594c]">
                    {r.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
