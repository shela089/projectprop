"use client";

import { useState } from "react";
import { Plus, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { BudgetCategory, BudgetItem, ProposalProject } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { cn, formatRupiah, uid } from "@/lib/utils";

const CATEGORIES: BudgetCategory[] = [
  "Honorarium",
  "Bahan & Alat",
  "Perjalanan",
  "Publikasi & Diseminasi",
];

const CAT_COLORS: Record<BudgetCategory, string> = {
  Honorarium: "#3d3127",
  "Bahan & Alat": "#7a6a58",
  Perjalanan: "#b0741f",
  "Publikasi & Diseminasi": "#2d703e",
};

export function RabBuilder({ project }: { project: ProposalProject }) {
  const { updateProject, pushToast } = useAppStore();
  const [category, setCategory] = useState<BudgetCategory>("Bahan & Alat");
  const [item, setItem] = useState("");
  const [volume, setVolume] = useState(1);
  const [unit, setUnit] = useState("paket");
  const [unitCost, setUnitCost] = useState(5_000_000);

  const total = project.budget.reduce((acc, b) => acc + b.volume * b.unitCost, 0);
  const pctUsed = Math.round((total / Math.max(1, project.fundingCeiling)) * 100);
  const overBudget = total > project.fundingCeiling;

  const byCategory = CATEGORIES.map((cat) => {
    const sum = project.budget
      .filter((b) => b.category === cat)
      .reduce((acc, b) => acc + b.volume * b.unitCost, 0);
    const share = total > 0 ? Math.round((sum / total) * 100) : 0;
    return { category: cat, sum, share };
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item.trim()) return;
    const newItem: BudgetItem = {
      id: uid("bud"),
      category,
      item: item.trim(),
      volume: Math.max(1, Number(volume) || 1),
      unit: unit.trim() || "unit",
      unitCost: Math.max(0, Number(unitCost) || 0),
    };
    updateProject(project.id, (prev) => ({
      ...prev,
      budget: [...prev.budget, newItem],
    }));
    setItem("");
    setVolume(1);
    setUnitCost(5_000_000);
    pushToast({ title: "Komponen RAB ditambahkan", variant: "success" });
  };

  const handleDelete = (id: string) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      budget: prev.budget.filter((b) => b.id !== id),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Summary & Cap Validation */}
      <section className="editorial-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-[22px] font-semibold text-[#302720]">
              Rencana Anggaran Biaya (RAB)
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#66594c]">
              Pagu maksimal hibah: <strong>{formatRupiah(project.fundingCeiling)}</strong>
            </p>
          </div>
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5",
              overBudget
                ? "border-[#e3bdb7] bg-[#f9ebe8] text-[#9e2f20]"
                : "border-[#c7ddc9] bg-[#eef5ef] text-[#276135]"
            )}
          >
            {overBudget ? (
              <AlertTriangle className="h-4.5 w-4.5" />
            ) : (
              <CheckCircle2 className="h-4.5 w-4.5" />
            )}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide">
                {overBudget ? "Melebihi Pagu Hibah" : "Dalam Batas Pagu"}
              </p>
              <p className="text-[16px] font-bold">
                {formatRupiah(total)} ({pctUsed}%)
              </p>
            </div>
          </div>
        </div>

        {/* Stacked percentage bar */}
        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-[#e6dfd3]">
          {byCategory.map(
            (c) =>
              c.share > 0 && (
                <div
                  key={c.category}
                  style={{ width: `${c.share}%`, backgroundColor: CAT_COLORS[c.category] }}
                  title={`${c.category}: ${c.share}%`}
                />
              )
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {byCategory.map((c) => (
            <div key={c.category} className="rounded-xl bg-[#f5f2eb] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#66594c]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CAT_COLORS[c.category] }}
                />
                {c.category}
              </div>
              <p className="mt-1 text-[13.5px] font-bold text-[#302720]">
                {formatRupiah(c.sum, true)}
              </p>
              <p className="text-[10.5px] text-[#7f7264]">{c.share}% dari total</p>
            </div>
          ))}
        </div>
      </section>

      {/* Budget table */}
      <section className="editorial-card overflow-hidden p-5 sm:p-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#dfd8cb] text-[11px] font-bold uppercase tracking-wide text-[#7f7264]">
                <th className="pb-2.5 pr-3">Kategori</th>
                <th className="pb-2.5 pr-3">Uraian Komponen</th>
                <th className="pb-2.5 pr-3 text-right">Volume</th>
                <th className="pb-2.5 pr-3 text-right">Harga Satuan</th>
                <th className="pb-2.5 pr-3 text-right">Subtotal</th>
                <th className="pb-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece6db]">
              {project.budget.map((row) => (
                <tr key={row.id} className="hover:bg-[#f7f5f0]">
                  <td className="py-3 pr-3">
                    <span className="rounded-full bg-[#efeae1] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4a3e33]">
                      {row.category}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#302720]">{row.item}</p>
                    {row.note && (
                      <p className="text-[11px] text-[#7f7264]">{row.note}</p>
                    )}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums text-[#5c5045]">
                    {row.volume} {row.unit}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums text-[#5c5045]">
                    {formatRupiah(row.unitCost)}
                  </td>
                  <td className="py-3 pr-3 text-right font-bold tabular-nums text-[#302720]">
                    {formatRupiah(row.volume * row.unitCost)}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(row.id)}
                      className="rounded-lg p-1.5 text-[#9a8c7c] hover:bg-[#f6e3e0] hover:text-[#b83928]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#d4cbbe] font-bold text-[#302720]">
                <td colSpan={4} className="pt-3 text-right text-[13px]">
                  Total Anggaran Usulan
                </td>
                <td className="pt-3 pr-3 text-right text-[14px] tabular-nums">
                  {formatRupiah(total)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Add row form */}
        <form
          onSubmit={handleAdd}
          className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-dashed border-[#c7bcae] bg-[#f4f1ea]/80 p-3.5 sm:grid-cols-12"
        >
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as BudgetCategory)}
            className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-2.5 text-[12px] sm:col-span-3"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            placeholder="Uraian komponen anggaran..."
            required
            className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-4"
          />
          <input
            type="number"
            min={1}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-2.5 text-[12px] sm:col-span-1"
            title="Volume"
          />
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Satuan"
            className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-2.5 text-[12px] sm:col-span-1"
          />
          <input
            type="number"
            min={0}
            step={100000}
            value={unitCost}
            onChange={(e) => setUnitCost(Number(e.target.value))}
            className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-2.5 text-[12px] sm:col-span-2"
            title="Harga satuan (IDR)"
          />
          <button
            type="submit"
            className="inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#3d3127] text-[12px] font-semibold text-white hover:bg-[#2c221b] sm:col-span-1"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </form>
      </section>
    </div>
  );
}
