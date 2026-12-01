# Rencana Implementasi v4 — Ekspansi Katalog Seluruh Proyek Workspace, Concept Art Gate, & Redesain Full 3D Blender Kantor Virtual + Rigging/Animasi Kru AI

> [!IMPORTANT]
> Dokumen ini disusun dalam mode `/plan` (Read-Only terhadap kode produksi). Tidak ada file kode atau aset Blender yang diubah sebelum Owner memberikan persetujuan tegas.

---

## 🎯 Ringkasan Tujuan (Goal Description)
Menjawab 3 kebutuhan utama Owner:
1. **Menampilkan Seluruh Proyek Nyata Workspace (Tidak Lagi Terbatas 6 Proyek):** Menginventarisasi **20+ proyek nyata** di `E:\Antigravity Project\` (Roblox Games, Android Apps, Desktop/Cloud Tools, YouTube Channels, Digital Products, AI Studio) dan menampilkannya secara terintegrasi di halaman `/projects` dan sorotan `/`, **tanpa merusak** kontrak `6` proyek kanonikal pada `src/data/projects.json` yang diuji oleh 15+ suite pengujian otomatis CMS & Google Play Closed Testing.
2. **Gerbang Pra-Produksi Wajib — Concept Art Kantor Virtual & Karakter:** Membuat **Concept Art Sheet** 4-komponen terlebih dahulu untuk (a) *Environment & Zoning Kantor Virtual* dan (b) *Turnaround Sheet Karakter Kru AI (Pria & Wanita)* sebelum menyentuh pemodelan 3D di Blender, agar arah desain, skala, dan palet selaras dengan tema *Monochrome Cobalt* Light/Dark portofolio.
3. **Redesain Penuh Environment & Rigging/Animasi Karakter di Blender 5.2.2 LTS Live GUI:**
   - Mengganti bangunan/ruangan primitif Three.js (`BoxGeometry` kasar) dengan **Kit Lingkungan Arsitektur & Furnitur Orisinil Blender (`.glb`)** yang rapi dan proporsional.
   - Meredesain model karakter kru pria & wanita di Blender dengan **Armature Rigging lengkap** (tulang belakang, leher, kepala, bahu, siku, tangan, pinggul, lutut, kaki; batas <= 4 *bone weights* per vertex agar kompatibel WebGL `SkinnedMesh`) serta **7 klip animasi NLA Bezier halus** (`Idle_Stand`, `Walk_Cycle`, `Sit_Chair_Work`, `Sit_Sofa_Relax`, `Talk_Chat`, `Stretch_Cheer`, `Sleep_Nap`) yang diputar mulus oleh `THREE.AnimationMixer`.

---

## ⚠️ User Review Required & Audit Risiko Aturan

> [!WARNING]
> **Mengapa `projects.json` tetap 6 sementara Katalog Penuh menampilkan 18–20 proyek?**
> Berdasarkan audit kode di `src/test/`, terdapat **15+ file tes** (seperti `projectService.test.ts`, `cmsCrud.test.ts`, `cmsGate2D3Acceptance.test.ts`, `milestone6Acceptance.test.ts`, dan `virtualOffice3D.test.ts`) yang mengunci `projects.json` dan jumlah ruangan 3D kantor pada angka `6` (`expect(projects).toHaveLength(6)`, `expect(hq.rooms).toHaveLength(6)`). Mengubah `projects.json` langsung akan mematahkan kontrak pengujian dan batas CMS Google Sheets.
> **Solusi Aman:** Mempertahankan `projects.json` pada `6` proyek inti (untuk alur Closed Testing, CMS Admin, & 6 Ruang Proyek utama di Kampus 3D), sementara seluruh proyek workspace lainnya dimuat melalui katalog terstruktur (`src/data/workspaceCatalog.ts` + perluasan `showcaseCatalog.ts`) dan tampil penuh di halaman `/projects` (sebagai **Studio Workspace Archive / All Projects**) maupun beranda `/` dengan filter kategori & pencarian terpadu!

> [!IMPORTANT]
> **Kebijakan Repo & Keamanan:**
> - **Jangan Push ke GitHub (`git push`):** Sesuai instruksi Owner, seluruh pekerjaan nanti hanya disimpan di lokal (`auto_sync.py save` commit lokal) dan tidak di-push ke remote sampai Owner memerintahkan.
> - **Proyek `The Broken Origin` (`TBO ROBLOX`):** Tetap berstatus *STRICT FREEZE* (hanya dibaca metadata ringkasnya untuk deskripsi katalog, tidak menyentuh folder `E:\Antigravity Project\TBO ROBLOX`).
> - **100% FOSS & Blender Live GUI:** Seluruh proses desain konsep art, pemodelan, rigging, dan animasi dijalankan di Blender `5.2.2 LTS` mode Live GUI (dilarang `-b` headless), Inkscape / PhotoCraft CLI, dan Three.js MIT.

---

## 💡 Open Questions / Poin Konfirmasi untuk Owner
1. **Struktur Halaman `/projects`:** Apakah Owner setuju halaman `/projects` menampilkan **2 bagian terhubung dalam 1 pencarian/filter**:
   - Bagian atas: **6 Proyek Inti Google Play & Studio** (yang memiliki halaman detail `/projects/:slug`, CMS progress, dan pendaftaran Closed Testing).
   - Bagian bawah (atau tergabung di grid terpadu dengan badge `"Workspace Project"`): **Seluruh Proyek Nyata Lainnya di `E:\Antigravity Project\`** (*Clear The Desert*, *Lavaland Escape Obby*, *Ironhearth: Forge & Hunt*, *Eclipse & Aura RNG*, *Abysall Eclipse*, *Proyek Nasib / Torn INDO*, *Printer Sharing Doctor V2*, *PulihArsip*, *Shopee Uang Usaha*, *YT Short Kids / Puni & Nubi*, *IfParadoxSci*, *Blockhewn Games*, *Faceless Creator Vault*, *AI Creative Studio*)?
2. **Gaya Visual Environment Kantor Virtual:** Selaras dengan tema website saat ini (**Clean Monochrome Neutral + Single Cobalt `#2563EB` Accent** + sentuhan kayu hangat / kaca arsitektur agar nyaman di mode Terang & Gelap), atau Owner menginginkan nuansa interior tertentu (misal *Scandinavian Glass Studio* atau *Cozy Loft Workshop*)?

