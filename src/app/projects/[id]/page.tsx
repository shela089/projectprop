"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  FileEdit,
  Wallet,
  GanttChartSquare,
  ShieldCheck,
  Users,
  Download,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ProjectStatus } from "@/lib/types";
import { cn, daysUntil, formatTanggalID } from "@/lib/utils";
import { ProposalEditor } from "@/components/workspace/ProposalEditor";
import { RabBuilder } from "@/components/workspace/RabBuilder";
import { TimelineGantt } from "@/components/workspace/TimelineGantt";
import { ComplianceChecker } from "@/components/workspace/ComplianceChecker";
import { PartnersTracker } from "@/components/workspace/PartnersTracker";
import { ExportCenter } from "@/components/workspace/ExportCenter";

type WorkspaceTab =
  | "editor"
  | "rab"
  | "timeline"
  | "compliance"
  | "partners"
  | "export";

const TABS: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "editor", label: "Editor & Sumber", icon: FileEdit },
  { id: "rab", label: "RAB & Anggaran", icon: Wallet },
  { id: "timeline", label: "Timeline / Gantt", icon: GanttChartSquare },
  { id: "compliance", label: "Compliance & Rubrik", icon: ShieldCheck },
  { id: "partners", label: "Mitra & Konsorsium", icon: Users },
  { id: "export", label: "Export Center", icon: Download },
];

const STATUS_LIST: ProjectStatus[] = ["Draft", "Review", "Siap Submit", "Submitted"];

export default function ProjectWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { projects, updateProject, pushToast } = useAppStore();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("editor");

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="editorial-card flex flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="font-serif text-[22px] font-semibold text-[#302720]">
          Proyek tidak ditemukan
        </h1>
        <p className="mt-1 text-[13px] text-[#7f7264]">
          Proyek mungkin telah dihapus atau tautan tidak sesuai.
        </p>
        <Link
          href="/projects"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#3d3127] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Proyek Saya
        </Link>
      </div>
    );
  }

  const dLeft = daysUntil(project.deadline);
  const filledCount = project.sections.filter((s) => s.content.trim().length > 20).length;
  const pctComplete = Math.round(
    (filledCount / Math.max(1, project.sections.length)) * 100
  );

  return (
    <div className="animate-soft-in space-y-5">
      {/* Workspace Header */}
      <div className="editorial-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#6b5c4d] hover:text-[#302720]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Semua Proyek
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold",
                dLeft <= 14
                  ? "bg-[#f7e7e4] text-[#9e2f20]"
                  : "bg-[#e6f0e8] text-[#276135]"
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTanggalID(project.deadline, true)} ({dLeft >= 0 ? `${dLeft} hr lagi` : "Tutup"})
            </span>

            <select
              value={project.status}
              onChange={(e) => {
                const next = e.target.value as ProjectStatus;
                updateProject(project.id, (prev) => ({ ...prev, status: next }));
                pushToast({
                  title: `Status diubah ke "${next}"`,
                  variant: "success",
                });
              }}
              className="h-8 rounded-full border border-[#c7bcae] bg-[#fcfbf8] px-3 text-[11.5px] font-bold text-[#302720] focus:border-[#7a6a58] focus:outline-none"
            >
              {STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <textarea
          rows={2}
          value={project.title}
          onChange={(e) =>
            updateProject(project.id, (prev) => ({ ...prev, title: e.target.value }))
          }
          className="mt-3 w-full resize-none bg-transparent font-serif text-[21px] font-semibold leading-snug text-[#302720] focus:outline-none sm:text-[24px]"
          aria-label="Judul proyek proposal"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#66594c]">
          <p>
            <strong>{project.grantTitle}</strong> · {project.scheme} · Ketua: {project.leadName}
          </p>
          <span className="font-semibold text-[#302720]">
            Progres Bagian: {filledCount}/{project.sections.length} ({pctComplete}%)
          </span>
        </div>

        {/* Workspace Module Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition",
                  active
                    ? "bg-[#3d3127] text-white shadow-xs"
                    : "border border-[#d8d0c2] bg-[#f4f1ea] text-[#5c5045] hover:bg-[#e8e1d5]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="animate-soft-in">
        {activeTab === "editor" && <ProposalEditor project={project} />}
        {activeTab === "rab" && <RabBuilder project={project} />}
        {activeTab === "timeline" && <TimelineGantt project={project} />}
        {activeTab === "compliance" && <ComplianceChecker project={project} />}
        {activeTab === "partners" && <PartnersTracker project={project} />}
        {activeTab === "export" && <ExportCenter project={project} />}
      </div>
    </div>
  );
}
