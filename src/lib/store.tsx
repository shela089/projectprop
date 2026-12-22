"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Grant,
  ProposalProject,
  ProposalSection,
  ProposalTemplate,
  ToastMessage,
} from "./types";
import { SEED_GRANTS, SEED_PROJECTS, SEED_TEMPLATES } from "./seed";
import { uid } from "./utils";

const STORAGE_KEY = "grantforge_hibahstudio_state_v1";

interface PersistedState {
  grants: Grant[];
  templates: ProposalTemplate[];
  projects: ProposalProject[];
}

interface AppContextValue {
  grants: Grant[];
  templates: ProposalTemplate[];
  projects: ProposalProject[];
  hydrated: boolean;
  autosaveStatus: "saved" | "saving";
  lastSavedAt: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;

  // Actions
  createProjectFromGrant: (grant: Grant, templateId?: string) => ProposalProject;
  updateProject: (projectId: string, updater: (prev: ProposalProject) => ProposalProject) => void;
  deleteProject: (projectId: string) => void;
  duplicateTemplate: (templateId: string) => ProposalTemplate | null;
  updateTemplate: (templateId: string, updater: (prev: ProposalTemplate) => ProposalTemplate) => void;
  resetSeedData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [grants, setGrants] = useState<Grant[]>(SEED_GRANTS);
  const [templates, setTemplates] = useState<ProposalTemplate[]>(SEED_TEMPLATES);
  const [projects, setProjects] = useState<ProposalProject[]>(SEED_PROJECTS);
  const [hydrated, setHydrated] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<"saved" | "saving">("saved");
  const [lastSavedAt, setLastSavedAt] = useState<string>("Baru saja");
  const [searchQuery, setSearchQuery] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = uid("toast");
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Hydrate from localStorage on client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.grants) && parsed.grants.length > 0) setGrants(parsed.grants);
        if (Array.isArray(parsed.templates) && parsed.templates.length > 0) setTemplates(parsed.templates);
        if (Array.isArray(parsed.projects) && parsed.projects.length > 0) setProjects(parsed.projects);
      }
    } catch {
      // Fallback gracefully to seed data
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes with smooth autosave indicator
  useEffect(() => {
    if (!hydrated) return;
    setAutosaveStatus("saving");
    const timer = setTimeout(() => {
      try {
        const payload: PersistedState = { grants, templates, projects };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        const now = new Date();
        setLastSavedAt(
          `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
        );
      } catch {
        // Ignore storage quota errors
      }
      setAutosaveStatus("saved");
    }, 450);
    return () => clearTimeout(timer);
  }, [grants, templates, projects, hydrated]);

  const createProjectFromGrant = useCallback(
    (grant: Grant, templateId?: string): ProposalProject => {
      const tpl =
        templates.find((t) => t.id === (templateId ?? grant.recommendedTemplateId)) ??
        templates[0];

      const sections: ProposalSection[] = tpl.sections.map((s) => ({
        id: s.id,
        title: s.title,
        guidance: s.guidance,
        maxWords: s.maxWords,
        required: s.required,
        content: "",
        citations: [],
        needsVerification: false,
        snapshots: [],
      }));

      const newProject: ProposalProject = {
        id: uid("proj"),
        title: `Proposal ${grant.title}`,
        grantId: grant.id,
        grantTitle: grant.title,
        templateId: tpl.id,
        scheme: grant.scheme,
        status: "Draft",
        deadline: grant.deadline,
        durationMonths: grant.durationMonths,
        fundingCeiling: grant.fundingMax,
        leadName: "Dr. Ratna Wijaya",
        institution: "Universitas Diponegoro",
        summary: `Disusun dari skema ${grant.code} (${grant.funder}) menggunakan template ${tpl.name}.`,
        updatedAt: new Date().toISOString(),
        sources: [],
        sections,
        budget: [
          {
            id: uid("bud"),
            category: "Honorarium",
            item: "Honorarium tim peneliti & asisten",
            volume: Math.min(grant.durationMonths, 12),
            unit: "OB",
            unitCost: Math.round((grant.fundingMax * 0.2) / Math.max(1, grant.durationMonths)),
          },
          {
            id: uid("bud"),
            category: "Bahan & Alat",
            item: "Pengadaan bahan habis pakai & perangkat utama",
            volume: 1,
            unit: "paket",
            unitCost: Math.round(grant.fundingMax * 0.35),
          },
        ],
        workplan: [
          {
            id: uid("wp"),
            phase: "Persiapan & Studi Baseline",
            deliverable: "Instrumen & data awal tervalidasi",
            startMonth: 1,
            endMonth: Math.max(2, Math.round(grant.durationMonths * 0.25)),
            pic: "Dr. Ratna Wijaya",
            progress: 0,
          },
          {
            id: uid("wp"),
            phase: "Pelaksanaan Riset / Program Inti",
            deliverable: "Prototipe / intervensi lapangan",
            startMonth: Math.max(2, Math.round(grant.durationMonths * 0.25)),
            endMonth: Math.max(4, Math.round(grant.durationMonths * 0.75)),
            pic: "Tim Peneliti",
            progress: 0,
          },
          {
            id: uid("wp"),
            phase: "Evaluasi, Diseminasi & Pelaporan",
            deliverable: "Luaran wajib & laporan akhir",
            startMonth: Math.max(5, Math.round(grant.durationMonths * 0.75)),
            endMonth: grant.durationMonths,
            pic: "Dr. Ratna Wijaya",
            progress: 0,
          },
        ],
        compliance: grant.requirements.map((r) => ({
          id: uid("cmp"),
          label: r.label,
          category:
            r.category === "Mitra"
              ? "Mitra"
              : r.category === "Legalitas"
              ? "Legalitas"
              : r.category === "Dokumen Teknis"
              ? "Substansi"
              : "Administrasi",
          required: r.required,
          completed: false,
          note: r.note,
        })),
        partners: [],
        rubricScores: grant.rubricHighlights.map((r) => ({
          criterion: r.criterion,
          weight: r.weight,
          score: 0,
        })),
      };

      setProjects((prev) => [newProject, ...prev]);
      pushToast({
        title: "Proyek proposal berhasil dibuat",
        description: `Terhubung ke ${grant.code} dengan tenggat ${grant.deadline}.`,
        variant: "success",
      });
      return newProject;
    },
    [templates, pushToast]
  );

  const updateProject = useCallback(
    (projectId: string, updater: (prev: ProposalProject) => ProposalProject) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...updater(p), updatedAt: new Date().toISOString() }
            : p
        )
      );
    },
    []
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      pushToast({
        title: "Proyek dihapus",
        variant: "default",
      });
    },
    [pushToast]
  );

  const duplicateTemplate = useCallback(
    (templateId: string): ProposalTemplate | null => {
      const source = templates.find((t) => t.id === templateId);
      if (!source) return null;
      const copy: ProposalTemplate = {
        ...source,
        id: uid("tpl"),
        name: `${source.name} (Salinan)`,
        badge: "Kustom",
        isCustom: true,
        updatedAt: new Date().toISOString(),
        sections: source.sections.map((s) => ({ ...s, id: uid("sec") })),
        rubric: source.rubric.map((r) => ({ ...r, id: uid("rub") })),
      };
      setTemplates((prev) => [copy, ...prev]);
      pushToast({
        title: "Template berhasil diduplikasi",
        description: `"${copy.name}" siap dikustomisasi.`,
        variant: "success",
      });
      return copy;
    },
    [templates, pushToast]
  );

  const updateTemplate = useCallback(
    (templateId: string, updater: (prev: ProposalTemplate) => ProposalTemplate) => {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === templateId
            ? { ...updater(t), updatedAt: new Date().toISOString() }
            : t
        )
      );
    },
    []
  );

  const resetSeedData = useCallback(() => {
    setGrants(SEED_GRANTS);
    setTemplates(SEED_TEMPLATES);
    setProjects(SEED_PROJECTS);
    localStorage.removeItem(STORAGE_KEY);
    pushToast({
      title: "Data awal dipulihkan",
      description: "Seluruh contoh hibah, template, dan proyek telah di-reset.",
      variant: "default",
    });
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        grants,
        templates,
        projects,
        hydrated,
        autosaveStatus,
        lastSavedAt,
        searchQuery,
        setSearchQuery,
        toasts,
        pushToast,
        dismissToast,
        createProjectFromGrant,
        updateProject,
        deleteProject,
        duplicateTemplate,
        updateTemplate,
        resetSeedData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppProvider");
  return ctx;
}