---

## 🏗️ Proposed Changes (Rencana Perubahan Terstruktur)

### Fase 1 — Inventaris & Ekspansi Katalog Proyek Workspace
#### [NEW] `src/data/workspaceCatalog.ts` (atau perluasan terstruktur `src/data/showcaseCatalog.ts`)
Menambahkan daftar terverifikasi proyek nyata dari `E:\Antigravity Project\` (bilingual `id` & `en`) lengkap dengan:
- `id`, `name`, `workspaceFolder` (referensi informasi), `domain` (`GAME` | `APPLICATION` | `DESKTOP_WEB` | `MEDIA_YT` | `DIGITAL_PRODUCT` | `AI_TOOLING`), `engineOrStack`, `statusLabel`, `summary`, `highlights`, `thumbnail` (aset nyata / render ikon Blender + Inkscape baru bila belum ada), dan `externalUrl` (bila sudah rilis publik seperti Roblox/YouTube).
- **Daftar proyek nyata yang dimasukkan (hasil audit folder `E:\Antigravity Project\`):**
  1. *Clear The Desert [CODES]* (Roblox — Released)
  2. *Lavaland Escape Obby* (Roblox — Released)
  3. *Ironhearth: Forge & Hunt* (Roblox — 64/64 Feat Selesai, Siap Publish)
  4. *Eclipse & Aura RNG Simulator* (Roblox — v1.1.0)
  5. *Abysall Eclipse (Blade RNG)* (Roblox — Prototype/WIP)
  6. *Proyek Nasib (Torn INDO)* (Android Text RPG — Debug APK + Google OAuth)
  7. *Printer Sharing Doctor V2* (Windows WPF .NET 8 + Cloudflare D1)
  8. *PulihArsip (Restore Photo)* (Android Offline File & Photo Recovery)
  9. *Shopee — Uang Usaha* (Aplikasi / Produk Bisnis)
  10. *Puni & Nubi — YouTube Kids Shorts* (Animasi 3D Blender + CoComelon Pipeline)
  11. *IfParadoxSci (`@IfParadoxSci`)* (YouTube Science Storytelling)
  12. *Blockhewn Games (`@BlockhewnGames`)* (YouTube Indie Devlog)
  13. *Faceless Creator Vault & Freelance Contract Suite* (E-Book / Digital Product)
  14. *AI Creative Studio* (Sistem Orkestrasi Agen & Toolchain FOSS)

#### [MODIFY] `src/pages/ProjectsPage.tsx`, `src/pages/HomePage.tsx`, `src/locales/id.ts`, `src/locales/en.ts`
- Menambahkan seksi **"Seluruh Proyek Workspace (`E:\Antigravity Project`)"** pada `ProjectsPage.tsx` yang ikut merespons kolom pencarian & filter kategori, serta badge ringkas jumlah total proyek studio + workspace di beranda.
- Merender ikon/cover rapi (untuk proyek yang belum memiliki ikon di `public/assets/projects/`, disiapkan thumbnail SVG/PNG via Blender + Inkscape agar tidak ada gambar kosong/rusak).

---

### Fase 2 — Gerbang Pra-Produksi: Concept Art Environment & Karakter (100% FOSS)
Sebelum membuka sesi modeling 3D di Blender, menghasilkan 2 dokumen Concept Art visual di `Artifact/` (dan preview ke Owner atau diverifikasi AI Vision via `read_file`):
1. **`Artifact/concept_office_environment_sheet.png` (4-Komponen Environment Blueprint):**
   - *Top-Down Campus Plan* (Lobi Resepsionis, Glass Collaboration Lounge tengah, Pantry/Cafe, Koridor utama, dan 6 Ruang Studio Proyek + Zona Showcase).
   - *Isometric Architectural Callout* (partisi kaca aluminium gelap, kolom struktural, jendela skylight, meja resepsionis melengkung, karpet & pencahayaan hangat).
   - *Color & Material Swatches* (Slate `#1E293B`, Architectural Limestone `#E2E8F0`/`#F1F5F9`, Warm Oak `#C89D6C`, Cobalt Accent `#2563EB`, Glass `#93C5FD` alpha 0.28).
   - *Scale Reference* (`1.75m` tinggi karakter kru vs `0.76m` tinggi meja vs `0.45m` dudukan kursi/sofa vs `3.2m` tinggi dinding).
