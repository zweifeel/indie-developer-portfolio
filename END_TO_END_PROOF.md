# END_TO_END_PROOF — Plan v4 (Katalog Workspace 20 Proyek, DompetNalar Google Play & Zero FinSmart, Concept Art, Redesain Kantor & Crew AI Rigged 7-Clip Blender)

> **Status Terakhir:** **LULUS VERIFIKASI E2E & LIVE CHROME MCP QA (2026-12-01)** — Commit lokal siap (tanpa `git push` sesuai instruksi Owner *"jangan push dulu"*).

---

## Pilar 1: Input / Pemicu
1. **Navigasi & Filter Katalog 20 Proyek:** Pengunjung membuka `/` atau `/projects`, memilih filter kategori (`Game`, `Aplikasi`, `YouTube & Animasi 3D`, `Produk Digital`, `AI & Sistem Otomasi`), filter status rilis, atau kolom pencarian untuk menelusuri seluruh 20 proyek nyata workspace (6 proyek inti kanonikal + 14 proyek workspace pada `[data-testid="workspace-catalog-section"]`).
2. **Tautan Langsung Google Play DompetNalar & Pembersihan FinSmart:** Tombol **"Unduh di Google Play"** / **"Google Play"** pada beranda, kartu `/projects`, dan halaman detail `/projects/dompetnalar` mengarah langsung ke `https://play.google.com/store/apps/details?id=com.aistudio.finsmart.kptxvw`. Seluruh kata tampak **"FinSmart"** di UI, katalog, data profil, dan aset ikon/screenshot telah dibersihkan menjadi **DompetNalar**.
3. **Kantor Virtual 3D & Crew AI Beranimasi:** Pengunjung melihat kanvas 3D interaktif (`ThreeCampusCanvas.tsx`) dengan ruangan kantor arsitektural Blender, lounge pavilion kaca, reception desk, pantry bar, meja monitor ganda, serta karakter Crew AI Male/Female berbaju seragam warna proyek dengan 7 klip animasi aktif (`Idle_Stand`, `Walk_Cycle`, `Sit_Chair_Work`, `Sit_Sofa_Relax`, `Talk_Chat`, `Stretch_Cheer`, `Sleep_Nap`).

---

## Pilar 2: Logika Proses
1. **Data-First & Bilingual Schema (`src/data/workspaceCatalog.ts`, `src/data/projects.json`):**
   - `src/data/projects.json` menjaga 6 entri inti kanonikal (`dompetnalar` v1.0.17 `READY_FOR_RELEASE` dengan `playStoreUrl` Google Play live, `lastUpdated: "2026-11-13"`, aset `/assets/projects/dompetnalar/{cover,planner}.png`), sehingga seluruh test regresi CMS/Play Console tetap aman.
   - `src/data/workspaceCatalog.ts` menyajikan 14 proyek workspace (`ironhearth`, `eclipse-aura`, `abysall-eclipse`, `proyek-nasib`, `printer-doctor`, `puliharsip`, `uang-usaha`, `puni-nubi`, `blockhewn`, `ifparadox`, dan lainnya) dengan ikon PNG 512×512 hasil Inkscape CLI.
2. **Pre-Production Concept Art & Blender 5.2.2 LTS Pipeline:**
   - Lembar konsep 4-komponen diverifikasi via Vision QA: `Artifact/concept_office_environment_sheet.png` dan `Artifact/concept_crew_turnaround_sheet.png`.
   - 6 GLB lingkungan diekspor ke `public/assets/virtual-office/blender/`: `env_room_west.glb`, `env_room_east.glb`, `env_lounge_pavilion.glb`, `office_desk_setup.glb`, `env_reception_desk.glb`, `env_pantry_bar.glb`.
   - Karakter rigged + Armature + 1 skin + 7 NLA Bezier animation clips diekspor ke `public/assets/virtual-office/blender/office_worker_male.glb` (275.476 bytes) dan `office_worker_female.glb` (275.044 bytes), lalu diverifikasi zero skinning spikes di Blender Live GUI (`blender:look`).
