"use client";

import { CheckCircle2, Circle, ShieldCheck } from "lucide-react";
import { ProposalProject } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { CircularProgress } from "@/components/ui/CircularProgress";

export function ComplianceChecker({ project }: { project: ProposalProject }) {
  const { updateProject } = useAppStore();

  const totalCompliance = project.compliance.length;
  const doneCompliance = project.compliance.filter((c) => c.completed).length;
  const compliancePct =
    totalCompliance === 0 ? 0 : Math.round((doneCompliance / totalCompliance) * 100);

  const weightedScore = Math.round(
    project.rubricScores.reduce((acc, r) => acc + (r.score * r.weight) / 100, 0)
  );

  const toggleItem = (id: string) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      compliance: prev.compliance.map((c) =>
        c.id === id ? { ...c, completed: !c.completed } : c
      ),
    }));
  };

  const updateRubricScore = (criterion: string, score: number) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      rubricScores: prev.rubricScores.map((r) =>
        r.criterion === criterion ? { ...r, score } : r
      ),
    }));
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Compliance Checklist */}
      <section className="editorial-card p-5 sm:p-6 lg:col-span-7">
        <div className="flex items-center justify-between gap-3 border-b border-[#e5dfd3] pb-4">
          <div>
            <h2 className="font-serif text-[22px] font-semibold text-[#302720]">
              Compliance &amp; Dokumen Wajib
            </h2>
            <p className="text-[12.5px] text-[#66594c]">
              {doneCompliance} dari {totalCompliance} syarat administrasi terpenuhi.
            </p>
          </div>
          <CircularProgress
            value={compliancePct}
            size={76}
            strokeWidth={5}
            color={compliancePct >= 80 ? "green" : "terracotta"}
          />
        </div>

        <ul className="mt-4 space-y-2.5">
          {project.compliance.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className="flex w-full items-start gap-3 rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-3.5 text-left transition hover:border-[#7a6a58]"
              >
                {item.completed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2d703e]" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#9b8d7e]" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[13px] font-semibold ${
                      item.completed ? "text-[#5c5045] line-through" : "text-[#302720]"
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7f7264]">
                    Kategori: {item.category}
                    {item.note ? ` · ${item.note}` : ""}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Rubric Scorer */}
      <section className="editorial-card p-5 sm:p-6 lg:col-span-5">
        <div className="flex items-center justify-between gap-3 border-b border-[#e5dfd3] pb-4">
          <div>
            <h2 className="font-serif text-[20px] font-semibold text-[#302720]">
              Skor Rubrik Mandiri
            </h2>
            <p className="text-[12px] text-[#66594c]">
              Simulasi kesiapan terhadap kriteria reviewer.
            </p>
          </div>
          <CircularProgress
            value={weightedScore}
            size={76}
            strokeWidth={5}
            color={weightedScore >= 75 ? "green" : "ochre"}
            icon={<ShieldCheck className="h-3.5 w-3.5 text-[#2d703e]" />}
          />
        </div>

        <div className="mt-4 space-y-4">
          {project.rubricScores.map((r) => (
            <div key={r.criterion} className="rounded-2xl bg-[#f5f2eb] p-3.5">
              <div className="flex items-center justify-between text-[12.5px] font-bold text-[#302720]">
                <span>{r.criterion}</span>
                <span className="tabular-nums text-[#7a6a58]">
                  {r.score}/100 ({r.weight}%)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={r.score}
                onChange={(e) => updateRubricScore(r.criterion, Number(e.target.value))}
                className="mt-2 w-full accent-[#3d3127]"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