2. **`Artifact/concept_crew_turnaround_sheet.png` (4-Komponen Character Turnaround Sheet):**
   - Tampak `Front`, `Side`, `Back`, `3/4`, dan `Close-Up Kepala/Wajah` untuk karakter **Male Dev** & **Female Dev** (proporsi stylized modern ~4.5 kepala, bukan balok kotak kaku).
   - Callout titik sendi rigging (*Shoulder, Elbow, Wrist, Hip, Knee, Ankle, Neck*) agar tekukan duduk di kursi/sofa tidak patah atau tembus.
   - Palet pakaian kerja studio modern (kemeja/polo kasual, outer/kardigan opsional, celana chino, sneakers/sepatu kerja, 6 warna rambut alami).

---

### Fase 3 — Redesain Full Environment Kantor Virtual di Blender 5.2.2 LTS Live GUI
Menulis skrip pembangun Blender (`scripts/blender/build_office_environment.py`, dijalankan via Live GUI `ensure_blender_live_gui.py` / MCP, **tanpa `-b`**) untuk menghasilkan paket `.glb` modular berdetail tinggi di `public/assets/virtual-office/blender/`:
- `env_campus_shell.glb`: Fondasi arsitektur kampus bertepi rapi (*beveled curb*), trotoar koridor, panel lantai parket/ubin terstruktur, tiang aksen, serta fasad gerbang/pintu masuk studio.
- `env_room_module.glb`: Modul ruangan studio modern dengan dinding berplint (*baseboard*), kaca partisi berbingkai aluminium gelap, jendela kaca, panel akustik kayu di belakang meja, dan lampu gantung/dinding.
- `env_lounge_pavilion.glb`: Paviliun kolaborasi kaca di tengah kampus lengkap dengan lantai parket herringbone, sofa L-shape berlapis kain, meja kopi kayu+kaca, standing TV presentasi, rak buku, dan tanaman hias berpot keramik.
- `env_reception_pantry.glb`: Meja resepsionis melengkung modern dengan backdrop logo studio + unit pantry kafe (countertop, mesin espresso, rak gelas, meja bundar & kursi kafe).
- `office_desk_setup.glb` (diperbarui): Meja kerja ergonomis berbevel halus + **kursi kantor putar beroda dengan posisi dudukan presisi (`seat_y = 0.46m`)** + monitor ganda + keyboard + mug, sehingga karakter yang duduk pas tepat di dudukan kursi.

