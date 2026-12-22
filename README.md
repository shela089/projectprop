# GrantForge · HibahStudio

Aplikasi web modern untuk membantu peneliti, dosen, dan tim proyek menyusun, mengelola, dan men-generate proposal hibah secara terstruktur berbasis sumber dokumen yang diunggah pengguna.

## Tech Stack
- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS** (desain editorial-akademik bernuansa krem perkamen & taupe hangat)
- **Lucide Icons**
- **Client-side Store** (`localStorage` + *autosave indicator*), siap dihubungkan ke database, object storage, dan API LLM/RAG.

## Fitur Utama
1. **Dashboard (`/`)** — Linimasa Hibah, Brief Hari Ini, Mini Calendar, Radar Skema & Proyek Aktif, dan indikator cincin Kesiapan/Verifikasi.
2. **Grant Directory & Deadline Radar (`/grants`)** — Filter status/skema/cakupan/pagu, tampilan Daftar & Timeline, countdown tenggat, checklist syarat administrasi, dan tombol *Mulai Proposal dari Hibah Ini*.
3. **Template Hub Hibah (`/templates`)** — 4 template skema, pratinjau struktur, duplikasi, serta kustomisasi urutan/tambah/hapus bagian dan rubrik penilaian.
4. **Workspace Proyek & Source-Grounded Generator (`/projects/[id]`)**
   - **Source Vault**: unggah/catat PDF, DOCX, catatan lapangan, tautan referensi, status indexing, snippet, dan toggle *Rujukan AI*.
   - **AI Proposal Generator & Editor**: draf per bagian atau seluruh proposal, sitasi terikat, penanda `[Perlu Verifikasi]`, mode revisi (*Ringkas*, *Perkuat Argumen*, *Gaya Formal EYD*, *Cek Rubrik*), dan riwayat **Snapshot**.
   - **RAB & Budget Builder**: tabel anggaran otomatis, persentase komponen, dan validasi pagu maksimal.
   - **Timeline & Gantt Workplan**: fase kerja sinkron durasi hibah.
   - **Compliance & Rubric Checker**: checklist dokumen wajib & skor rubrik terbobot.
   - **Konsorsium & Mitra Tracker**: PIC, institusi mitra, serta status MoU/LOA/Rekomendasi.
   - **Export Center**: ekspor ke Markdown (`.md`), Word-ready (`.doc`), dan cetak/PDF-ready.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.