3. **Integrasi Three.js (`kayKitModelLoader.ts`, `ThreeCampusCanvas.tsx`, `crewAIController.ts`):**
   - `loadBlenderOfficeWorker` memakai `SkeletonUtils.clone`, caching 7 `THREE.AnimationClip` (`getBlenderWorkerAnimations`), pewarnaan `WorkerShoes`, dan `frustumCulled = false`.
   - `ThreeCampusCanvas.tsx` menjalankan `THREE.AnimationMixer` sesuai state AI kru (duduk mengetik di kursi workstation, berjalan `Walk_Cycle`, bersantai `Sit_Sofa_Relax` di 6 posisi bantalan sofa lounge dari `crewAIController.ts`, mengobrol `Talk_Chat`, meregang `Stretch_Cheer`, tidur `Sleep_Nap`).

---

## Pilar 3: Penyimpanan / Output
1. **Aset & Kode Produksi Tersimpan di Repo:**
   - `public/assets/projects/dompetnalar/{cover.png,planner.png}` dipindahkan dari folder lama `finsmart` yang sudah dihapus.
   - 10 ikon baru `512×512` PNG di `public/assets/projects/*/icon.png` dan `public/assets/projects/youtube/*.png`.
   - 8 berkas GLB Blender (`env_*`, `office_desk_setup.glb`, `office_worker_male.glb`, `office_worker_female.glb`) di `public/assets/virtual-office/blender/`.
2. **Bukti Screenshot Live Chrome DevTools MCP (`vite preview` di `http://127.0.0.1:4173`) Diverifikasi AI Vision (`read_file`):**
   - `Artifact/qa_v4_campus_blender.png`: Overview kampus 3D Blender (kantor barat/timur berbilah kayu akustik, lounge pavilion kaca, meja resepsionis, pantry).
   - `Artifact/qa_v4_room_rigged_crew.png`: Close-up ruangan DompetNalar dengan meja dual-monitor Blender dan Crew AI animasi rigged.
   - `Artifact/qa_v4_projects_20.png`: Halaman `/projects` menampilkan 20 kartu proyek (6 inti + 14 workspace), 0 teks `FinSmart`, 0 console errors.
   - `Artifact/qa_v4_dompetnalar_playstore.png`: Halaman `/projects/dompetnalar` menampilkan v1.0.17 (13 November 2026) dan 2 tombol aktif `"Unduh di Google Play"`. *(Catatan preview lokal: `GET /api/projects/dompetnalar/progress` mengembalikan `404` pada `vite preview` karena endpoint dinamis progress dilayani oleh Cloudflare Pages Functions di produksi; fallback kanonikal bekerja mulus dan tampilan halaman utuh).*
   - `Artifact/qa_v4_mobile_projects.png`: Viewport mobile `390×844` (Light) di `/` dan `/projects` terukur `scrollWidth: 390 <= innerWidth: 390` (0 horizontal overflow).
   - Halaman `/about` diverifikasi `hasFinSmartText: false`, `hasDompetNalarText: true`, `overflowOk: true`, 0 console errors.

---

## Pilar 4: Uji Regresi
1. **Linter & TypeScript + Vite Build:**
   - `npm run lint`: **0 errors** (31 warnings).
   - `npm run build` (`tsc -b && vite build`): **Exit code 0**.
2. **Seluruh Unit & Integration Test (`npm test`):**
   - **45 / 45 test files PASSED, 816 / 816 tests PASSED** (termasuk `src/test/projectService.test.ts`, `src/test/components.test.tsx`, dan `src/test/workspaceCatalogAndDompetNalar.test.tsx`).
3. **Pemindaian Keamanan, Privasi & Integritas Berkas:**
   - `npm run security:scan`: **PASSED** (2.640 files, 0 secrets).
   - `npm run security:privacy`: **PASSED** (2.640 files, 0 PII).
   - `npm run security:files`: **PASSED** (2.737 / 2.737 allowed, 0 denied/unknown).
   - `npm run security:test`: **PASSED** (2 / 2 files, 31 / 31 tests).
   - `python auto_sync.py audit`: **Lulus** pemindaian pola terlarang & validasi E2E.