#### [MODIFY] `src/components/virtual-office/three/officeGeometryBuilder.ts`, `kayKitModelLoader.ts`, & `ThreeCampusCanvas.tsx`
- Memuat kit arsitektur Blender `.glb` ke dalam scene kampus sambil menjaga `roomMeshMap`, signage nama ruangan, dan `collisionSystem.ts` tetap sinkron.
- Menambahkan pencahayaan *Ambient + Hemisphere + Directional Shadow + Warm Interior Fill* yang seimbang untuk mode Terang dan Gelap.

---

### Fase 4 — Redesain Karakter Kru AI, Rigging Armature & Animasi NLA di Blender 5.2.2 LTS
Menulis skrip pembangun & animator Blender (`scripts/blender/build_rigged_office_crew.py`, dijalankan via Blender Live GUI) untuk menghasilkan `office_worker_male.glb` dan `office_worker_female.glb` versi baru:
1. **Mesh Redesain Proporsional (Subdivision/Bevel Halus):**
   - Kepala membulat ekspresif dengan mata/alis/hidung/telinga stylized, rambut bervolume (gaya pria rapi & gaya wanita bob/ponytail), torso/kerah kemeja, lengan atas-bawah bersambung rapi di siku, tangan, celana, dan sepatu.
   - Material terpisah bernama standar (`WorkerSkin`, `WorkerHair`, `WorkerShirt`, `WorkerAccent`, `WorkerPants`, `WorkerShoes`) agar sistem pewarnaan pakaian per anggota kru (`loadBlenderOfficeWorker`) tetap bekerja otomatis.
2. **Rigging Armature (`ARM_OfficeWorker`):**
   - Tulang lengkap: `root` → `hips` → `spine` → `chest` → `neck` → `head`, `clavicle.L/R` → `upper_arm.L/R` → `forearm.L/R` → `hand.L/R`, `thigh.L/R` → `shin.L/R` → `foot.L/R`.
   - *Vertex Weight Painting* bersih (maksimal 4 influence per vertex) dengan *blend* lembut di bahu, siku, pinggul, dan lutut, diverifikasi dengan uji pose ekstrem di Blender Live GUI sebelum ekspor.
