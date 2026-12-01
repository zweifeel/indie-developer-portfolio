# END_TO_END_PROOF — Plan v5 (Living Isometric Diorama Kantor, Crew AI Organik 10-Klip Rigged Blender, Koreografi Kurir/Barista & Zero FinSmart)

> **Status Terakhir:** **LULUS VERIFIKASI E2E & LIVE CHROME MCP QA (2026-12-01)** — Commit lokal siap (tanpa `git push` sesuai instruksi Owner *"jangan push dulu"*).

---

## Pilar 1: Input / Pemicu
1. **Diorama Kampus Isometrik `#0B1120` Hidup:** Pengunjung membuka `/` dan berinteraksi dengan kanvas 3D (`ThreeCampusCanvas.tsx`) yang menampilkan diorama isometrik hangat tanpa palang atap hitam, zona Sport/Biliar (`[0, 0, -12.5]`), Outdoor Pool Terrace (`[0, 0, 12.5]`), Executive Sofa Lounge Pavilion, dan Artisan Café Bar yang terus dihuni oleh 30 kru (`WORKING_AT_DESK`, `PLAYING_BILLIARD`, `EXERCISING`, `AT_LOUNGE`, `POOL_RELAXING`, `CHATTING`, `SLEEPING`).
2. **Perintah Interaksi Pengunjung (`/pizza`, `/kopi`, `/bangunkan`, `/lembur`):** Pengunjung menekan tombol aksi cepat atau mengetik perintah di `VisitorCommandConsole.tsx`:
   - `/bangunkan`: Kru tertidur (`Budi`) langsung melompat kaget (`Wake_Startle`) lalu kembali mengetik.
   - `/pizza`: NPC Kurir Pizza berjalan masuk dari sisi utara ke Lounge membawa `prop_pizza_box.glb`, kru bergegas berkumpul dan mengambil kotak pizza.
   - `/kopi`: NPC Barista mengantarkan `prop_coffee_tray.glb` yang memicu animasi semangat kru.
   - `/lembur`: Seluruh kru yang sedang keluar/santai segera berjalan kembali ke meja kerja masing-masing.
3. **Katalog 20 Proyek & Zero Teks Tampak "FinSmart":** Pengunjung membuka `/`, `/projects` (20 kartu proyek: 6 inti + 14 workspace), dan `/about`, dengan seluruh teks tampak memakai **DompetNalar** (0 teks `"FinSmart"` di UI maupun bundle produksi).

---

## Pilar 2: Logika Proses
1. **Concept Art Disetujui Owner:** `Artifact/concept_v5_isometric_diorama.jpg` dan `Artifact/concept_v5_crew_9poses.jpg`.
2. **Model Karakter Organik 10-Klip & Props Pengantaran (Blender 5.2.2 LTS Live GUI):**
   - `public/assets/virtual-office/blender/office_worker_male.glb` (854.124 bytes) & `office_worker_female.glb` (923.724 bytes) dengan Subdivision Surface organik, 12 material primitives, dan 10 NLA clips (`Idle_Stand`, `Walk_Cycle`, `Sit_Chair_Work`, `Sit_Sofa_Relax`, `Talk_Chat`, `Exercise_Workout`, `Play_Billiard`, `Stretch_Cheer`, `Sleep_Nap`, `Wake_Startle`), diverifikasi zero skinning spikes dan pinggul duduk rapi di kursi kerja (`0.47m`) serta tangan di atas meja (`DeskTop`).
   - Props pengantaran: `prop_pizza_box.glb` (6.056 bytes) dan `prop_coffee_tray.glb` (12.176 bytes).
3. **Lingkungan Diorama & AI Tanpa Tembus Meja (`virtualOffice3DConfig.ts`, `crewAIController.ts`, `collisionSystem.ts`):**
   - Meja (`desk_table_${c.id}`, `minZ: hz - 0.54 .. maxZ: hz + 0.34`) selalu solid agar kru tidak pernah menembus meja, sedangkan collider kursi `desk_${c.id}` dikecualikan khusus saat kru berangkat/kembali ke `seatedPos: [hx, 0, hz + 0.78]` dengan rute memutar dari belakang (`pushDepartureFromDesk`, `pushArrivalToRoomTarget`).
   - `seedInitialLivingCampusDistribution` & `activityHoldUntil` (`16–22s`) menjaga zona Sport/Biliar, Pool Terrace, dan Lounge terus terisi dan tidak mendadak kosong.
   - `visitorCommandParser.ts` + `visitorChoreographyController.ts` mengorkestrasi aktor kurir/barista, serah-terima prop, `startleUntil`, dan kembalinya kru ke meja saat `/lembur`.
