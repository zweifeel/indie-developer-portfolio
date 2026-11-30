# Rencana Multi-Fase (v2): Redesign Anti-Slop Portfolio, Integrasi CV & Foto, Lavaland Obby, Latar Three.js Interaktif & Rekonstruksi Blender 3D Crew AI

> [!NOTE]
> **Status Dokumen:** Mode `/plan` (Read-Only Kode Proyek). Tidak ada file kode produksi yang diubah sebelum Owner menyetujui rencana ini. Setelah disetujui, seluruh fase akan dieksekusi secara **bertahap satu per satu (autonomous per fase)** dengan verifikasi nyata di setiap akhir fase (0 fake-pass).

---

## 1. Audit Kondisi & Koreksi Arah Desain (Berdasarkan Obsidian Vault, CV & `anti-slop-ui`)

1. **Penghapusan Total Neon & AI Slop:**
   - Menghapus nuansa neon (`#8F8DF7`, `#FF5FA8`, `#22D3EE` berpendar), *radial blur blob*, *pill badge* dekoratif, serta teks klise seperti *"Crafting Digital Experiences That Delight"* (yang berasal dari fallback `cmsSettingsService.ts`).
   - Menerapkan sistem desain **Anti-Slop Warm Studio** (`anti-slop-ui`): latar arang hangat tenang (`#111317` / `#181B21`), teks alabaster (`#F2F0EB`), aksen terakota & sage (`#D97757` & `#6B9E78`), radius konsisten (`8px` / `12px` / `16px`), dan bahasa Indonesia yang jujur serta membumi.
