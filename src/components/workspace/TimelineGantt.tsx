"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ProposalProject, WorkplanPhase } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { uid } from "@/lib/utils";

export function TimelineGantt({ project }: { project: ProposalProject }) {
  const { updateProject, pushToast } = useAppStore();
  const [phase, setPhase] = useState("");
  const [deliverable, setDeliverable] = useState("");
  const [startMonth, setStartMonth] = useState(1);
  const [endMonth, setEndMonth] = useState(Math.min(3, project.durationMonths));
  const [pic, setPic] = useState(project.leadName);

  const months = Array.from({ length: project.durationMonths }, (_, i) => i + 1);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phase.trim()) return;
    const start = Math.max(1, Math.min(project.durationMonths, startMonth));
    const end = Math.max(start, Math.min(project.durationMonths, endMonth));
    const newPhase: WorkplanPhase = {
      id: uid("wp"),
      phase: phase.trim(),
      deliverable: deliverable.trim() || "Laporan capaian fase",
      startMonth: start,
      endMonth: end,
      pic: pic.trim() || project.leadName,
      progress: 0,
    };
    updateProject(project.id, (prev) => ({
      ...prev,
      workplan: [...prev.workplan, newPhase],
    }));
    setPhase("");
    setDeliverable("");
    pushToast({ title: "Fase kerja ditambahkan", variant: "success" });
  };

  const handleProgress = (id: string, value: number) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      workplan: prev.workplan.map((w) => (w.id === id ? { ...w, progress: value } : w)),
    }));
  };

  const handleDelete = (id: string) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      workplan: prev.workplan.filter((w) => w.id !== id),
    }));
  };

  return (
    <section className="editorial-card space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="font-serif text-[22px] font-semibold text-[#302720]">
          Timeline &amp; Gantt Workplan
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#66594c]">
          Sinkron dengan durasi hibah <strong>{project.durationMonths} bulan</strong>.
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[700px] space-y-2.5">
          {/* Header months */}
          <div className="grid grid-cols-12 items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#7f7264]">
            <div className="col-span-4">Fase Kerja &amp; Luaran</div>
            <div className="col-span-6 grid gap-1" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
              {months.map((m) => (
                <div key={m} className="text-center">
                  B{m}
                </div>
              ))}
            </div>
            <div className="col-span-2 text-right">Progres</div>
          </div>

          {project.workplan.map((w) => {
            const leftPct = ((w.startMonth - 1) / project.durationMonths) * 100;
            const widthPct = ((w.endMonth - w.startMonth + 1) / project.durationMonths) * 100;
            return (
              <div
                key={w.id}
                className="grid grid-cols-12 items-center gap-2 rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-3"
              >
                <div className="col-span-4 min-w-0 pr-2">
                  <p className="text-[12.5px] font-bold leading-snug text-[#302720]">
                    {w.phase}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#66594c]">
                    {w.deliverable} · <span className="font-medium">PIC: {w.pic}</span>
                  </p>
                </div>

                <div className="col-span-6 relative h-7 rounded-full bg-[#e6dfd4]">
                  <div
                    className="absolute top-1 bottom-1 overflow-hidden rounded-full bg-[#ad9b84]"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  >
                    <div
                      className="h-full rounded-full bg-[#3d3127] transition-all"
                      style={{ width: `${w.progress}%` }}
                    />
                  </div>
                </div>

                <div className="col-span-2 flex items-center justify-end gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={w.progress}
                    onChange={(e) => handleProgress(w.id, Number(e.target.value))}
                    className="w-14 accent-[#2d703e]"
                  />
                  <span className="w-8 text-right text-[11px] font-bold tabular-nums text-[#302720]">
                    {w.progress}%
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(w.id)}
                    className="rounded p-1 text-[#9a8c7c] hover:text-[#b83928]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add phase form */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-dashed border-[#c7bcae] bg-[#f4f1ea]/80 p-3.5 sm:grid-cols-12"
      >
        <input
          type="text"
          value={phase}
          onChange={(e) => setPhase(e.target.value)}
          placeholder="Nama fase kerja..."
          required
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-3"
        />
        <input
          type="text"
          value={deliverable}
          onChange={(e) => setDeliverable(e.target.value)}
          placeholder="Deliverable / luaran fase..."
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-3"
        />
        <input
          type="text"
          value={pic}
          onChange={(e) => setPic(e.target.value)}
          placeholder="PIC"
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-2"
        />
        <input
          type="number"
          min={1}
          max={project.durationMonths}
          value={startMonth}
          onChange={(e) => setStartMonth(Number(e.target.value))}
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-2 text-[12px] sm:col-span-1"
          title="Bulan mulai"
        />
        <input
          type="number"
          min={1}
          max={project.durationMonths}
          value={endMonth}
          onChange={(e) => setEndMonth(Number(e.target.value))}
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-2 text-[12px] sm:col-span-1"
          title="Bulan selesai"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#3d3127] text-[12px] font-semibold text-white hover:bg-[#2c221b] sm:col-span-2"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Fase
        </button>
      </form>
    </section>
  );
}
