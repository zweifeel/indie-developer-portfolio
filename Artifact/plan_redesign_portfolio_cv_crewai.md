# Rencana Implementasi: Redesign Portfolio SleepyKoala Studio, Perbaikan 3D Crew AI, Integrasi Proyek/YouTube/Sakuga-VFX & Penyusunan Ulang CV

> [!NOTE]
> **Status Dokumen:** Mode `/plan` (Read-Only Kode Proyek). Tidak ada file kode produksi (`.ts`, `.tsx`, `.py`, `.json`) atau file CV yang diubah sebelum Owner memberikan persetujuan tegas.

---

## 1. Gambaran Sasaran & Audit Kondisi Saat Ini (Goal Description)

### A. Status Website & Workspace Lokal Saat Ini
1. **Workspace Lokal (`E:\Antigravity Project\indie-developer-portfolio`):** Saat ini hanya berisi `.keep` dan folder `Artifact/` (3 file rencana). Source code website **belum ditarik** ke folder lokal ini.
2. **Repositori Resmi (`zweifeel/indie-developer-portfolio` di GitHub, branch `master`):** Berisi aplikasi React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Three.js (`0.187.0`) + Cloudflare Pages/Functions, terakhir di-push `2026-11-11`.
3. **Daftar Proyek Saat Ini di `src/data/projects.json`:** Baru memuat 6 proyek (`dompetnalar`, `idle-master`, `mobile-kasir`, `idle-mining`, `the-broken-origin`, `worklume`). Belum memuat game Roblox rilis publik (`Clear The Desert`), screenshot terbaru dari folder `E:\Antigravity Project\`, maupun 2 channel YouTube (`@BlockhewnGames` dan `@IfParadoxSci`).
4. **Status Crew AI & Environment 3D:** Navigasi kru AI (`src/components/virtual-office/three/crewAIController.ts` & `collisionSystem.ts`) serta lingkungan kampus 3D (`proceduralCampusBuilder.ts`, `officeGeometryBuilder.ts`, `kayKitModelLoader.ts`) masih menggunakan geometri prosedural dasar dan jalur koridor kaku yang perlu disempurnakan dengan aset 3D Blender Live GUI (`.glb`) yang lebih hidup, ramah, dan bebas tabrakan/macet.

### B. Sumber Aset & Link Terverifikasi yang Akan Dimasukkan
- **Game Roblox Rilis Publik:** `Clear The Desert [🏜️CODES]` — `https://www.roblox.com/games/109118161528039` (PlaceId `109118161528039`, UniverseId `10779289253`, 259+ aset, Blender 5.2.2 LTS + VFX G6).
- **Channel YouTube:**
  1. **Blockhewn Games** (`https://www.youtube.com/@BlockhewnGames`) — Channel devlog & showcase game indie/Roblox.
  2. **IfParadoxSci** (`https://www.youtube.com/@IfParadoxSci`) — Channel storytelling sains & skenario hipotetis ("What If").
