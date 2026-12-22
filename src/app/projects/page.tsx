"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  FolderOpen,
  FileText,
  Clock,
  Trash2,
  ArrowRight,
  Database,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ProjectStatus } from "@/lib/types";
import { cn, daysUntil, formatRupiah, formatTanggalID } from "@/lib/utils";

const STATUS_TABS: ("Semua" | ProjectStatus)[] = [
  "Semua",
  "Draft",
  "Review",
  "Siap Submit",
  "Submitted",
];

export default function ProjectsListPage() {
  const router = useRouter();
  const { projects, grants, createProjectFromGrant, deleteProject, searchQuery } =
    useAppStore();
  const [activeStatus, setActiveStatus] = useState<"Semua" | ProjectStatus>("Semua");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (activeStatus !== "Semua" && p.status !== activeStatus) return false;
      if (q) {
        const hay = `${p.title} ${p.grantTitle} ${p.scheme} ${p.institution}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, activeStatus, searchQuery]);

  const handleQuickNew = () => {
    const g = grants.find((item) => item.status !== "Ditutup") ?? grants[0];
    if (!g) return;
    const created = createProjectFromGrant(g);
    router.push(`/projects/${created.id}`);
  };

  return (
    <div className="animate-soft-in space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[#7f7264]">
            Workspace Proyek Proposal
          </p>
          <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-tight text-[#302720] sm:text-[31px]">
            Proyek Saya
          </h1>
          <p className="mt-1 max-w-2xl text-[13px] text-[#5c5045]">
            Kelola seluruh draf proposal hibah, pantau progres penulisan per bagian, sumber
            rujukan di Source Vault, RAB, hingga kesiapan ekspor akhir.
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3d3127] px-4 text-[12.5px] font-semibold text-white shadow-sm hover:bg-[#2c221b]"
        >
          <Plus className="h-4 w-4" />
          Buat Proposal Baru
        </button>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveStatus(status)}
            className={cn(
              "rounded-full px-4 py-1.5 text-[12px] font-semibold transition",
              activeStatus === status
                ? "bg-[#3d3127] text-white"
                : "border border-[#d6cec0] bg-[#f7f5f0] text-[#5c5045] hover:bg-[#ebe5da]"
            )}
          >
            {status}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="editorial-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <FolderOpen className="h-10 w-10 text-[#9c8e7e]" />
          <h3 className="mt-3 text-[16px] font-bold text-[#302720]">
            Belum ada proyek di status ini
          </h3>
          <p className="mt-1 max-w-md text-[13px] text-[#7f7264]">
            Pilih salah satu hibah di Direktori Hibah atau buat draf proposal baru untuk mulai
            bekerja di Source-Grounded Workspace.
          </p>
          <div className="mt-4 flex gap-2.5">
            <Link
              href="/grants"
              className="rounded-xl border border-[#bdb2a2] bg-[#f5f2eb] px-4 py-2 text-[12.5px] font-semibold text-[#3d3127] hover:bg-[#e9e3d8]"
            >
              Jelajahi Hibah
            </Link>
            <button
              type="button"
              onClick={handleQuickNew}
              className="rounded-xl bg-[#3d3127] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#2c221b]"
            >
              Buat Proposal Baru
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((project) => {
            const filled = project.sections.filter((s) => s.content.trim().length > 20).length;
            const progress = Math.round(
              (filled / Math.max(1, project.sections.length)) * 100
            );
            const totalBudget = project.budget.reduce(
              (acc, b) => acc + b.volume * b.unitCost,
              0
            );
            const dLeft = daysUntil(project.deadline);
            const badgeStyle =
              project.status === "Siap Submit" || project.status === "Submitted"
                ? "bg-[#e6f0e8] text-[#276135]"
                : project.status === "Review"
                ? "bg-[#f6eedf] text-[#946016]"
                : "bg-[#efeae1] text-[#5c5045]";

            return (
              <article
                key={project.id}
                className="editorial-card flex flex-col justify-between p-5 transition hover:border-[#b9ae9c] sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold",
                          badgeStyle
                        )}
                      >
                        {project.status}
                      </span>
                      <span className="text-[11px] font-medium text-[#7f7264]">
                        {project.scheme}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteProject(project.id)}
                      className="rounded-lg p-1.5 text-[#9a8c7c] transition hover:bg-[#f6e3e0] hover:text-[#b83928]"
                      title="Hapus proyek"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <Link href={`/projects/${project.id}`} className="group block">
                    <h2 className="mt-3 text-[18px] font-bold leading-snug text-[#302720] group-hover:text-[#7a6a58]">
                      {project.title}
                    </h2>
                  </Link>
                  <p className="mt-1 text-[12px] font-medium text-[#7f7264]">
                    {project.grantTitle}
                  </p>
                  <p className="mt-2 line-clamp-2 text-[12.5px] text-[#5c5045]">
                    {project.summary}
                  </p>

                  {/* Progress bar */}
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-[11.5px] font-semibold text-[#5c5045]">
                      <span>Kelengkapan Bagian ({filled}/{project.sections.length})</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#e6e0d5]">
                      <div
                        className="h-full rounded-full bg-[#2d703e] transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Quick metadata pills */}
                  <div className="mt-4 flex flex-wrap gap-3 text-[11.5px] text-[#66594c]">
                    <span className="inline-flex items-center gap-1">
                      <Database className="h-3.5 w-3.5 text-[#7a6a58]" />
                      {project.sources.length} sumber
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 text-[#7a6a58]" />
                      RAB {formatRupiah(totalBudget, true)}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-semibold",
                        dLeft <= 14 ? "text-[#b83928]" : "text-[#5c5045]"
                      )}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {formatTanggalID(project.deadline, true)} ({dLeft} hr lagi)
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#e7e1d6] pt-4">
                  <span className="text-[11px] text-[#8a7c6d]">
                    Ketua: {project.leadName}
                  </span>
                  <Link
                    href={`/projects/${project.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#3d3127] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#2c221b]"
                  >
                    Buka Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