4. **Pembersihan Label Tampak `"FinSmart"`:** `src/services/githubWebhookService.ts` (`canonicalName: 'DompetNalar'`) dan Obsidian Hub diselaraskan menjadi `DompetNalar` (tetap mempertahankan ID paket immutable `com.aistudio.finsmart.kptxvw` & pencocokan repo GitHub historis).

---

## Pilar 3: Penyimpanan / Output
1. **Aset & Kode Tersimpan di Repo:**
   - GLB baru/diperbarui di `public/assets/virtual-office/blender/` (`office_worker_male.glb`, `office_worker_female.glb`, `prop_pizza_box.glb`, `prop_coffee_tray.glb`, `env_sport_recreation_zone.glb`, `env_pool_terrace.glb`, serta pembaruan `env_room_west.glb`, `env_room_east.glb`, `office_desk_setup.glb`, `env_lounge_pavilion.glb`, `env_pantry_bar.glb`, `env_reception_desk.glb`).
   - Integrasi Three.js & test: `src/types/virtualOffice3D.ts`, `src/data/virtualOffice3DConfig.ts`, `src/components/virtual-office/three/crewAIController.ts`, `collisionSystem.ts`, `visitorCommandParser.ts`, `visitorChoreographyController.ts`, `chatBubbleEngine.ts`, `officeGeometryBuilder.ts`, `proceduralCampusBuilder.ts`, `kayKitModelLoader.ts`, `cameraTransitionController.ts`, `ThreeCampusCanvas.tsx`, `src/test/virtualOffice3D.test.ts`, `src/test/workspaceCatalogAndDompetNalar.test.tsx`.
2. **Bukti Screenshot Live Chrome DevTools MCP (`vite preview` di `http://127.0.0.1:4173`) Diverifikasi AI Vision (`read_file`):**
   - `Artifact/qa_v5_isometric_overview.png`: Diorama isometrik `#0B1120` rim amber dengan Pool Terrace (`Putri`), Lounge Pavilion (`Dewi` & `Siti`), dan Sport/Billiard.
   - `Artifact/qa_v5_crew_seated_desk.png`: Close-up ruang `DompetNalar` menunjukkan `Reza` & `Kevin` duduk rapi mengetik di kursi (`Sit_Chair_Work`) tanpa tembus meja, serta `Budi` tidur (`Zz`).
   - `Artifact/qa_v5_pizza_courier.png`: Kurir Pizza berseragam merah berjalan masuk membawa kotak pizza saat `/pizza` dipicu dengan toast konfirmasi di Collaboration Lounge; `Wake_Startle` & `/lembur` terukur aktif melalui `window.__sleepyKoalaOfficeDebug`.
   - `Artifact/qa_v5_crew_interactions.png`: Close-up zona tengah saat kru aktif simultan di Pool Terrace (`Putri`, `Rina`), Lounge Sofa (`Siti`, `Nadia`, `Maya`), Sport/Biliar (`Hartono` main biliar, `Gunawan`, `Wijaya`), dan Café.
   - `Artifact/qa_v5_showcase_dompetnalar.png`: Kartu *"Galeri Proyek & Purwarupa Nyata"* menampilkan `DompetNalar — Debt & Cashflow Planner` dan `DompetNalar — Simulasi Jadwal Bayar` (0 FinSmart).
   - `Artifact/qa_v5_mobile_showcase.png`: Mobile `390×844` (Light) di `/`, `/projects` (20 kartu proyek), dan `/about` semuanya terukur `scrollWidth: 390 <= 390`, `hasFinSmartText: false`, dan `0` console error.

---

## Pilar 4: Uji Regresi
1. **Linter & TypeScript + Vite Build:**
   - `npm run lint`: **0 errors** (32 warnings pada 196 file).
   - `npm run build` (`tsc -b && vite build`): **Exit code 0** (`FINSMART_VISIBLE_BUNDLE_HITS=0` pada `dist/assets/*.js`).
2. **Seluruh Unit & Integration Test (`npm test -- --run --maxWorkers=4`):**
   - **45 / 45 test files PASSED, 821 / 821 tests PASSED**.
3. **Pemindaian Keamanan, Privasi & Integritas Berkas:**
   - `npm run security:scan`: **PASSED** (2.652 files, 0 secrets).
   - `npm run security:privacy`: **PASSED** (2.652 files, 0 PII).
   - `npm run security:files`: **PASSED** (2.747 / 2.747 allowed, 0 denied/unknown).
   - `npm run security:test`: **PASSED** (2 / 2 files, 31 / 31 tests).
   - `python auto_sync.py audit`: **Lulus** validasi 4 pilar dan scan pola terlarang.
