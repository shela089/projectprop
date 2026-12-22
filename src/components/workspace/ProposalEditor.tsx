"use client";

import { useState } from "react";
import {
  Sparkles,
  Wand2,
  History,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  RotateCcw,
  Save,
  Layers,
} from "lucide-react";
import { ProposalProject, SectionSnapshot } from "@/lib/types";
import { applyRevisionMode, generateGroundedDraft, RevisionMode } from "@/lib/generator";
import { useAppStore } from "@/lib/store";
import { cn, countWords, formatTanggalWaktuID, uid } from "@/lib/utils";
import { SourceVaultPanel } from "./SourceVaultPanel";

interface ProposalEditorProps {
  project: ProposalProject;
}

export function ProposalEditor({ project }: ProposalEditorProps) {
  const { updateProject, pushToast } = useAppStore();
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    project.sections[0]?.id ?? ""
  );
  const [showSnapshots, setShowSnapshots] = useState(false);
  const [generating, setGenerating] = useState(false);

  const section =
    project.sections.find((s) => s.id === selectedSectionId) ?? project.sections[0];

  if (!section) {
    return (
      <div className="editorial-card p-10 text-center text-sm text-[#7f7264]">
        Proyek ini belum memiliki bagian proposal.
      </div>
    );
  }

  const wordCount = countWords(section.content);
  const wordPct = Math.min(100, Math.round((wordCount / Math.max(1, section.maxWords)) * 100));
  const overLimit = wordCount > section.maxWords;

  const updateCurrentSection = (updater: (sec: typeof section) => typeof section) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === section.id ? updater(s) : s)),
    }));
  };

  const handleSaveSnapshot = (customLabel?: string) => {
    if (!section.content.trim()) {
      pushToast({ title: "Draf masih kosong", variant: "warning" });
      return;
    }
    const snap: SectionSnapshot = {
      id: uid("snap"),
      label: customLabel ?? `Snapshot ${section.snapshots.length + 1}`,
      createdAt: new Date().toISOString(),
      content: section.content,
      wordCount: countWords(section.content),
      author: "Dr. Ratna Wijaya",
    };
    updateCurrentSection((s) => ({
      ...s,
      snapshots: [snap, ...s.snapshots],
    }));
    pushToast({
      title: "Snapshot versi disimpan",
      description: `"${snap.label}" (${snap.wordCount} kata).`,
      variant: "success",
    });
  };

  const handleGenerateOne = () => {
    setGenerating(true);
    setTimeout(() => {
      const result = generateGroundedDraft(project, section);
      updateCurrentSection((s) => {
        const snapshots = s.content.trim()
          ? [
              {
                id: uid("snap"),
                label: "Sebelum Generate AI",
                createdAt: new Date().toISOString(),
                content: s.content,
                wordCount: countWords(s.content),
                author: "Dr. Ratna Wijaya",
              },
              ...s.snapshots,
            ]
          : s.snapshots;

        return {
          ...s,
          content: result.content,
          citations: result.citations,
          needsVerification: result.needsVerification,
          verificationNote: result.verificationNote,
          lastGeneratedAt: new Date().toISOString(),
          snapshots,
        };
      });
      setGenerating(false);
      pushToast({
        title: `Draf "${section.title}" selesai dibuat`,
        description:
          result.citations.length > 0
            ? `Terikat ke ${result.citations.length} sumber aktif di Source Vault.`
            : "Tambahkan sumber aktif agar klaim tersitasi otomatis.",
        variant: result.needsVerification ? "warning" : "success",
      });
    }, 380);
  };

  const handleGenerateAll = () => {
    setGenerating(true);
    setTimeout(() => {
      updateProject(project.id, (prev) => ({
        ...prev,
        sections: prev.sections.map((s) => {
          if (s.content.trim().length > 40) return s; // preserve existing authored prose
          const result = generateGroundedDraft(prev, s);
          return {
            ...s,
            content: result.content,
            citations: result.citations,
            needsVerification: result.needsVerification,
            verificationNote: result.verificationNote,
            lastGeneratedAt: new Date().toISOString(),
          };
        }),
      }));
      setGenerating(false);
      pushToast({
        title: "Bagian kosong berhasil di-generate",
        description: "Seluruh draf terikat ke dokumen aktif di Source Vault.",
        variant: "success",
      });
    }, 520);
  };

  const handleRevision = (mode: RevisionMode) => {
    const { revised, summary } = applyRevisionMode(section.content, mode, section.title);
    if (revised === section.content) {
      pushToast({ title: summary, variant: "warning" });
      return;
    }
    handleSaveSnapshot(`Sebelum revisi (${mode})`);
    updateCurrentSection((s) => ({
      ...s,
      content: revised,
    }));
    pushToast({
      title: "Revisi diterapkan",
      description: summary,
      variant: "success",
    });
  };

  const handleRestoreSnapshot = (snap: SectionSnapshot) => {
    updateCurrentSection((s) => ({
      ...s,
      content: snap.content,
    }));
    pushToast({
      title: "Versi dipulihkan",
      description: `Kembali ke "${snap.label}".`,
      variant: "success",
    });
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Left: Section outline + Source Vault */}
      <div className="space-y-5 xl:col-span-4">
        {/* Section Navigator */}
        <div className="editorial-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#302720]">Struktur Proposal</h3>
            <button
              type="button"
              onClick={handleGenerateAll}
              disabled={generating}
              className="inline-flex items-center gap-1 rounded-full bg-[#e9e3d8] px-2.5 py-1 text-[10.5px] font-semibold text-[#3d3127] hover:bg-[#ddd5c7] disabled:opacity-50"
            >
              <Layers className="h-3 w-3" />
              Isi Semua
            </button>
          </div>
          <div className="space-y-1.5">
            {project.sections.map((s, idx) => {
              const active = s.id === section.id;
              const wc = countWords(s.content);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSectionId(s.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12px] transition",
                    active
                      ? "border-[1.6px] border-[#3d3127] bg-[#fcfbf8] font-bold text-[#302720]"
                      : "bg-[#f3efe8]/75 font-medium text-[#5c5045] hover:bg-[#eae4da]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                        wc > 20
                          ? "bg-[#e6f0e8] text-[#276135]"
                          : "bg-[#e5dfd4] text-[#7f7264]"
                      )}
                    >
                      {idx + 1}
                    </span>
                    <span className="truncate">{s.title}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {s.needsVerification && (
                      <AlertTriangle className="h-3.5 w-3.5 text-[#b0741f]" />
                    )}
                    <span className="text-[10.5px] tabular-nums text-[#7f7264]">
                      {wc}w
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Source Vault */}
        <SourceVaultPanel project={project} />
      </div>

      {/* Right: Editor & Citations */}
      <div className="space-y-5 xl:col-span-8">
        <section className="editorial-card p-5 sm:p-6">
          {/* Header */}
          <div className="flex flex-col justify-between gap-3 border-b border-[#e5dfd3] pb-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7f7264]">
                Editor Berbasis Sumber · {project.scheme}
              </p>
              <h2 className="mt-0.5 font-serif text-[23px] font-semibold text-[#302720]">
                {section.title}
              </h2>
              <p className="mt-1 text-[12px] text-[#66594c]">{section.guidance}</p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={handleGenerateOne}
                disabled={generating}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3d3127] px-3.5 text-[12px] font-semibold text-white transition hover:bg-[#2c221b] disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generating ? "Menyusun..." : "Generate Draf AI"}
              </button>
              <button
                type="button"
                onClick={() => handleSaveSnapshot()}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#c7bcae] bg-[#f4f1ea] px-3 text-[12px] font-semibold text-[#3d3127] hover:bg-[#e8e1d5]"
                title="Simpan versi snapshot"
              >
                <Save className="h-3.5 w-3.5" />
                Snapshot
              </button>
              <button
                type="button"
                onClick={() => setShowSnapshots((v) => !v)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-semibold transition",
                  showSnapshots
                    ? "border-[#3d3127] bg-[#ebe5da] text-[#302720]"
                    : "border-[#c7bcae] bg-[#fcfbf8] text-[#5c5045] hover:bg-[#f2ede4]"
                )}
              >
                <History className="h-3.5 w-3.5" />
                {section.snapshots.length}
              </button>
            </div>
          </div>

          {/* Revision toolbar */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7f7264]">
              <Wand2 className="h-3.5 w-3.5" />
              Mode Revisi:
            </span>
            {(
              [
                { id: "ringkas", label: "Ringkas" },
                { id: "perkuat", label: "Perkuat Argumen" },
                { id: "formal", label: "Gaya Formal EYD" },
                { id: "rubrik", label: "Cek Rubrik" },
              ] as { id: RevisionMode; label: string }[]
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleRevision(btn.id)}
                className="rounded-full border border-[#d4cbbe] bg-[#f5f2eb] px-3 py-1 text-[11px] font-semibold text-[#4a3e33] transition hover:border-[#7a6a58] hover:bg-[#ebe5da]"
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Verification warning banner */}
          {section.needsVerification && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7d0a5] bg-[#faf3e5] px-4 py-3 text-[12px] text-[#7c5012]">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#b0741f]" />
                <div>
                  <p className="font-bold">Bagian ini masih membutuhkan verifikasi</p>
                  <p className="text-[11.5px] opacity-90">
                    {section.verificationNote ??
                      "Periksa kembali klaim kuantitatif dan kecocokan dengan sumber aktif."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateCurrentSection((s) => ({
                    ...s,
                    needsVerification: false,
                    verificationNote: undefined,
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#fffaf0] px-2.5 py-1 text-[11px] font-semibold text-[#7c5012] ring-1 ring-[#dec28c] hover:bg-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Tandai Terverifikasi
              </button>
            </div>
          )}

          {/* Main editor textarea */}
          <div className="mt-4">
            <textarea
              value={section.content}
              onChange={(e) =>
                updateCurrentSection((s) => ({ ...s, content: e.target.value }))
              }
              rows={13}
              placeholder="Mulai menulis draf akademik di sini atau klik 'Generate Draf AI' untuk menyusun draf berbasis sumber aktif pada Source Vault..."
              className="warm-scroll w-full rounded-2xl border border-[#d6cec0] bg-[#fcfbf8] p-4 font-sans text-[13.5px] leading-[1.75] text-[#302720] placeholder:text-[#9c8f80] focus:border-[#7a6a58] focus:outline-none"
            />
          </div>

          {/* Word count meter */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-2 w-36 overflow-hidden rounded-full bg-[#e6dfd4]">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    overLimit ? "bg-[#b83928]" : "bg-[#2d703e]"
                  )}
                  style={{ width: `${wordPct}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-[11.5px] font-semibold tabular-nums",
                  overLimit ? "text-[#b83928]" : "text-[#5c5045]"
                )}
              >
                {wordCount} / {section.maxWords} kata
              </span>
            </div>
            {section.lastGeneratedAt && (
              <span className="text-[11px] text-[#7f7264]">
                Draf AI terakhir: {formatTanggalWaktuID(section.lastGeneratedAt)}
              </span>
            )}
          </div>
        </section>

        {/* Grounded Citations Panel */}
        <section className="editorial-card p-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#7a6a58]" />
            <h3 className="text-[14px] font-bold text-[#302720]">
              Sitasi &amp; Rujukan Terikat ({section.citations.length})
            </h3>
          </div>
          {section.citations.length === 0 ? (
            <p className="mt-2 text-[12px] text-[#7f7264]">
              Belum ada kutipan yang diikat ke bagian ini. Aktifkan dokumen di Source Vault lalu
              klik <strong>Generate Draf AI</strong>.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {section.citations.map((cit, i) => (
                <div
                  key={`${cit.sourceId}-${i}`}
                  className="rounded-xl border border-[#e3dcd0] bg-[#f5f2eb] p-3"
                >
                  <p className="text-[12px] font-bold text-[#302720]">
                    [{i + 1}] {cit.sourceTitle}
                  </p>
                  <p className="mt-1 text-[11.5px] italic text-[#5c5045]">
                    &ldquo;{cit.excerpt}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Snapshot History Panel */}
        {showSnapshots && (
          <section className="editorial-card animate-soft-in p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#302720]">
                Riwayat Versi / Snapshot ({section.snapshots.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowSnapshots(false)}
                className="text-[11.5px] font-semibold text-[#7f7264] hover:text-[#302720]"
              >
                Tutup
              </button>
            </div>
            {section.snapshots.length === 0 ? (
              <p className="text-[12px] text-[#7f7264]">
                Belum ada snapshot tersimpan untuk bagian ini. Klik tombol{" "}
                <strong>Snapshot</strong> sebelum melakukan perubahan besar.
              </p>
            ) : (
              <div className="space-y-2.5">
                {section.snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="flex flex-col justify-between gap-2 rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-bold text-[#302720]">
                        {snap.label}
                      </p>
                      <p className="text-[11px] text-[#7f7264]">
                        {formatTanggalWaktuID(snap.createdAt)} · {snap.author} · {snap.wordCount} kata
                      </p>
                      <p className="mt-1 line-clamp-1 text-[11.5px] text-[#5c5045]">
                        {snap.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreSnapshot(snap)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#c7bcae] bg-[#fcfbf8] px-3 py-1.5 text-[11.5px] font-semibold text-[#3d3127] hover:bg-[#ebe5da]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Pulihkan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
