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

## Build Static HTML (`out/`)
Konfigurasi `next.config.ts` sudah menggunakan `output: "export"` sehingga `npm run build` menghasilkan file HTML statis siap akses di folder `out/`:
- `out/index.html` (Dashboard)
- `out/grants/index.html` (Direktori Hibah)
- `out/templates/index.html` (Template Hub)
- `out/projects/index.html` (Daftar Proyek)
- `out/projects/proj-iklim-padi/index.html` & `out/projects/proj-arsip-batik/index.html` (Workspace Proyek)

Untuk menyajikan hasil build statis secara lokal:
```bash
npm run build
python3 -m http.server 3000 --directory out
```
Workflow otomatis build & deploy ke GitHub Pages juga tersedia di `.github/workflows/deploy-pages.yml`.