3. **7 Klip Animasi Keyframe Bezier (30 FPS) Tertanam dalam GLB:**
   - `Idle_Stand`: Napas halus dada/bahu, pergeseran berat badan, gerakan kepala santai.
   - `Walk_Cycle`: Siklus jalan lengkap (kontak tumit, ayunan lengan berlawanan kaki, tekuk lutut & siku, bobbing pinggul alami).
   - `Sit_Chair_Work`: Duduk tegak santai di kursi (`hips` turun ke tinggi dudukan kursi, `thigh` maju 90°, `shin` turun 90°, kedua `forearm`/`hand` mengetik di keyboard, sesekali kepala menoleh ke monitor).
   - `Sit_Sofa_Relax`: Duduk santai di sofa lounge (punggung sedikit bersandar, lengan di pangkuan/sandaran, kaki rileks).
   - `Talk_Chat`: Berdiri/duduk sambil berbicara dengan gestur kedua tangan ekspresif & anggukan kepala.
   - `Stretch_Cheer`: Peregangan lengan ke atas / tepuk semangat saat menerima kopi, pizza, atau perayaan rilis.
   - `Sleep_Nap`: Duduk tertidur dengan kepala dan bahu menunduk pelan bernapas ritmis hingga dibangunkan.

#### [MODIFY] `src/components/virtual-office/ThreeCampusCanvas.tsx` & `src/types/virtualOffice3D.ts`
- Mengaktifkan `THREE.AnimationMixer` secara penuh untuk model Blender (`office_worker_male.glb` & `office_worker_female.glb`) dan **menghapus** animasi kaku manual `Arm_1`/`Leg_1` lama.
- Memetakan state kru (`WORKING` → `Sit_Chair_Work`, `WALKING` → `Walk_Cycle`, `LOUNGING` → `Sit_Sofa_Relax`, `CHATTING` → `Talk_Chat`, `CELEBRATING`/`STRETCHING` → `Stretch_Cheer`, `SLEEPING` → `Sleep_Nap`, `IDLE` → `Idle_Stand`) dengan transisi `fadeOut(0.25)` / `fadeIn(0.25)` yang halus.
- Menambahkan dukungan posisi duduk sofa di lounge tengah & posisi duduk kursi kerja agar offset `y` dan rotasi menghadap meja/TV selalu pas tanpa melayang atau menembus objek.

---

## ✅ Verification Plan

### 1. Concept Art & Blender Live GUI QA (Visual Inspection)
- Render viewport preview di Blender Live GUI (`scripts/blender/qa_render_office_and_rig.py`) untuk:
  - Concept art environment & character turnaround (`read_file` Vision QA).
  - Pose ekstrem karakter rig (`Walk_Cycle`, `Sit_Chair_Work`, `Sit_Sofa_Relax`, `Talk_Chat`) guna memastikan sendi tidak penyok/putus dan kaki tidak melayang.
  - Overview & close-up lounge/ruang kerja environment Blender baru.

### 2. Automated Tests & Security Gates
- `npm run lint` (0 errors)
- `npm run build` (`tsc -b && vite build`, exit code 0)
- `npm test` (seluruh 44+ suite tes lulus, termasuk tes baru untuk `workspaceCatalog` & loader animasi klip Blender pada `virtualOffice3D.test.ts`)
- `npm run security:scan`, `npm run security:privacy`, `npm run security:files`, `npm run security:test` (0 secret, 0 PII, 100% file policy pass)

### 3. Live SPA Browser QA (`npx vite preview` + Chrome DevTools MCP)
- Desktop `1440×900` (Dark & Light Mode): periksa `/` (3D Virtual Campus dengan environment & animasi karakter baru saat duduk kerja, berjalan, duduk sofa, dan berbicara), `/projects` (seluruh proyek workspace + 6 proyek inti tampil dan bisa dicari/difilter), `/about`.
- Mobile `390×844`: pastikan `scrollWidth <= innerWidth` (0 horizontal overflow) dan 0 console error.
- Simpan lokal via `auto_sync.py save` (**TANPA `git push`** sesuai perintah Owner).
