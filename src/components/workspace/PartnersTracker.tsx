"use client";

import { useState } from "react";
import { Building2, Mail, Plus, Trash2 } from "lucide-react";
import { PartnerItem, ProposalProject } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { cn, uid } from "@/lib/utils";

export function PartnersTracker({ project }: { project: ProposalProject }) {
  const { updateProject, pushToast } = useAppStore();
  const [institution, setInstitution] = useState("");
  const [country, setCountry] = useState("Indonesia");
  const [role, setRole] = useState("Mitra Riset");
  const [picName, setPicName] = useState("");
  const [picEmail, setPicEmail] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !picName.trim()) return;
    const partner: PartnerItem = {
      id: uid("par"),
      institution: institution.trim(),
      country: country.trim() || "Indonesia",
      role: role.trim() || "Mitra",
      picName: picName.trim(),
      picEmail: picEmail.trim() || "-",
      mouStatus: "Draft",
      loaStatus: "Belum Ada",
      recommendationStatus: "Belum Ada",
    };
    updateProject(project.id, (prev) => ({
      ...prev,
      partners: [...prev.partners, partner],
    }));
    setInstitution("");
    setPicName("");
    setPicEmail("");
    pushToast({ title: "Mitra konsorsium ditambahkan", variant: "success" });
  };

  const cycleField = (
    partnerId: string,
    field: "mouStatus" | "loaStatus" | "recommendationStatus"
  ) => {
    const order = {
      mouStatus: ["Draft", "Menunggu TTD", "Aktif"] as const,
      loaStatus: ["Belum Ada", "Diminta", "Tersedia"] as const,
      recommendationStatus: ["Belum Ada", "Proses", "Siap"] as const,
    };
    updateProject(project.id, (prev) => ({
      ...prev,
      partners: prev.partners.map((p) => {
        if (p.id !== partnerId) return p;
        const list = order[field];
        const next = list[(list.indexOf(p[field] as never) + 1) % list.length];
        return { ...p, [field]: next };
      }),
    }));
  };

  const handleDelete = (id: string) => {
    updateProject(project.id, (prev) => ({
      ...prev,
      partners: prev.partners.filter((p) => p.id !== id),
    }));
  };

  const pillTone = (val: string) =>
    val === "Aktif" || val === "Tersedia" || val === "Siap"
      ? "bg-[#e6f0e8] text-[#276135]"
      : val === "Menunggu TTD" || val === "Diminta" || val === "Proses"
      ? "bg-[#f6eedf] text-[#946016]"
      : "bg-[#ebe5da] text-[#66594c]";

  return (
    <section className="editorial-card space-y-5 p-5 sm:p-6">
      <div>
        <h2 className="font-serif text-[22px] font-semibold text-[#302720]">
          Konsorsium &amp; Mitra Tracker
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[#66594c]">
          Klik badge status MoU/LOA atau Surat Rekomendasi untuk memperbarui progres mitra.
        </p>
      </div>

      {project.partners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c7bcae] bg-[#f5f2eb] p-8 text-center">
          <Building2 className="mx-auto h-8 w-8 text-[#9c8e7e]" />
          <p className="mt-2 text-[13px] font-semibold text-[#302720]">
            Belum ada mitra tercatat
          </p>
          <p className="mt-1 text-[12px] text-[#7f7264]">
            Tambahkan institusi mitra, PIC, serta status MoU/LOA di formulir bawah.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {project.partners.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-[#e3dcd0] bg-[#f7f5f0] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[14.5px] font-bold text-[#302720]">
                    {p.institution}
                  </p>
                  <p className="text-[11.5px] text-[#7f7264]">
                    {p.role} · {p.country}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  className="rounded-lg p-1 text-[#9a8c7c] hover:text-[#b83928]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2.5 text-[12px] text-[#52463b]">
                <p className="font-semibold">PIC: {p.picName}</p>
                <p className="inline-flex items-center gap-1 text-[#7f7264]">
                  <Mail className="h-3 w-3" />
                  {p.picEmail}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => cycleField(p.id, "mouStatus")}
                  className={cn("rounded-full px-2.5 py-1 text-[10.5px] font-semibold", pillTone(p.mouStatus))}
                >
                  MoU: {p.mouStatus}
                </button>
                <button
                  type="button"
                  onClick={() => cycleField(p.id, "loaStatus")}
                  className={cn("rounded-full px-2.5 py-1 text-[10.5px] font-semibold", pillTone(p.loaStatus))}
                >
                  LOA: {p.loaStatus}
                </button>
                <button
                  type="button"
                  onClick={() => cycleField(p.id, "recommendationStatus")}
                  className={cn("rounded-full px-2.5 py-1 text-[10.5px] font-semibold", pillTone(p.recommendationStatus))}
                >
                  Rekomendasi: {p.recommendationStatus}
                </button>
              </div>
              {p.notes && (
                <p className="mt-2.5 rounded-xl bg-[#efebe2] px-3 py-2 text-[11px] text-[#5c5045]">
                  {p.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add partner form */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-dashed border-[#c7bcae] bg-[#f4f1ea]/80 p-3.5 sm:grid-cols-12"
      >
        <input
          type="text"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          placeholder="Nama institusi mitra"
          required
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-3"
        />
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="Negara"
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-2"
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Peran"
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-2"
        />
        <input
          type="text"
          value={picName}
          onChange={(e) => setPicName(e.target.value)}
          placeholder="Nama PIC"
          required
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-2"
        />
        <input
          type="email"
          value={picEmail}
          onChange={(e) => setPicEmail(e.target.value)}
          placeholder="Email PIC"
          className="h-9 rounded-xl border border-[#cfc6b7] bg-[#fcfbf8] px-3 text-[12px] sm:col-span-2"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center rounded-xl bg-[#3d3127] text-[12px] font-semibold text-white hover:bg-[#2c221b] sm:col-span-1"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
