export type GrantScope = "Nasional" | "Internasional";
export type GrantScheme =
  | "Riset Dasar"
  | "Riset Terapan"
  | "Pengabdian Masyarakat"
  | "Kolaborasi Internasional"
  | "Seni & Budaya";

export type GrantStatus = "Buka" | "Segera Tutup" | "Ditutup";

export interface AdminRequirement {
  id: string;
  label: string;
  category: "CV" | "Surat Rekomendasi" | "Mitra" | "Legalitas" | "Dokumen Teknis";
  required: boolean;
  note?: string;
}

export interface Grant {
  id: string;
  code: string;
  title: string;
  funder: string;
  scope: GrantScope;
  scheme: GrantScheme;
  field: string;
  status: GrantStatus;
  deadline: string; // ISO date
  fundingMin: number;
  fundingMax: number;
  durationMonths: number;
  recommendedTemplateId: string;
  summary: string;
  priorities: string[];
  requirements: AdminRequirement[];
  rubricHighlights: { criterion: string; weight: number }[];
  officialUrl?: string;
}

export interface TemplateSection {
  id: string;
  title: string;
  guidance: string;
  maxWords: number;
  required: boolean;
}

export interface RubricItem {
  id: string;
  criterion: string;
  weight: number;
  description: string;
}

export interface ProposalTemplate {
  id: string;
  name: string;
  scheme: GrantScheme;
  badge: string;
  description: string;
  maxPages: number;
  updatedAt: string;
  isCustom?: boolean;
  sections: TemplateSection[];
  rubric: RubricItem[];
}

export type SourceType = "PDF" | "DOCX" | "Catatan Lapangan" | "Tautan Referensi" | "Transkrip/Arsip";
export type IndexingStatus = "Terindeks" | "Memproses" | "Perlu Review";

export interface SourceDocument {
  id: string;
  title: string;
  type: SourceType;
  fileName: string;
  sizeLabel: string;
  uploadedAt: string;
  indexingStatus: IndexingStatus;
  activeForGrounding: boolean;
  tags: string[];
  snippets: string[];
  url?: string;
}

export interface SectionSnapshot {
  id: string;
  label: string;
  createdAt: string;
  content: string;
  wordCount: number;
  author: string;
}

export interface CitationRef {
  sourceId: string;
  sourceTitle: string;
  excerpt: string;
}

export interface ProposalSection {
  id: string;
  title: string;
  guidance: string;
  maxWords: number;
  required: boolean;
  content: string;
  citations: CitationRef[];
  needsVerification: boolean;
  verificationNote?: string;
  lastGeneratedAt?: string;
  snapshots: SectionSnapshot[];
}

export type BudgetCategory = "Honorarium" | "Bahan & Alat" | "Perjalanan" | "Publikasi & Diseminasi";

export interface BudgetItem {
  id: string;
  category: BudgetCategory;
  item: string;
  volume: number;
  unit: string;
  unitCost: number;
  note?: string;
}

export interface WorkplanPhase {
  id: string;
  phase: string;
  deliverable: string;
  startMonth: number; // 1-indexed
  endMonth: number; // 1-indexed
  pic: string;
  progress: number; // 0-100
}

export interface ComplianceItem {
  id: string;
  label: string;
  category: "Administrasi" | "Substansi" | "Legalitas" | "Mitra";
  required: boolean;
  completed: boolean;
  note?: string;
}

export interface PartnerItem {
  id: string;
  institution: string;
  country: string;
  role: string;
  picName: string;
  picEmail: string;
  mouStatus: "Draft" | "Menunggu TTD" | "Aktif";
  loaStatus: "Belum Ada" | "Diminta" | "Tersedia";
  recommendationStatus: "Belum Ada" | "Proses" | "Siap";
  notes?: string;
}

export type ProjectStatus = "Draft" | "Review" | "Siap Submit" | "Submitted";

export interface ProposalProject {
  id: string;
  title: string;
  grantId: string;
  grantTitle: string;
  templateId: string;
  scheme: GrantScheme;
  status: ProjectStatus;
  deadline: string;
  durationMonths: number;
  fundingCeiling: number;
  leadName: string;
  institution: string;
  summary: string;
  updatedAt: string;
  sources: SourceDocument[];
  sections: ProposalSection[];
  budget: BudgetItem[];
  workplan: WorkplanPhase[];
  compliance: ComplianceItem[];
  partners: PartnerItem[];
  rubricScores: { criterion: string; weight: number; score: number }[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "warning" | "error";
}