2. **Pemulihan Aset Ikon & Screenshot Nyata Proyek:**
   - Memperbaiki ikon yang hilang/generik di `public/assets/projects/` menggunakan aset asli dari folder proyek (`Game roblox Obby\Artifact\icon_512x512.png`, `Clear The Desert\Artifact\`, `Idle_Master_Icons_Individual_PNG\`, `FinSmart\Artifact\`) serta merender ikon proyek yang belum ada menggunakan **Blender 5.2.2 LTS / PhotoCraft** (bebas clip-art generik).
   - Menambahkan game Roblox kedua yang telah rilis: **Lavaland Escape Obby** (`https://www.roblox.com/games/89959303391972/Lavaland-Escape-Obby`) beserta ikon & screenshot arena dari `E:\Antigravity Project\Game roblox Obby\Artifact\`.
3. **Halaman Tentang Developer (`AboutPage.tsx`):**
   - Memasang foto resmi Owner (`D:\Lamaran kerja\6x4.jpg` $\rightarrow$ `public/assets/branding/alaric-photo.jpg`) dan menampilkan CV lengkap secara terstruktur (Ringkasan, Pengalaman ID Tech Computer & Citra Mandiri Computindo, Keahlian Teknis, Proyek, Pendidikan & Bahasa B2 CEFR) beserta tombol unduh PDF CV (`EN` & `ID`).
4. **Kantor Virtual 3D & Crew AI (100% Orisinil Blender 5.2.2 LTS):**
   - Mengganti karakter medieval KayKit (`Knight`, `Mage`, `Rogue`, `Barbarian`) dengan **model karakter pekerja kantor modern orisinil buatan Blender 5.2.2 LTS** (kemeja/polo, celana panjang, rambut modern, tanpa baju zirah/pedang) serta **environment & furnitur kantor orisinil buatan Blender** (`.glb` ringan).
   - Memperbaiki **kontrol kamera Crew AI** (`cameraTransitionController.ts` & `ThreeCampusCanvas.tsx`) agar orbit, drag-pan, zoom, dan *focus/follow* terasa mulus tanpa bentrok dengan input pengguna.
   - Memperbaiki **pathing & collision avoidance** (`crewAIController.ts` & `collisionSystem.ts`) agar agen tidak pernah menabrak dinding, furnitur, maupun sesama agen.
5. **Latar Three.js Interaktif:**
   - Menambahkan kanvas latar **Three.js** yang ringan dan interaktif (bereaksi halus terhadap gerakan kursor & scroll tanpa efek neon/slop, menghormati `prefers-reduced-motion`).

---

## 2. Rencana Eksekusi Bertahap (6 Fase Berurutan — 0 Fake-Pass)

### Fase 1: Audit Teks, Token Warna Anti-Slop & Pembersihan Neon/Slop
- **Target File:** `src/styles/tokens.ts`, `src/index.css`, `src/services/cmsSettingsService.ts`, `src/locales/id.ts`, `src/components/Navbar.tsx`, `src/components/SakugaButton.tsx`, `index.html`.
- **Aksi:**
  - Menghapus fallback *"Crafting Digital Experiences That Delight"* dan menggantinya dengan identitas studio nyata Alaric Yusaful Ilmi (SleepyKoala Studio).
  - Mengganti palet neon menjadi palet **Warm Studio Anti-Slop** (`#111317`, `#181B21`, `#F2F0EB`, `#D97757`, `#6B9E78`), serta menyelaraskan variabel tombol `--sk-*` tanpa warna neon.
- **Exit Gate Fase 1:** `npm run build` & `npm test` PASS + screenshot verifikasi bebas neon/slop.

### Fase 2: Kurasi Ikon Anti-Slop & Screenshot Semua Proyek + Lavaland Escape Obby
- **Target File & Aset:** `public/assets/projects/*`, `src/data/projects.json`, `src/data/showcaseCatalog.ts`, `src/pages/ProjectsPage.tsx`, `src/pages/ProjectDetailPage.tsx`.
- **Aksi:**
  - Menyalin ikon & screenshot asli dari `Game roblox Obby\Artifact\`, `Idle_Master_Icons_Individual_PNG\`, `Clear The Desert\Artifact\`, `FinSmart\Artifact\`, dan merender ikon proyek yang belum tersedia via **Blender 5.2.2 LTS / PhotoCraft** (sehingga 100% proyek punya ikon dan screenshot nyata).
  - Menambahkan **Lavaland Escape Obby** (`https://www.roblox.com/games/89959303391972/Lavaland-Escape-Obby`) ke `showcaseCatalog.ts` lengkap dengan galeri screenshot & link main langsung.
- **Exit Gate Fase 2:** Semua gambar & ikon terverifikasi ada di `public/assets/projects/` (0 broken image) + Vision QA `read_file`.

### Fase 3: Halaman Tentang Developer (`AboutPage.tsx`) — Foto Asli & CV Lengkap
- **Target File & Aset:** `D:\Lamaran kerja\6x4.jpg` $\rightarrow$ `public/assets/branding/alaric-photo.jpg`, `public/assets/cv/*.pdf`, `src/data/developer.ts`, `src/pages/AboutPage.tsx`.
- **Aksi:**
  - Menyusun ulang `AboutPage.tsx` agar menampilkan foto profil Alaric, ringkasan profesional, riwayat kerja (*ID Tech Computer*, *Citra Mandiri Computindo*), matriks keahlian teknis, proyek pilihan, pendidikan, sertifikasi B2 CEFR, serta tombol unduh CV PDF (`EN` & `ID`).
- **Exit Gate Fase 3:** Build & `npm test` PASS + Vision QA halaman `/about`.

### Fase 4: Latar Three.js Interaktif & Redesign Layout Beranda Anti-Slop
- **Target File:** `src/components/InteractiveStudioBackground.tsx` [NEW], `src/pages/HomePage.tsx`.
- **Aksi:**
  - Membangun latar **Three.js** interaktif (partikel/geometri arsitektural halus yang mengikuti kursor & scroll secara 60fps, otomatis non-aktif pada `prefers-reduced-motion`).
  - Merapikan layout `HomePage.tsx` (Desktop & Mobile `390px` zero horizontal overflow) dengan hierarki tipografi anti-slop yang bersih.
- **Exit Gate Fase 4:** Build & `npm test` PASS + Vision QA Desktop & Mobile (`390×844`).

### Fase 5: Rekonstruksi Karakter Kantor & Environment 3D Orisinil di Blender + Perbaikan Kamera & Pathing Crew AI
- **Target File & Aset:** Blender `5.2.2 LTS` Live GUI $\rightarrow$ `public/assets/virtual-office/blender/*.glb`, `src/components/virtual-office/three/kayKitModelLoader.ts`, `cameraTransitionController.ts`, `crewAIController.ts`, `collisionSystem.ts`, `ThreeCampusCanvas.tsx`.
- **Aksi:**
  - Membuat model **karakter pekerja kantor modern orisinil** di Blender (`office_worker_male.glb`, `office_worker_female.glb` dengan variasi warna pakaian) + **environment & furnitur kantor orisinil** (`office_desk_setup.glb`, `office_chair.glb`, `office_bookshelf.glb`, `office_lounge_sofa.glb`) untuk menggantikan model medieval KayKit.
  - Memperbaiki **kontrol kamera** (`cameraTransitionController.ts` & `ThreeCampusCanvas.tsx`) agar rotasi/pan/zoom/reset kamera berjalan mulus dan responsif di mouse maupun sentuhan.
  - Memperbaiki **pathing & anti-tabrakan Crew AI** (`crewAIController.ts` & `collisionSystem.ts`) dengan deteksi jarak aman, steering halus, dan jalur bebas hambatan.
- **Exit Gate Fase 5:** Build & `npm test` PASS + Vision QA viewport 3D Blender & live browser canvas.

### Fase 6: Penguatan Keamanan Website & Verifikasi End-to-End Menyeluruh (Anti Fake-Pass)
- **Penguatan Keamanan Website (`public/_headers`, `src/utils/securityHeaders.ts` / `functions/`):**
  - Menambahkan/memperketat **Content-Security-Policy (CSP)**, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy` pada `public/_headers` agar aman dari XSS, clickjacking, dan penyalahgunaan iframe.
  - Memastikan seluruh tautan eksternal memakai `rel="noopener noreferrer"`, validasi URL ketat (`https://` allowlist), serta proteksi honeypot/sanitasi input pada formulir publik.
- **Verifikasi End-to-End:** Menjalankan `npm run lint`, `npm run build`, `npm run security:scan`, `npm run security:privacy`, `npm run security:test`, `npm test` (seluruh suite PASS), Vision QA multi-halaman (`/`, `/projects`, `/about`), serta memperbarui `CURRENT_CHECKPOINT.md` dan `walkthrough.md`.

---

## 3. Rencana Verifikasi (Verification Plan)
- Setiap fase wajib lulus:
  1. `npm run build` (`tsc -b && vite build`) — 0 error.
  2. `npm test` (Vitest) — 100% PASS.
  3. `npm run security:scan` & `npm run security:privacy` — 0 rahasia/PII bocor.
  4. **Vision QA (`read_file`):** Screenshot browser Desktop (`1440×900`) dan Mobile (`390×844`) pada halaman yang diubah, serta inspeksi model 3D di Blender Live GUI sebelum ekspor.
