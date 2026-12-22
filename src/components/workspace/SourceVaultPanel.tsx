"use client";

import { useState } from "react";
import {
  Upload,
  FileText,
  Link2,
  StickyNote,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  BookMarked,
  Plus,
} from "lucide-react";
import { ProposalProject, SourceDocument, SourceType } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { cn, formatTanggalID, uid } from "@/lib/utils";

interface SourceVaultPanelProps {
  project: ProposalProject;
}

const SOURCE_TYPES: SourceType[] = [
  "PDF",
  "DOCX",
  "Catatan Lapangan",
  "Tautan Referensi",
  "Transkrip/Arsip",
];

export function SourceVaultPanel({ project }: SourceVaultPanelProps) {
  const { updateProject, pushToast } = useAppStore();

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<SourceType>("PDF");
  const [snippet, setSnippet] = useState("");
  const [urlOrFile, setUrlOrFile] = useState("");

  const activeCount = project.sources.filter((s) => s.activeForGrounding).length;

  const handleToggleActive = (sourceId: string) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      sources: prev.sources.map((s) =>
        s.id === sourceId ? { ...s, activeForGrounding: !s.activeForGrounding } : s
      ),
    }));
  };

  const handleDeleteSource = (sourceId: string) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      sources: prev.sources.filter((s) => s.id !== sourceId),
    }));
    pushToast({ title: "Dokumen dihapus dari Source Vault" });
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    const inferredType: SourceType =
      ext === "pdf"
        ? "PDF"
        : ext === "docx" || ext === "doc"
        ? "DOCX"
        : "Catatan Lapangan";

    const newId = uid("src");
    const newDoc: SourceDocument = {
      id: newId,
      title: file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
      type: inferredType,
      fileName: file.name,
      sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toISOString(),
      indexingStatus: "Memproses",
      activeForGrounding: true,
      tags: ["unggahan pengguna"],
      snippets: [
        `Kutipan otomatis dari ${file.name}: siap ditautkan sebagai bukti empiris dan rujukan sitasi pada draf proposal.`,
      ],
    };

    updateProject(project.id, (prev) => ({
      ...prev,
      sources: [newDoc, ...prev.sources],
    }));
    pushToast({
      title: "Dokumen diunggah",
      description: `Mengindeks "${file.name}" ke Source Vault...`,
      variant: "default",
    });

    // Simulate indexing completion
    setTimeout(() => {
      updateProject(project.id, (prev) => ({
        ...prev,
        sources: prev.sources.map((s) =>
          s.id === newId ? { ...s, indexingStatus: "Terindeks" } : s
        ),
      }));
      pushToast({
        title: "Indexing selesai",
        description: `"${file.name}" aktif sebagai rujukan AI.`,
        variant: "success",
      });
    }, 1200);

    e.target.value = "";
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newDoc: SourceDocument = {
      id: uid("src"),
      title: title.trim(),
      type,
      fileName:
        urlOrFile.trim() ||
        `${title.trim().toLowerCase().replace(/\s+/g, "_")}.${type === "PDF" ? "pdf" : "md"}`,
      sizeLabel: type === "Tautan Referensi" ? "Tautan" : "Catatan",
      uploadedAt: new Date().toISOString(),
      indexingStatus: "Terindeks",
      activeForGrounding: true,
      tags: [type.toLowerCase()],
      snippets: snippet.trim()
        ? [snippet.trim()]
        : [`Ringkasan rujukan "${title.trim()}" siap dipakai oleh generator proposal.`],
    };

    updateProject(project.id, (prev) => ({
      ...prev,
      sources: [newDoc, ...prev.sources],
    }));
    setTitle("");
    setSnippet("");
    setUrlOrFile("");
    setShowAdd(false);
    pushToast({
      title: "Sumber berhasil ditambahkan",
      description: `"${newDoc.title}" aktif sebagai rujukan.`,
      variant: "success",
    });
  };

  const getTypeIcon = (t: SourceType) => {
    if (t === "Tautan Referensi") return <Link2 className="h-4 w-4 text-[#7a6a58]" />;
    if (t === "Catatan Lapangan") return <StickyNote className="h-4 w-4 text-[#7a6a58]" />;
    if (t === "Transkrip/Arsip") return <BookMarked className="h-4 w-4 text-[#7a6a58]" />;
    return <FileText className="h-4 w-4 text-[#7a6a58]" />;
  };

  return (
    <aside className="editorial-card flex flex-col p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[15px] font-bold text-[#302720]">Source Vault</h3>
          <p className="text-[11.5px] text-[#7f7264]">
            {activeCount} dari {project.sources.length} aktif sebagai rujukan AI
          </p>
        </div>
        <div className="flex gap-1.5">
          <label
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#c7bcae] bg-[#f4f1ea] px-2.5 text-[11px] font-semibold text-[#3d3127] hover:bg-[#e8e1d5]"
            title="Unggah file PDF/DOCX/MD"
          >
            <Upload className="h-3.5 w-3.5" />
            Unggah
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt,.md"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#3d3127] px-2.5 text-[11px] font-semibold text-white hover:bg-[#2c221b]"
          >
            <Plus className="h-3.5 w-3.5" />
            Catat
          </button>
        </div>
      </div>

      {/* Manual add form */}
      {showAdd && (
        <form
          onSubmit={handleManualAdd}
          className="mt-3 space-y-2.5 rounded-2xl border border-[#d6cec0] bg-[#f3efe7] p-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul dokumen / catatan / tautan"
            required
            className="h-8 w-full rounded-lg border border-[#cfc6b7] bg-[#fcfbf8] px-2.5 text-[12px] text-[#302720] focus:border-[#7a6a58] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as SourceType)}
              className="h-8 rounded-lg border border-[#cfc6b7] bg-[#fcfbf8] px-2 text-[11.5px] text-[#302720] focus:outline-none"
            >
              {SOURCE_TYPES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={urlOrFile}
              onChange={(e) => setUrlOrFile(e.target.value)}
              placeholder="URL / nama file"
              className="h-8 rounded-lg border border-[#cfc6b7] bg-[#fcfbf8] px-2.5 text-[11.5px] text-[#302720] focus:outline-none"
            />
          </div>
          <textarea
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            rows={2}
            placeholder="Kutipan / temuan kunci yang akan diikat ke klaim..."
            className="w-full rounded-lg border border-[#cfc6b7] bg-[#fcfbf8] p-2 text-[11.5px] text-[#302720] focus:border-[#7a6a58] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#6f6255] hover:bg-[#e5dfd3]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3d3127] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#2c221b]"
            >
              Simpan Sumber
            </button>
          </div>
        </form>
      )}

      {/* Source list */}
      <div className="warm-scroll mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
        {project.sources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cdc4b5] bg-[#f5f2eb] p-5 text-center">
            <FileText className="mx-auto h-7 w-7 text-[#9c8e7e]" />
            <p className="mt-2 text-[12.5px] font-semibold text-[#302720]">
              Source Vault masih kosong
            </p>
            <p className="mt-1 text-[11.5px] text-[#7f7264]">
              Unggah PDF, catatan lapangan, atau tautan jurnal agar draf AI mengikat sitasi ke
              sumber Anda.
            </p>
          </div>
        ) : (
          project.sources.map((doc) => (
            <div
              key={doc.id}
              className={cn(
                "rounded-2xl border p-3 transition",
                doc.activeForGrounding
                  ? "border-[#c7bcae] bg-[#fcfbf8]"
                  : "border-[#e3dcd0] bg-[#f3efe8]/70 opacity-85"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2">
                  <div className="mt-0.5 rounded-lg bg-[#ede7dc] p-1.5">
                    {getTypeIcon(doc.type)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold leading-snug text-[#302720]">
                      {doc.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-[#7f7264]">
                      {doc.type} · {doc.sizeLabel} · {formatTanggalID(doc.uploadedAt, true)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSource(doc.id)}
                  className="rounded-lg p-1 text-[#9a8c7c] hover:bg-[#f6e3e0] hover:text-[#b83928]"
                  title="Hapus sumber"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Status badge + toggle */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    doc.indexingStatus === "Terindeks"
                      ? "bg-[#e6f0e8] text-[#276135]"
                      : doc.indexingStatus === "Memproses"
                      ? "bg-[#f6eedf] text-[#946016]"
                      : "bg-[#f7e7e4] text-[#9e2f20]"
                  )}
                >
                  {doc.indexingStatus === "Terindeks" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : doc.indexingStatus === "Memproses" ? (
                    <Clock className="h-3 w-3 animate-spin" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {doc.indexingStatus}
                </span>

                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] font-semibold text-[#5c5045]">
                  <input
                    type="checkbox"
                    checked={doc.activeForGrounding}
                    onChange={() => handleToggleActive(doc.id)}
                    className="h-3.5 w-3.5 accent-[#2d703e]"
                  />
                  Rujukan AI
                </label>
              </div>

              {/* Snippet preview */}
              {doc.snippets[0] && (
                <p className="mt-2 rounded-xl border-l-2 border-[#ad9b84] bg-[#f4f1ea] px-2.5 py-2 text-[11px] italic leading-relaxed text-[#52463b]">
                  &ldquo;{doc.snippets[0]}&rdquo;
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