- **Screenshot Proyek Lokal Terverifikasi (dari `E:\Antigravity Project\`):**
  - `Clear The Desert\Artifact\` (`concept_blender_drones_preview.png`, `concept_blender_fossil_preview.png`, `concept_blender_pipes_preview.png`, `screenshot_fase2_playtest_frame.png`, `storefront_qa_contact_sheet.png`).
  - `FinSmart\Artifact\` (`screen_final.png`, `screen_debt_planner.png`).
  - `AI CREATIVE STUDIO\Artifact\` (`equipment_showcase_preview.png`, `opengame_studio_live_qa.png`, `master_studio_canonical_architecture.jpg`).
  - `E Book\FACELESS CREATOR VAULT FUNNEL\` (`banner_pro_pack.png`, `banner_free_lite.png`).
- **CV & Biodata (`D:\Lamaran kerja\`):** Berkas utama `Alaric_Yusaful_Ilmi_CV_Complete_Merged_v3.docx` / `.pdf` dan `CV _Alaric Yusaful Ilmi 2.pdf` akan disusun ulang menjadi CV profesional yang bersih, ATS-friendly, dan selaras dengan portofolio terbaru.

---

## 2. Hal yang Perlu Ditinjau Owner (User Review Required)

> [!IMPORTANT]
> **Keputusan Desain & Integrasi yang Membutuhkan Konfirmasi Owner:**
> 1. **Penyelarasan Warna Website dengan `sakuga-vfx`:** Website saat ini memakai tema gelap (`#0B0D13` base, `#0F1118` card, aksen Cyan `#22D3EE`, Emerald `#34D399`, Amber `#FBBF24`). Komponen `<sakuga-button>` dari `sakuga-vfx` mendukung kustomisasi penuh lewat CSS variables (`--sk-*`) dan shared overlay canvas dengan `prefers-reduced-motion`. Rencana ini akan menyelaraskan palet tombol `sakuga-vfx` agar harmonis dengan tema studio gelap yang ramah, bersih, dan tidak norak (tetap mempertahankan aksen Cyan/Emerald/Amber atau variasi Indigo-Cyan modern).
> 2. **Figma Template:** Saat ini plugin/MCP Figma belum terpasang di Antigravity. Kita tetap bisa mengadaptasi pola terbaik portofolio developer 2025/2026 (Bento Grid + 3D Studio Hero + Clean Typography) langsung di kode, atau Owner bisa memasang plugin Figma jika ingin mengimpor desain spesifik dari file Figma pribadi.
> 3. **Pembuatan Skill Baru (Jika Diperlukan):** Owner telah memberi wewenang membuat skill baru (misal `sakuga-vfx-ui` jika diperlukan untuk dokumentasi pola animasi tombol `sakuga-vfx`), dengan tetap mematuhi pemindaian keamanan `nvidia-skillspector` sebelum dipakai.

---

## 3. Usulan Perubahan Teknis (Proposed Changes)

### Tahap 1: Sinkronisasi Repositori Lokal Website
- Menghubungkan `E:\Antigravity Project\indie-developer-portfolio` ke `https://github.com/zweifeel/indie-developer-portfolio.git` (`master`), menarik seluruh source code, dan memverifikasi baseline `npm test` + `npm run build`.

---

### Tahap 2: Perbaikan Path & Environment 3D Crew AI (Blender Live GUI + Three.js)
#### [MODIFY] `src/components/virtual-office/three/crewAIController.ts` & `collisionSystem.ts`
- Memperbaiki logika pathfinding/waypoint antar-ruangan dan koridor agar transisi belokan lebih mulus (Bezier/steering smoothing), bebas *oscillation* atau macet saat berpapasan, dan sinkron dengan ruangan proyek baru (`Clear The Desert`, `YouTube Studio`).
#### [MODIFY] `src/components/virtual-office/three/proceduralCampusBuilder.ts` & `public/assets/virtual-office/`
- Menggunakan **Blender 5.2.2 LTS Live GUI** (via MCP / `ensure_blender_live_gui.py`) untuk membuat/menyempurnakan prop environment kantor 3D ramah & modern (meja kerja ergonomis, rak trofi/showcase game, monitor devlog, tanaman studio) dalam format `.glb` ringan (CC0/FOSS) dan memasangnya ke `ThreeCampusCanvas.tsx` dengan pencahayaan yang lebih hangat dan jelas.

---

### Tahap 3: Redesign UI Website + Integrasi `sakuga-vfx` & Katalog Proyek/YouTube
#### [NEW / MODIFY] `src/styles/tokens.ts`, `src/index.css`, & Komponen Tombol `sakuga-vfx`
- Mengintegrasikan `<sakuga-button>` (dan komponen `sakuga-vfx` relevan seperti `sakuga-tabs` / `sakuga-toast` bila cocok) ke CTA utama (`Navbar`, `HomePage`, `ProjectCard`, `ProjectDetailPage`).
- Menyesuaikan variabel CSS `--sk-*` dan palet `studioTokens` agar warna ledakan/squash-and-stretch tombol harmonis dengan tema gelap profesional (`#0B0D13` / `#131622` + Cyan/Amber/Emerald).
- Meredesain layout `HomePage.tsx`, `ProjectsPage.tsx`, `AboutPage.tsx` menggunakan struktur **Bento Grid** yang ramah pengunjung awam/HR (menampilkan siapa Owner, layanan/keahlian utama, 3D Office interaktif yang tidak menutupi konten utama, serta navigasi jelas).
#### [MODIFY] `src/data/projects.json`, `src/data/developer.ts`, & `public/assets/projects/`
- Menyalin dan mengoptimasi screenshot pilihan dari `E:\Antigravity Project\` ke `public/assets/projects/` (tanpa data sensitif/rahasia).
- Menambahkan entri proyek rilis **Clear The Desert** (dengan link live `https://www.roblox.com/games/109118161528039` + screenshot Blender & gameplay).
- Menambahkan bagian khusus **YouTube & Content Lab** untuk `@BlockhewnGames` dan `@IfParadoxSci` lengkap dengan deskripsi peran, link channel, dan preview visual.

---

### Tahap 4: Penyusunan Ulang CV Profesional (`D:\Lamaran kerja\`)
#### [NEW] `D:\Lamaran kerja\Alaric_Yusaful_Ilmi_CV_Pro_2026_EN.docx` (+ `.pdf`) & versi Indonesia
- Menyusun ulang struktur CV dari `Alaric_Yusaful_Ilmi_CV_Complete_Merged_v3.docx` agar lebih ringkas (maksimal 2 halaman bersih), hierarki visual jelas, bebas pengulangan bullet, dan ATS-friendly.
- Memasukkan pengalaman & skill terverifikasi secara objektif:
  - **Technical Support, Network & CCTV Specialist (2018–Present)**
  - **AI-Assisted Software & Game Development / Multi-Agent Workflow Engineering** (merangkum penggunaan Google Antigravity, Data-First/Headless/UI-Last architecture, Python automation, SQLite3/Cloudflare D1+R2, Roblox Luau/Rojo/Lune, Blender 3D pipeline, dan Three.js/React).
  - Menyertakan link portofolio (`https://sleepykoala.pages.dev/`), game Roblox rilis (`Clear The Desert`), serta channel YouTube (`@BlockhewnGames`, `@IfParadoxSci`) secara relevan tanpa melebih-lebihkan.

---

## 4. Rencana Verifikasi (Verification Plan)

### Pengujian Otomatis (CLI & Build)
- `npm test` (Vitest) — seluruh test suite (793+ tes) harus 100% PASS setelah integrasi `sakuga-vfx`, data proyek baru, dan perbaikan `crewAIController.ts`.
- `npm run build` (`tsc -b && vite build`) & `npm run lint` (`oxlint`) — 0 error TypeScript dan 0 error linter.
- `npm run security:scan` & `npm run security:privacy` — memastikan 0 rahasia/data pribadi bocor.

### Verifikasi Visual & Manual (Vision QA)
- Menjalankan `npm run dev` dan memeriksa tampilan Desktop (`1440×900`) serta Mobile (`390×844`) melalui browser/screenshot (`read_file`), termasuk animasi tombol `sakuga-vfx` dan pergerakan 3D Crew AI di kantor virtual.
- Memverifikasi PDF hasil penyusunan ulang CV di `D:\Lamaran kerja\` dengan `read_file` untuk memastikan tata letak rapi tanpa teks terpotong.
