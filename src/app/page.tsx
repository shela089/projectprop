"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  GripVertical,
  ArrowRight,
  FileCheck2,
  AlertCircle,
  BookOpen,
  Sparkles,
  CalendarClock,
  FolderKanban,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  cn,
  daysUntil,
  formatRupiah,
  formatTanggalID,
} from "@/lib/utils";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { MiniCalendar } from "@/components/ui/MiniCalendar";

export default function DashboardPage() {
  const router = useRouter();
  const { grants, projects, createProjectFromGrant } = useAppStore();

  const urgentGrants = useMemo(
    () =>
      grants
        .filter((g) => g.status !== "Ditutup")
        .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()),
    [grants]
  );

  // Aggregate readiness metrics for the bottom circular rings
  const stats = useMemo(() => {
    let totalSections = 0;
    let filledSections = 0;
    let flaggedSections = 0;
    let totalCompliance = 0;
    let doneCompliance = 0;
    let activeSources = 0;

    projects.forEach((p) => {
      totalSections += p.sections.length;
      filledSections += p.sections.filter((s) => s.content.trim().length > 20).length;
      flaggedSections += p.sections.filter((s) => s.needsVerification).length;
      totalCompliance += p.compliance.length;
      doneCompliance += p.compliance.filter((c) => c.completed).length;
      activeSources += p.sources.filter((s) => s.activeForGrounding).length;
    });

    const readinessPct =
      totalSections + totalCompliance === 0
        ? 0
        : Math.round(
            ((filledSections + doneCompliance) / (totalSections + totalCompliance)) * 100
          );

    const attentionPct = Math.max(0, 100 - readinessPct);

    return {
      totalSections,
      filledSections,
      flaggedSections,
      doneCompliance,
      totalCompliance,
      activeSources,
      readinessPct,
      attentionPct,
    };
  }, [projects]);

  // Build timeline items blending completed compliance + upcoming grant deadlines
  const timelineItems = useMemo(() => {
    const items: {
      id: string;
      title: string;
      dateLabel: string;
      completed: boolean;
      highlight: boolean;
      href: string;
      group: "soon" | "next";
    }[] = [
      {
        id: "tl-1",
        title: "Unggah data BMKG & catatan Blora",
        dateLabel: "Selesai",
        completed: true,
        highlight: false,
        href: "/projects/proj-iklim-padi",
        group: "soon",
      },
      {
        id: "tl-2",
        title: "CV & Rekomendasi Lembaga siap",
        dateLabel: "Selesai",
        completed: true,
        highlight: false,
        href: "/projects/proj-iklim-padi",
        group: "soon",
      },
      {
        id: "tl-3",
        title: "Draf Latar Belakang Tervalidasi",
        dateLabel: "Selesai",
        completed: true,
        highlight: false,
        href: "/projects/proj-iklim-padi",
        group: "soon",
      },
    ];

    urgentGrants.slice(0, 4).forEach((g, idx) => {
      const dLeft = daysUntil(g.deadline);
      items.push({
        id: `tl-g-${g.id}`,
        title: `${g.code} · ${g.funder}`,
        dateLabel: dLeft >= 0 ? `${dLeft} hr lagi` : "Tutup",
        completed: false,
        highlight: idx < 2,
        href: "/grants",
        group: idx < 3 ? "soon" : "next",
      });
    });

    return items;
  }, [urgentGrants]);

  const highlightDays: Record<number, "urgent" | "open"> = {
    29: "urgent",
  };

  return (
    <div className="animate-soft-in grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT COLUMN: Today's Timeline (Inspired directly by reference) */}
      <section className="flex flex-col lg:col-span-4">
        <div className="mb-4">
          <p className="text-[12px] font-medium text-[#7f7264]">
            22 Desember 2026
          </p>
          <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-tight text-[#302720] sm:text-[31px]">
            Linimasa Hibah
          </h1>
        </div>

        <div className="editorial-card flex flex-1 flex-col p-4 sm:p-5">
          <div className="warm-scroll max-h-[380px] space-y-2.5 overflow-y-auto pr-1.5">
            {timelineItems
              .filter((item) => item.group === "soon")
              .map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-[12.5px] transition-all",
                    item.highlight
                      ? "border-[1.8px] border-[#302720] bg-[#fcfbf8] font-semibold text-[#302720] shadow-xs hover:translate-x-0.5"
                      : "bg-[#f0ece4]/85 font-medium text-[#5c5045] hover:bg-[#e7e1d7]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#9c8f80]" />
                    <span className="truncate">{item.title}</span>
                    {item.completed && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#2d703e]" strokeWidth={2.5} />
                    )}
                  </div>
                  <span
                    className={cn(
                      "shrink-0 text-[11px] font-semibold tabular-nums",
                      item.completed
                        ? "text-[#7f7264]"
                        : item.highlight
                        ? "text-[#b83928]"
                        : "text-[#5c5045]"
                    )}
                  >
                    {item.dateLabel}
                  </span>
                </Link>
              ))}

            <div className="py-1.5 text-center text-[11px] font-medium text-[#928577]">
              Agenda Bulan Depan
            </div>

            {timelineItems
              .filter((item) => item.group === "next")
              .map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between gap-2 rounded-full bg-[#f0ece4]/60 px-3.5 py-2.5 text-[12.5px] font-medium text-[#6f6255] transition hover:bg-[#e8e2d8]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#aba092]" />
                    <span className="truncate">{item.title}</span>
                  </div>
                  <span className="shrink-0 text-[11px] tabular-nums text-[#7f7264]">
                    {item.dateLabel}
                  </span>
                </Link>
              ))}
          </div>
        </div>

        {/* Two stacked centered CTAs matching reference */}
        <div className="mt-5 flex flex-col items-center gap-2.5">
          <Link
            href="/projects"
            className="inline-flex h-10 w-full max-w-[240px] items-center justify-center rounded-xl border border-[#bdb2a2] bg-[#efebe3] px-5 text-[12.5px] font-semibold text-[#3d3127] transition hover:bg-[#e5dfd4]"
          >
            Atur Proyek Proposal
          </Link>
          <Link
            href="/grants"
            className="inline-flex h-10 w-full max-w-[240px] items-center justify-center gap-1.5 rounded-xl bg-[#3d3127] px-5 text-[12.5px] font-semibold text-[#fcfbf8] shadow-sm transition hover:bg-[#2c221b]"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Lihat Kalender Hibah
          </Link>
        </div>
      </section>

      {/* RIGHT COLUMN: Hero Brief + Calendar + Active Projects Strip + Readiness Rings */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        {/* Top Row: Brief Hero Card + Mini Calendar */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          {/* Brief Hari Ini card */}
          <div className="editorial-card relative overflow-hidden bg-[#ece7dc] sm:col-span-8">
            {/* Terracotta bookmark ribbon */}
            <div className="absolute left-[46%] top-0 z-10 hidden h-8 w-3.5 bg-[#d15c4f] sm:block">
              <div
                className="absolute bottom-0 left-0 right-0 h-2.5 bg-[#ece7dc]"
                style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }}
              />
            </div>

            <div className="grid h-full grid-cols-1 sm:grid-cols-12">
              <div className="relative z-10 flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                <div>
                  <h2 className="font-serif text-[22px] font-semibold tracking-tight text-[#302720]">
                    Brief Hari Ini
                  </h2>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#52463b]">
                    Terdapat <strong>{urgentGrants.filter((g) => daysUntil(g.deadline) <= 14).length} hibah</strong>{" "}
                    yang segera ditutup dalam 14 hari ke depan. Proyek{" "}
                    <strong>RIIM Ketahanan Pangan</strong> masih memiliki{" "}
                    <strong>{stats.flaggedSections} bagian</strong> yang menunggu verifikasi sitasi sumber.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <Link
                    href={projects[0] ? `/projects/${projects[0].id}` : "/projects"}
                    className="inline-flex h-9 items-center justify-center rounded-xl bg-[#7b6c5b] px-4 text-[12px] font-semibold text-white transition hover:bg-[#665849]"
                  >
                    Buka Workspace
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (urgentGrants[0]) {
                        const created = createProjectFromGrant(urgentGrants[0]);
                        router.push(`/projects/${created.id}`);
                      }
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#c5baa9] bg-[#fcfbf8]/80 px-3.5 text-[12px] font-semibold text-[#3d3127] transition hover:bg-[#fcfbf8]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#b0741f]" />
                    Draf Cepat
                  </button>
                </div>
              </div>

              <div className="relative hidden sm:col-span-5 sm:block">
                <img
                  src="/images/brief-illustration.jpg"
                  alt="Ilustrasi peneliti membaca catatan riset"
                  className="h-full w-full object-cover object-right"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#ece7dc] to-transparent" />
              </div>
            </div>
          </div>

          {/* Mini Calendar */}
          <div className="sm:col-span-4">
            <MiniCalendar
              year={2026}
              month={11}
              selectedDay={22}
              highlightDays={highlightDays}
              title="Desember, 2026"
              onSelectDay={() => router.push("/grants")}
            />
          </div>
        </div>

        {/* Middle Row: Proyek & Hibah Prioritas Strip */}
        <section className="editorial-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-bold tracking-tight text-[#302720]">
                Proyek &amp; Radar Skema
                <span className="ml-2 text-[12px] font-normal text-[#87796a]">
                  {projects.length} proyek aktif · {urgentGrants.length} hibah terbuka
                </span>
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6b5c4d] hover:text-[#302720]"
            >
              Semua Proyek <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="warm-scroll flex gap-3 overflow-x-auto pb-1.5">
            {projects.map((p) => {
              const filled = p.sections.filter((s) => s.content.trim().length > 20).length;
              const pct = Math.round((filled / Math.max(1, p.sections.length)) * 100);
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="group flex min-w-[180px] max-w-[205px] shrink-0 flex-col justify-between rounded-2xl border-[1.6px] border-[#3d3127]/85 bg-[#fcfbf8] p-3.5 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#3d3127] px-2 py-0.5 text-[9.5px] font-semibold text-[#fcfbf8]">
                      {p.status}
                    </span>
                    <div className="mt-2.5 flex items-center gap-2 text-[#5c5045]">
                      <FolderKanban className="h-4 w-4 text-[#7a6a58]" />
                      <span className="text-[11px] font-medium">{pct}% lengkap</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[12.5px] font-bold leading-snug text-[#302720] group-hover:text-[#7a6a58]">
                      {p.title}
                    </p>
                  </div>
                  <p className="mt-3 text-[11px] font-medium text-[#7f7264]">
                    Tenggat {formatTanggalID(p.deadline, true)}
                  </p>
                </Link>
              );
            })}

            {urgentGrants.slice(0, 3).map((g) => {
              const urgent = daysUntil(g.deadline) <= 14;
              return (
                <Link
                  key={g.id}
                  href="/grants"
                  className="group flex min-w-[175px] max-w-[195px] shrink-0 flex-col justify-between rounded-2xl border border-[#dfd8cb] bg-[#ece7dc]/75 p-3.5 transition hover:-translate-y-0.5 hover:border-[#7a6a58] hover:bg-[#f7f5f0]"
                >
                  <div>
                    <span
                      className={cn(
                        "inline-block rounded-full px-2 py-0.5 text-[9.5px] font-semibold",
                        urgent
                          ? "bg-[#b83928] text-white"
                          : "bg-[#2d703e] text-white"
                      )}
                    >
                      {g.status}
                    </span>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[#5c5045]">
                      <BookOpen className="h-4 w-4 text-[#7a6a58]" />
                      <span className="text-[11px] font-medium">{g.scope}</span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[12.5px] font-bold leading-snug text-[#302720]">
                      {g.title}
                    </p>
                  </div>
                  <p className="mt-3 text-[11px] font-medium text-[#7f7264]">
                    s.d. {formatRupiah(g.fundingMax, true)}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Bottom Row: Readiness & Verification Circular Progress Rings */}
        <section className="editorial-card flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="max-w-md">
            <h2 className="text-[17px] font-bold tracking-tight text-[#302720]">
              Kesiapan &amp; Verifikasi Draf
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#5c5045]">
              {stats.filledSections} dari {stats.totalSections} bagian proposal telah terisi dengan{" "}
              <strong>{stats.activeSources} sumber aktif</strong> di Source Vault. Checklist administrasi
              selesai {stats.doneCompliance}/{stats.totalCompliance} item.
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-[11.5px] font-medium text-[#6f6255]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2d703e]" />
                Kesiapan Dokumen
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#b83928]" />
                Butuh Verifikasi / Lengkapi
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5 sm:gap-7">
            <CircularProgress
              value={stats.readinessPct}
              color="green"
              size={104}
              strokeWidth={6}
              icon={<FileCheck2 className="h-4 w-4 text-[#2d703e]" />}
              sublabel="Siap"
            />
            <CircularProgress
              value={stats.attentionPct}
              color="terracotta"
              size={104}
              strokeWidth={6}
              icon={<AlertCircle className="h-4 w-4 text-[#b83928]" />}
              sublabel="Cek"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
