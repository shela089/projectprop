"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutList,
  CalendarDays,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  SlidersHorizontal,
  Sparkles,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Grant, GrantScheme, GrantScope, GrantStatus } from "@/lib/types";
import { cn, daysUntil, formatRupiah, formatTanggalID } from "@/lib/utils";

const STATUS_OPTIONS: ("Semua" | GrantStatus)[] = [
  "Semua",
  "Buka",
  "Segera Tutup",
  "Ditutup",
];

const SCHEME_OPTIONS: ("Semua" | GrantScheme)[] = [
  "Semua",
  "Riset Dasar",
  "Riset Terapan",
  "Pengabdian Masyarakat",
  "Kolaborasi Internasional",
  "Seni & Budaya",
];

const SCOPE_OPTIONS: ("Semua" | GrantScope)[] = [
  "Semua",
  "Nasional",
  "Internasional",
];

const FUNDING_OPTIONS = [
  { id: "all", label: "Semua Pagu" },
  { id: "small", label: "≤ Rp250 jt" },
  { id: "medium", label: "Rp250 – Rp750 jt" },
  { id: "large", label: "> Rp750 jt" },
];

export default function GrantsDirectoryPage() {
  const router = useRouter();
  const { grants, searchQuery, setSearchQuery, createProjectFromGrant } = useAppStore();

  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [statusFilter, setStatusFilter] = useState<"Semua" | GrantStatus>("Semua");
  const [schemeFilter, setSchemeFilter] = useState<"Semua" | GrantScheme>("Semua");
  const [scopeFilter, setScopeFilter] = useState<"Semua" | GrantScope>("Semua");
  const [fundingFilter, setFundingFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(grants[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return grants
      .filter((g) => {
        if (statusFilter !== "Semua" && g.status !== statusFilter) return false;
        if (schemeFilter !== "Semua" && g.scheme !== schemeFilter) return false;
        if (scopeFilter !== "Semua" && g.scope !== scopeFilter) return false;
        if (fundingFilter === "small" && g.fundingMax > 250_000_000) return false;
        if (
          fundingFilter === "medium" &&
          (g.fundingMax <= 250_000_000 || g.fundingMax > 750_000_000)
        )
          return false;
        if (fundingFilter === "large" && g.fundingMax <= 750_000_000) return false;
        if (q) {
          const hay = `${g.title} ${g.funder} ${g.field} ${g.scheme} ${g.code}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [grants, statusFilter, schemeFilter, scopeFilter, fundingFilter, searchQuery]);

  const groupedByMonth = useMemo(() => {
    const groups: Record<string, Grant[]> = {};
    filtered.forEach((g) => {
      const d = new Date(g.deadline);
      const label = d.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
      if (!groups[label]) groups[label] = [];
      groups[label].push(g);
    });
    return Object.entries(groups);
  }, [filtered]);

  const handleStartProposal = (grant: Grant) => {
    const project = createProjectFromGrant(grant);
    router.push(`/projects/${project.id}`);
  };

  const resetFilters = () => {
    setStatusFilter("Semua");
    setSchemeFilter("Semua");
    setScopeFilter("Semua");
    setFundingFilter("all");
    setSearchQuery("");
  };

  return (
    <div className="animate-soft-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[#7f7264]">
            Grant Directory &amp; Deadline Radar
          </p>
          <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-tight text-[#302720] sm:text-[31px]">
            Direktori Hibah
          </h1>
          <p className="mt-1 max-w-2xl text-[13px] text-[#5c5045]">
            Telusuri peluang hibah nasional dan internasional, pantau hitung mundur tenggat, cek
            syarat administrasi, lalu mulai draf proposal langsung dari kriteria hibah terpilih.
          </p>
        </div>

        {/* View toggle */}
        <div className="inline-flex rounded-full border border-[#d2c9b9] bg-[#f7f5f0] p-1">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition",
              viewMode === "list"
                ? "bg-[#3d3127] text-white"
                : "text-[#5c5045] hover:text-[#302720]"
            )}
          >
            <LayoutList className="h-3.5 w-3.5" />
            Daftar
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition",
              viewMode === "calendar"
                ? "bg-[#3d3127] text-white"
                : "text-[#5c5045] hover:text-[#302720]"
            )}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Timeline
          </button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="editorial-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#5c5045]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter:
          </span>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "Semua" | GrantStatus)}
            className="h-9 rounded-full border border-[#cfc6b7] bg-[#fcfbf8] px-3.5 text-[12px] font-medium text-[#302720] focus:border-[#7a6a58] focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                Status: {opt}
              </option>
            ))}
          </select>

          <select
            value={schemeFilter}
            onChange={(e) => setSchemeFilter(e.target.value as "Semua" | GrantScheme)}
            className="h-9 rounded-full border border-[#cfc6b7] bg-[#fcfbf8] px-3.5 text-[12px] font-medium text-[#302720] focus:border-[#7a6a58] focus:outline-none"
          >
            {SCHEME_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                Skema: {opt}
              </option>
            ))}
          </select>

          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as "Semua" | GrantScope)}
            className="h-9 rounded-full border border-[#cfc6b7] bg-[#fcfbf8] px-3.5 text-[12px] font-medium text-[#302720] focus:border-[#7a6a58] focus:outline-none"
          >
            {SCOPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                Cakupan: {opt}
              </option>
            ))}
          </select>

          <select
            value={fundingFilter}
            onChange={(e) => setFundingFilter(e.target.value)}
            className="h-9 rounded-full border border-[#cfc6b7] bg-[#fcfbf8] px-3.5 text-[12px] font-medium text-[#302720] focus:border-[#7a6a58] focus:outline-none"
          >
            {FUNDING_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <span className="ml-auto text-[12px] font-medium text-[#7f7264]">
            {filtered.length} hibah ditemukan
          </span>
          {(statusFilter !== "Semua" ||
            schemeFilter !== "Semua" ||
            scopeFilter !== "Semua" ||
            fundingFilter !== "all" ||
            searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full bg-[#e9e3d8] px-3 py-1.5 text-[11.5px] font-semibold text-[#5c5045] hover:bg-[#ded6c8]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="editorial-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <CalendarDays className="h-10 w-10 text-[#9b8d7d]" />
          <h3 className="mt-3 text-[16px] font-bold text-[#302720]">
            Tidak ada hibah yang cocok dengan filter
          </h3>
          <p className="mt-1 max-w-md text-[13px] text-[#7f7264]">
            Coba longgarkan filter status, skema, atau kata kunci pencarian untuk melihat kembali
            daftar pendanaan.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[#3d3127] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#2c221b]"
          >
            Tampilkan Semua Hibah
          </button>
        </div>
      ) : viewMode === "list" ? (
        /* LIST VIEW */
        <div className="space-y-4">
          {filtered.map((grant) => {
            const dLeft = daysUntil(grant.deadline);
            const isExpanded = expandedId === grant.id;
            const statusTone =
              grant.status === "Buka"
                ? "bg-[#e6f0e8] text-[#276135]"
                : grant.status === "Segera Tutup"
                ? "bg-[#f7e7e4] text-[#9e2f20]"
                : "bg-[#e6e1d9] text-[#6d6256]";

            return (
              <article
                key={grant.id}
                className="editorial-card overflow-hidden transition hover:border-[#bfb4a2]"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            statusTone
                          )}
                        >
                          {grant.status}
                        </span>
                        <span className="rounded-full bg-[#efeae1] px-2.5 py-0.5 text-[11px] font-medium text-[#5c5045]">
                          {grant.scope}
                        </span>
                        <span className="rounded-full bg-[#efeae1] px-2.5 py-0.5 text-[11px] font-medium text-[#5c5045]">
                          {grant.scheme}
                        </span>
                        <span className="text-[11px] font-semibold text-[#8a7c6d]">
                          {grant.code}
                        </span>
                      </div>

                      <h2 className="mt-2.5 text-[18px] font-bold leading-snug text-[#302720]">
                        {grant.title}
                      </h2>
                      <p className="mt-0.5 text-[12.5px] font-medium text-[#7f7264]">
                        {grant.funder} · Bidang: {grant.field} · Durasi {grant.durationMonths} bulan
                      </p>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-[#52463b]">
                        {grant.summary}
                      </p>
                    </div>

                    {/* Right meta column */}
                    <div className="flex shrink-0 flex-col items-start gap-2.5 rounded-2xl border border-[#e3dcd0] bg-[#f4f1ea] p-4 lg:w-64 lg:items-end lg:text-right">
                      <div>
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#7f7264]">
                          Rentang Pendanaan
                        </p>
                        <p className="text-[15px] font-bold text-[#302720]">
                          {formatRupiah(grant.fundingMin, true)} – {formatRupiah(grant.fundingMax, true)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                        <Clock
                          className={cn(
                            "h-3.5 w-3.5",
                            grant.status === "Ditutup"
                              ? "text-[#7f7264]"
                              : dLeft <= 14
                              ? "text-[#b83928]"
                              : "text-[#2d703e]"
                          )}
                        />
                        <span
                          className={cn(
                            grant.status === "Ditutup"
                              ? "text-[#7f7264]"
                              : dLeft <= 14
                              ? "text-[#b83928]"
                              : "text-[#2d703e]"
                          )}
                        >
                          {dLeft < 0
                            ? `Ditutup (${formatTanggalID(grant.deadline, true)})`
                            : `${dLeft} hari lagi · ${formatTanggalID(grant.deadline, true)}`}
                        </span>
                      </div>

                      <div className="mt-1 flex w-full flex-col gap-2">
                        <button
                          type="button"
                          disabled={grant.status === "Ditutup"}
                          onClick={() => handleStartProposal(grant)}
                          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#3d3127] px-3.5 text-[12px] font-semibold text-white transition hover:bg-[#2c221b] disabled:cursor-not-allowed disabled:bg-[#c8bfb0] disabled:text-[#665b50]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {grant.status === "Ditutup"
                            ? "Pendaftaran Ditutup"
                            : "Mulai Proposal dari Hibah Ini"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : grant.id)}
                          className="text-[11.5px] font-semibold text-[#6b5c4d] hover:text-[#302720]"
                        >
                          {isExpanded ? "Sembunyikan syarat & rubrik" : "Lihat syarat & rubrik"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Requirements & Rubric */}
                  {isExpanded && (
                    <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#e5dfd3] pt-5 md:grid-cols-2">
                      <div>
                        <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-[#5c5045]">
                          Checklist Syarat Administrasi
                        </h3>
                        <ul className="mt-2.5 space-y-2">
                          {grant.requirements.map((req) => (
                            <li
                              key={req.id}
                              className="flex items-start gap-2 rounded-xl bg-[#f5f2eb] px-3 py-2 text-[12.5px] text-[#3d3127]"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7a6a58]" />
                              <div>
                                <span className="font-medium">{req.label}</span>
                                <span className="ml-1.5 text-[11px] text-[#7f7264]">
                                  ({req.category})
                                </span>
                                {req.note && (
                                  <p className="text-[11px] text-[#b0741f]">{req.note}</p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-[#5c5045]">
                          Bobot Penilaian &amp; Prioritas
                        </h3>
                        <div className="mt-2.5 space-y-2">
                          {grant.rubricHighlights.map((r) => (
                            <div
                              key={r.criterion}
                              className="rounded-xl bg-[#f5f2eb] px-3 py-2"
                            >
                              <div className="flex items-center justify-between text-[12px] font-semibold text-[#302720]">
                                <span>{r.criterion}</span>
                                <span>{r.weight}%</span>
                              </div>
                              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#dfd8cb]">
                                <div
                                  className="h-full rounded-full bg-[#7a6a58]"
                                  style={{ width: `${r.weight}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        {grant.officialUrl && (
                          <a
                            href={grant.officialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[#6b5c4d] hover:text-[#302720]"
                          >
                            Portal Resmi Pemberi Hibah
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* CALENDAR / TIMELINE VIEW */
        <div className="space-y-6">
          {groupedByMonth.map(([monthLabel, items]) => (
            <section key={monthLabel} className="editorial-card p-5 sm:p-6">
              <h2 className="mb-4 font-serif text-[20px] font-semibold capitalize text-[#302720]">
                {monthLabel}
              </h2>
              <div className="relative space-y-3 border-l-2 border-[#d4cbbe] pl-5">
                {items.map((grant) => {
                  const dLeft = daysUntil(grant.deadline);
                  return (
                    <div
                      key={grant.id}
                      className="relative flex flex-col justify-between gap-3 rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-4 sm:flex-row sm:items-center"
                    >
                      <span
                        className={cn(
                          "absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 border-[#fcfbf8]",
                          grant.status === "Segera Tutup"
                            ? "bg-[#b83928]"
                            : grant.status === "Buka"
                            ? "bg-[#2d703e]"
                            : "bg-[#9c8f80]"
                        )}
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-[#7f7264]">
                          {formatTanggalID(grant.deadline)} ·{" "}
                          {dLeft >= 0 ? `${dLeft} hari lagi` : "Selesai"}
                        </p>
                        <h3 className="mt-0.5 text-[15px] font-bold text-[#302720]">
                          {grant.title}
                        </h3>
                        <p className="text-[12px] text-[#5c5045]">
                          {grant.funder} · {grant.scheme} · Pagu s.d.{" "}
                          {formatRupiah(grant.fundingMax, true)}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={grant.status === "Ditutup"}
                        onClick={() => handleStartProposal(grant)}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-xl bg-[#3d3127] px-3.5 text-[12px] font-semibold text-white hover:bg-[#2c221b] disabled:cursor-not-allowed disabled:bg-[#c8bfb0] disabled:text-[#665b50]"
                      >
                        {grant.status === "Ditutup" ? "Ditutup" : "Mulai Proposal"}
                        {grant.status !== "Ditutup" && <ArrowUpRight className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
